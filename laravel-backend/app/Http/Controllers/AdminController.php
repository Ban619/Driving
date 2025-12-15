<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Enrollment;
use App\Models\Courses;
use App\Models\BookingEnrollment;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use App\Mail\EnrollmentCredentialsMail;
use App\Models\TDCVideo;
use Illuminate\Support\Facades\Storage;
use App\Models\AuditLog;
use Carbon\Carbon;

class AdminController extends Controller
{
    // ====== DASHBOARD STATS ======
    public function getDashboardStats()
    {
        $totalStudents = User::where('role', 'student')->count();
        $totalStaff = User::where('role', 'staff')->count();
        $totalInstructors = User::where('role', 'instructor')->count();
        $totalCourses = Courses::count();
        $totalEnrollments = Enrollment::count();
        $totalBookings = BookingEnrollment::count();
        $pendingEnrollments = Enrollment::where('status', 'pending')->count();
        $approvedEnrollments = Enrollment::where('status', 'approved')->count();
        $pendingBookings = BookingEnrollment::where('status', 'pending')->count();
        $approvedBookings = BookingEnrollment::where('status', 'approved')->count();

        return response()->json([
            'totalStudents' => $totalStudents,
            'totalStaff' => $totalStaff,
            'totalInstructors' => $totalInstructors,
            'totalCourses' => $totalCourses,
            'totalEnrollments' => $totalEnrollments,
            'totalBookings' => $totalBookings,
            'pendingEnrollments' => $pendingEnrollments,
            'approvedEnrollments' => $approvedEnrollments,
            'pendingBookings' => $pendingBookings,
            'approvedBookings' => $approvedBookings,
        ]);
    }

    // ====== GET ALL USERS ======
    public function getAllUsers(Request $request)
    {
        $query = User::where('role', 'student');
        
        if ($request->has('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }
        
        if ($request->has('search') && $request->search) {
            $query->where(function($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                  ->orWhere('email', 'like', '%' . $request->search . '%');
            });
        }
        
        $listofUsers = $query->orderBy('created_at', 'desc')->get();
        
        return response()->json([
            'users' => $listofUsers  
        ]);
    }

    // ====== GET AVAILABLE DATES ======
    public function getAvailableDates(Request $request)
    {
        $startDate = Carbon::parse($request->input('start_date', now()));
        $endDate = Carbon::parse($request->input('end_date', now()->addMonths(3)));
        
        $availableDates = [];
        
        $currentDate = $startDate->copy();
        while ($currentDate->dayOfWeek !== Carbon::SATURDAY) {
            $currentDate->addDay();
        }
        
        $referenceSaturday = Carbon::parse('2025-01-04');
        
        while ($currentDate <= $endDate) {
            if ($currentDate->dayOfWeek === Carbon::SATURDAY) {
                $weeksDiff = $currentDate->diffInWeeks($referenceSaturday);
                
                if ($weeksDiff % 2 === 0) {
                    $bookingsCount = BookingEnrollment::whereDate('scheduled_date', $currentDate->format('Y-m-d'))
                        ->where('status', '!=', 'rejected')
                        ->count();
                    
                    if ($bookingsCount < 10) {
                        $availableDates[] = [
                            'date' => $currentDate->format('Y-m-d'),
                            'slots_available' => 10 - $bookingsCount
                        ];
                    }
                }
            }
            $currentDate->addWeek();
        }
        
        return response()->json([
            'available_dates' => $availableDates
        ]);
    }

    // ====== GET ONLINE ENROLLMENT REQUESTS ======
    public function getOnlineEnrollRequest()
    {
        $onlineRequestEnrollment = Enrollment::with(['course' => function($query){
            $query->select('id', 'title', 'category');
        }])->orderBy('created_at', 'desc')->get();
        
        return response()->json([
            'enrollmentRequest' => $onlineRequestEnrollment
        ]);
    }

    // ====== GENERATE USER CREDENTIALS ======
    public function generateUserCrendetials($id)
    {
        try {
            $enrollment = Enrollment::findOrFail($id);
            $password = Str::random(16);

            $user = User::updateOrCreate(
                ['email' => $enrollment->email],
                [
                    'name' => $enrollment->firstname . ' ' . $enrollment->lastname,
                    'password' => Hash::make($password),
                    'role' => 'student',
                ]
            );

            $enrollment->update(['status' => 'approved']);

            Mail::to($enrollment->email)->send(new EnrollmentCredentialsMail([
                'name' => $user->name,
                'email' => $user->email,
                'password' => $password
            ]));

            if (auth()->check()) {
                AuditLog::create([
                    'user_id'   => auth()->id(),
                    'user_type' => auth()->user()->role ?? 'admin',
                    'action'    => 'Online Enrollment Approved',
                    'details'   => "Approved enrollment ({$enrollment->email})",
                    'created_at'=> now(),
                ]);
            }

            return response()->json([
                'message' => 'Credentials generated and sent successfully'
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to generate credentials',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // ====== GET BOOKING REQUESTS ======
    public function getBookingEnrollRequest()
    {
        $BookingRequest = BookingEnrollment::with(['course' => function($query) {
            $query->select('id', 'title', 'category');
        }])->orderBy('created_at', 'desc')->get();
        
        return response()->json([
            'bookingRequest' => $BookingRequest
        ]);
    }

    // ====== APPROVE BOOKING ======
    public function approveBookingEnrollment(Request $request, $id)
    {
        $bookingEnrollment = BookingEnrollment::findOrFail($id);
        $bookingEnrollment->approveBooking();

        if (auth()->check()) {
            AuditLog::create([
                'user_id'   => auth()->id(),
                'user_type' => auth()->user()->role ?? 'admin',
                'action'    => 'Booking Enrollment Approved',
                'details'   => "Booking enrollment ({$bookingEnrollment->email}) approved",
                'created_at'=> now(),
            ]);
        }

        return response()->json([
            'message' => 'Booking enrollment approved successfully',
        ]);
    }

    // ====== REJECT BOOKING ======
    public function rejectBookingEnrollment(Request $request, $id)
    {
        $bookingEnrollment = BookingEnrollment::findOrFail($id);
        $bookingEnrollment->rejectBooking();

        if (auth()->check()) {
            AuditLog::create([
                'user_id'   => auth()->id(),
                'user_type' => auth()->user()->role ?? 'admin',
                'action'    => 'Booking Enrollment Reject',
                'details'   => "Booking enrollment ({$bookingEnrollment->email}) rejected",
                'created_at'=> now(),
            ]);
        }

        return response()->json([
            'message' => 'Booking enrollment rejected successfully',
        ]);
    }

    // ====== COURSES CRUD ======
    public function getAllCourse()
    {
        $listofCourses = Courses::all();
        return response()->json([
            'courses' => $listofCourses
        ]);
    }

    public function createCourse(Request $request)
    {
        $request->validate([
            'title' => 'required',
            'description' => 'required',
            'price' => 'required|numeric',
            'session' => 'required|numeric',
            'duration' => 'required'
        ]);

        $course = Courses::create($request->all());
        return response()->json([
            'message' => 'Course created successfully',
            'course' => $course
        ], 201);
    }

    public function updateCourse(Request $request, $id)
    {
        $request->validate([
            'title' => 'required',
            'description' => 'required',
            'price' => 'required|numeric',
            'session' => 'required|numeric',
            'duration' => 'required'
        ]);

        $course = Courses::find($id);
        if (!$course) {
            return response()->json(['message' => 'Course not found'], 404);
        }

        $course->update($request->all());
        return response()->json([
            'message' => 'Course updated successfully',
            'course' => $course
        ]);
    }

    public function deleteCourse($id)
    {
        $course = Courses::find($id);
        if (!$course) {
            return response()->json(['message' => 'Course not found'], 404);
        }

        $course->delete();
        return response()->json([
            'message' => 'Course deleted successfully'
        ]);
    }

    // ====== VIDEO UPLOAD ======
    public function uploadVideo(Request $request)
    {
        $request->validate([
            'video' => 'required|file|mimetypes:video/mp4,video/mpeg,video/quicktime|max:500000',
            'title' => 'required|string|max:255',
            'session' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'instructor' => 'required|string|max:255'
        ]);

        try {
            $videoFile = $request->file('video');
            $filename = Str::uuid() . '.' . $videoFile->getClientOriginalExtension();
            $filepath = $videoFile->storeAs('videos', $filename, 'public');
            $duration = $this->getVideoDuration($videoFile);

            $video = TDCVideo::create([
                'title' => $request->input('title'),
                'session' => $request->input('session'),
                'description' => $request->input('description'),
                'filename' => $filename,
                'filepath' => $filepath,
                'video_url' => Storage::url($filepath),
                'duration' => $duration,
                'instructor' => $request->input('instructor')
            ]);

            return response()->json([
                'message' => 'Video uploaded successfully',
                'video' => $video
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Video upload failed',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    private function getVideoDuration($videoFile)
    {
        return 0;
    }

    // ====== AUDIT LOGS ======
    public function getAuditLogs()
    {
        try {
            $logs = AuditLog::with('user')
                ->orderBy('created_at', 'desc')
                ->get();
            
            return response()->json($logs);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to fetch audit logs',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}