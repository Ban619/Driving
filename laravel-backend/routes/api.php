<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CourseController;
use App\Http\Controllers\EnrollmentController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\BookingEnrollmentController;
use App\Http\Controllers\TDCOnlineController;
use App\Http\Controllers\StaffController;
use App\Http\Controllers\FeedbackController;
use App\Http\Controllers\InstructorController;

Route::post('/login', [AuthController::class, 'login']);

Route::middleware(['auth:sanctum'])->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/get-auth-user', [AuthController::class, 'getAuthenticatedUser']);
});

Route::get('/list-course', [CourseController::class, 'getAllCourses']);
Route::get('/get-courses', [CourseController::class, 'getAllCourses']);
Route::get('/get-tdc', [CourseController::class, 'getTDCCourse']);
Route::get('/get-pdc', [CourseController::class, 'getPDCCourse']);
Route::get('/get-mdc', [CourseController::class, 'getMDCCourse']);
Route::get('/get-refresher', [CourseController::class, 'getRefresherCourse']);

Route::post('/enrollment', [EnrollmentController::class, 'store']);
Route::post('/validator-enrollment', [EnrollmentController::class, 'validateEnrollments']);
Route::post('/booking-enrollment', [BookingEnrollmentController::class, 'store']);
Route::post('/validator-book-enrollment', [BookingEnrollmentController::class, 'validateEnrollments']);

Route::middleware(['auth:sanctum', 'role:student'])->prefix('student')->group(function () {
    Route::get('/profile', [AuthController::class, 'getProfile']);
    Route::post('/start-lecture', [TDCOnlineController::class, 'startExam']);
    Route::post('/session-one-update', [TDCOnlineController::class, 'SessionOneUpdate']);
    Route::post('/session-two-update', [TDCOnlineController::class, 'SessionTwoStatus']);
    Route::post('/save-score-session1', [TDCOnlineController::class, 'saveQuizScore']);
    Route::post('/save-score-session2', [TDCOnlineController::class, 'saveSession2ExamScore']);
    Route::post('/update-account', [TDCOnlineController::class, 'updateAccount']);
    Route::get('/session-one-status', [TDCOnlineController::class, 'sessionOneStatus']);
    Route::get('/session-two-status', [TDCOnlineController::class, 'getSessionTwoStatus']);
    Route::get('/session-one-score', [TDCOnlineController::class, 'getSessionOneScore']);
    Route::get('/session-two-score', [TDCOnlineController::class, 'getSessionTwoScore']);
    Route::get('/total-score', [TDCOnlineController::class, 'getTotalScore']);
    Route::post('/feedbacks', [FeedbackController::class, 'store']);
});

Route::middleware(['auth:sanctum', 'role:admin'])->prefix('admin')->group(function () {
    Route::get('/profile', [AuthController::class, 'getAdmin']);
    Route::get('/dashboard-stats', [AdminController::class, 'getDashboardStats']);
    Route::get('/users', [AdminController::class, 'getAllUsers']);
    Route::get('/courses', [AdminController::class, 'getAllCourse']);
    Route::post('/courses', [AdminController::class, 'createCourse']);
    Route::put('/courses/{id}', [AdminController::class, 'updateCourse']);
    Route::delete('/courses/{id}', [AdminController::class, 'deleteCourse']);
    Route::post('/upload-video', [AdminController::class, 'uploadVideo']);
    Route::get('/online-enrollment-requests', [AdminController::class, 'getOnlineEnrollRequest']);
    Route::post('/create-user-credentials/{id}', [AdminController::class, 'generateUserCrendetials']);
    Route::get('/booking-requests', [AdminController::class, 'getBookingEnrollRequest']);
    Route::post('/booking-requests/{id}/approve', [AdminController::class, 'approveBookingEnrollment']);
    Route::post('/booking-requests/{id}/reject', [AdminController::class, 'rejectBookingEnrollment']);
    Route::get('/available-dates', [AdminController::class, 'getAvailableDates']);
    Route::get('/audit-logs', [AdminController::class, 'getAuditLogs']);
    Route::get('/feedbacks', [FeedbackController::class, 'index']);
});

Route::middleware(['auth:sanctum', 'role:staff'])->prefix('staff')->group(function () {
    Route::get('/profile', [AuthController::class, 'getStaff']);
    Route::get('/online-enrollment-requests', [StaffController::class, 'getOnlineEnrollRequest']);
    Route::get('/booking-requests', [StaffController::class, 'getBookingEnrollRequest']);
    Route::put('/booking-requests/{id}/reschedule', [StaffController::class, 'rescheduleBooking']);
    Route::get('/feedbacks', [FeedbackController::class, 'index']);
});

Route::middleware(['auth:sanctum', 'role:instructor'])->prefix('instructor')->group(function () {
    Route::get('/profile', [InstructorController::class, 'getInstructor']);
    Route::get('/dashboard-stats', [InstructorController::class, 'getDashboardStats']);
    Route::get('/tdc-passed', [InstructorController::class, 'getTDCPassedStudents']);
    Route::get('/exam-scores', [InstructorController::class, 'getExamScores']);
    Route::get('/practical-driving', [InstructorController::class, 'getApprovedPracticalDriving']);
    Route::get('/student-progress', [InstructorController::class, 'getStudentProgress']);
    Route::get('/learners', [InstructorController::class, 'getEnrolledLearners']);
    Route::get('/feedbacks', [InstructorController::class, 'getFeedbacks']);
});