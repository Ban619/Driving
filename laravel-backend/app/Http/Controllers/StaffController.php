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
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;

class StaffController extends Controller
{   
    public function getBookingEnrollRequest()
    {
        try {
            $BookingRequest = BookingEnrollment::with(['course' => function($query) {
                $query->select('id', 'title');
            }])->get();
            
            return response()->json([
                'bookingRequest' => $BookingRequest
            ]);
        } catch (\Exception $e) {
            \Log::error('Staff - Get Booking Error: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to fetch booking requests',
                'bookingRequest' => []
            ], 500);
        }
    }

    public function getOnlineEnrollRequest()
    {
        try {
            $onlineRequestEnrollment = Enrollment::with(['course' => function($query){
                $query->select('id', 'title', 'category');
            }])->get();
            
            return response()->json([
                'enrollmentRequest' => $onlineRequestEnrollment
            ]);
        } catch (\Exception $e) {
            \Log::error('Staff - Get Online Enrollment Error: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to fetch enrollment requests',
                'enrollmentRequest' => []
            ], 500);
        }
    }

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

            return response()->json([
                'message' => 'Credentials generated and sent successfully'
            ]);
        } catch (\Exception $e) {
            \Log::error('Staff - Generate Credentials Error: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to generate credentials',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function approveBookingEnrollment(Request $request, $id)
    {
        try {
            $bookingEnrollment = BookingEnrollment::findOrFail($id);
            $bookingEnrollment->approveBooking();

            return response()->json([
                'message' => 'Booking enrollment approved successfully',
            ]);
        } catch (\Exception $e) {
            \Log::error('Staff - Approve Booking Error: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to approve booking',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function rejectBookingEnrollment(Request $request, $id)
    {
        try {
            $bookingEnrollment = BookingEnrollment::findOrFail($id);
            $bookingEnrollment->rejectBooking();

            return response()->json([
                'message' => 'Booking enrollment rejected successfully',
            ]);
        } catch (\Exception $e) {
            \Log::error('Staff - Reject Booking Error: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to reject booking',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function rescheduleBooking(Request $request, $id)
    {
        try {
            $booking = BookingEnrollment::findOrFail($id);
            
            $request->validate([
                'date_booked' => 'sometimes|date',
                'time_booked' => 'sometimes|string'
            ]);

            $updates = [];

            if ($request->has('date_booked') && $request->date_booked != $booking->date_booked) {
                $updates['date_booked'] = $request->date_booked;
            }

            if ($request->has('time_booked') && $request->time_booked != $booking->time_booked) {
                $updates['time_booked'] = $request->time_booked;
            }

            if (!empty($updates)) {
                $booking->update($updates);
            }

            return response()->json([
                'message' => 'Booking rescheduled successfully',
                'booking' => $booking
            ]);
        } catch (\Exception $e) {
            \Log::error('Staff - Reschedule Booking Error: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to reschedule booking',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}