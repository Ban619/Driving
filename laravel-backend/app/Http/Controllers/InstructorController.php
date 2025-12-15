<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Enrollment;
use App\Models\BookingEnrollment;
use App\Models\Feedback;
use App\Models\Courses;
use App\Models\SessionScore;
use App\Models\SessionStatus;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class InstructorController extends Controller
{
    /**
     * Get Instructor Profile
     */
    public function getInstructor()
    {
        return response()->json([
            'user' => Auth::user()
        ]);
    }

    /**
     * Get Dashboard Statistics
     */
    public function getDashboardStats()
    {
        $tdcPassedCount = SessionStatus::where('session_name', 'session_two')
            ->where('status', 'Completed')
            ->distinct('user_id')
            ->count('user_id');

        $practicalStudentsCount = BookingEnrollment::where('status', 'approved')
            ->whereHas('course', function ($query) {
                $query->whereIn('category', ['PDC', 'MDC']);
            })
            ->count();

        $learnersCount = Enrollment::where('status', 'approved')->count();

        $feedbacksCount = Feedback::count();

        $totalStudents = User::where('role', 'student')->count();

        return response()->json([
            'tdc_passed' => $tdcPassedCount,
            'practical_students' => $practicalStudentsCount,
            'learners_enrolled' => $learnersCount,
            'total_feedbacks' => $feedbacksCount,
            'total_students' => $totalStudents,
        ]);
    }

    /**
     * Get Students Who Passed TDC (Completed Both Sessions)
     */
    public function getTDCPassedStudents()
    {
        $passedUserIds = SessionStatus::where('session_name', 'session_two')
            ->where('status', 'Completed')
            ->pluck('user_id');

        $students = User::whereIn('id', $passedUserIds)
            ->where('role', 'student')
            ->select('id', 'name', 'email', 'created_at')
            ->get()
            ->map(function ($student) {

                $sessionOneScore = SessionScore::where('user_id', $student->id)
                    ->where('session_name', 'session_one')
                    ->first();

                $sessionTwoScore = SessionScore::where('user_id', $student->id)
                    ->where('session_name', 'session_two')
                    ->first();

                $score1 = $sessionOneScore->score ?? 0;
                $score2 = $sessionTwoScore->score ?? 0;
                $totalScore = $score1 + $score2;

                return [
                    'id' => $student->id,
                    'name' => $student->name,
                    'email' => $student->email,
                    'session_one_score' => $score1,
                    'session_two_score' => $score2,
                    'total_score' => $totalScore,
                    'status' => 'Passed',
                    'completed_at' => $student->created_at,
                ];
            });

        return response()->json($students);
    }

    /**
     * Get All Exam Scores with Student Names
     */
    public function getExamScores()
    {
        $students = User::where('role', 'student')
            ->select('id', 'name', 'email', 'created_at')
            ->get()
            ->map(function ($student) {

                $sessionOneStatus = SessionStatus::where('user_id', $student->id)
                    ->where('session_name', 'session_one')
                    ->first();

                $sessionTwoStatus = SessionStatus::where('user_id', $student->id)
                    ->where('session_name', 'session_two')
                    ->first();

                $sessionOneScore = SessionScore::where('user_id', $student->id)
                    ->where('session_name', 'session_one')
                    ->first();

                $sessionTwoScore = SessionScore::where('user_id', $student->id)
                    ->where('session_name', 'session_two')
                    ->first();

                $score1 = $sessionOneScore->score ?? 0;
                $score2 = $sessionTwoScore->score ?? 0;
                $totalScore = $score1 + $score2;

                $status = 'Not Started';
                if ($sessionTwoStatus && $sessionTwoStatus->status === 'Completed') {
                    $status = 'Passed';
                } elseif ($sessionOneStatus && $sessionOneStatus->status === 'Completed') {
                    $status = 'In Progress';
                } elseif ($sessionOneStatus) {
                    $status = 'Started';
                }

                return [
                    'id' => $student->id,
                    'name' => $student->name,
                    'email' => $student->email,
                    'session_one_score' => $score1,
                    'session_two_score' => $score2,
                    'total_score' => $totalScore,
                    'status' => $status,
                    'created_at' => $student->created_at,
                ];
            })
            ->filter(fn($student) => $student['status'] !== 'Not Started')
            ->sortByDesc('total_score')
            ->values();

        return response()->json($students);
    }

    /**
     * Get Approved Practical Driving Enrollments (PDC/MDC)
     */
    public function getApprovedPracticalDriving()
    {
        $enrollments = BookingEnrollment::with(['course:id,title,category'])
            ->where('status', 'approved')
            ->whereHas('course', fn($query) =>
                $query->whereIn('category', ['PDC', 'MDC'])
            )
            ->select(
                'id',
                'firstname',
                'lastname',
                'email',
                'cellphone',
                'course_enrolled',
                'date_booked',
                'time_booked',
                'status',
                'created_at'
            )
            ->orderBy('date_booked', 'asc')
            ->get()
            ->map(function ($enrollment) {
                return [
                    'id' => $enrollment->id,
                    'name' => $enrollment->firstname . ' ' . $enrollment->lastname,
                    'email' => $enrollment->email,
                    'phone' => $enrollment->cellphone,
                    'course_name' => optional($enrollment->course)->title ?? 'N/A',
                    'course_type' => optional($enrollment->course)->category ?? 'N/A',
                    'schedule_date' => $enrollment->date_booked,
                    'schedule_time' => $enrollment->time_booked,
                    'status' => $enrollment->status,
                    'enrolled_at' => $enrollment->created_at,
                ];
            });

        return response()->json($enrollments);
    }

    /**
     * Get Student Progress
     */
    public function getStudentProgress()
    {
        $students = User::where('role', 'student')
            ->select('id', 'name', 'email', 'created_at')
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($student) {

                $sessionOneStatus = SessionStatus::where('user_id', $student->id)
                    ->where('session_name', 'session_one')
                    ->first();

                $sessionTwoStatus = SessionStatus::where('user_id', $student->id)
                    ->where('session_name', 'session_two')
                    ->first();

                $sessionOneScore = SessionScore::where('user_id', $student->id)
                    ->where('session_name', 'session_one')
                    ->first();

                $sessionTwoScore = SessionScore::where('user_id', $student->id)
                    ->where('session_name', 'session_two')
                    ->first();

                $score1 = $sessionOneScore->score ?? 0;
                $score2 = $sessionTwoScore->score ?? 0;

                $progress = 0;
                $session1Status = $sessionOneStatus->status ?? 'Not Started';
                $session2Status = $sessionTwoStatus->status ?? 'Not Started';

                if ($session1Status === 'Completed') $progress += 50;
                elseif ($session1Status === 'In Progress') $progress += 25;

                if ($session2Status === 'Completed') $progress += 50;
                elseif ($session2Status === 'In Progress') $progress += 25;

                $overallStatus = 'Not Started';
                if ($progress === 100) $overallStatus = 'Completed';
                elseif ($progress > 0) $overallStatus = 'In Progress';

                return [
                    'id' => $student->id,
                    'name' => $student->name,
                    'email' => $student->email,
                    'session_one_status' => $session1Status,
                    'session_two_status' => $session2Status,
                    'session_one_score' => $score1,
                    'session_two_score' => $score2,
                    'total_score' => $score1 + $score2,
                    'progress_percentage' => $progress,
                    'overall_status' => $overallStatus,
                    'enrolled_at' => $student->created_at,
                ];
            });

        return response()->json($students);
    }

    /**
     * Get Enrolled Learners (TDC Online - Approved)
     */
    public function getEnrolledLearners()
    {
        $learners = Enrollment::with(['course:id,title,category'])
            ->where('status', 'approved')
            ->select(
                'id',
                'firstname',
                'lastname',
                'email',
                'cellphone',
                'course_enrolled',
                'status',
                'created_at'
            )
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($enrollment) {
                return [
                    'id' => $enrollment->id,
                    'name' => $enrollment->firstname . ' ' . $enrollment->lastname,
                    'email' => $enrollment->email,
                    'phone' => $enrollment->cellphone,
                    'course_name' => optional($enrollment->course)->title ?? 'N/A',
                    'course_type' => optional($enrollment->course)->category ?? 'TDC',
                    'status' => $enrollment->status,
                    'enrolled_at' => $enrollment->created_at,
                ];
            });

        return response()->json($learners);
    }

    /**
     * Get All Feedbacks (Card Style)
     */
    public function getFeedbacks()
    {
        $feedbacks = Feedback::with(['user:id,name,email'])
            ->select('feedback_id', 'user_id', 'feedback_title', 'feedback_description', 'created_at')
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($feedback) {
                return [
                    'id' => $feedback->feedback_id,
                    'user_name' => $feedback->user->name ?? 'Anonymous',
                    'user_email' => $feedback->user->email ?? 'N/A',
                    'title' => $feedback->feedback_title,
                    'message' => $feedback->feedback_description,
                    'created_at' => $feedback->created_at,
                ];
            });

        return response()->json($feedbacks);
    }
}
