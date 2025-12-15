<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Courses;

class CourseController extends Controller
{
    public function store(Request $request)
    {
        try {
            $request->validate([
                'category' => 'required|string|max:255',
                'title' => 'required|string|max:255',
                'description' => 'nullable|string',
                'price' => 'required|numeric|min:0',
                'session' => 'required|integer|min:1',
                'duration' => 'required|string',
            ]);

            $course = Courses::create([
                'category' => $request->input('category'),
                'title' => $request->input('title'),
                'description' => $request->input('description'),
                'price' => $request->input('price'),
                'session' => $request->input('session'),
                'duration' => $request->input('duration')
            ]);

            return response()->json([
                'message' => 'Course created successfully!',
                'course' => $course
            ], 201);
        } catch (\Exception $e) {
            \Log::error('Course creation error: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to create course',
                'error' => $e->getMessage()
            ], 500);
        }
    }
    
    public function getAllCourses()
    {
        try {
            $courses = Courses::all();
            return response()->json([
                'courses' => $courses
            ]);
        } catch (\Exception $e) {
            \Log::error('Get all courses error: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to fetch courses',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // Getting Only The TDC
    public function getTDCCourse()
    {
        try {
            $courses = Courses::where('category', 'TDC')->get();
            return response()->json([
                'courses' => $courses
            ]);
        } catch (\Exception $e) {
            \Log::error('Get TDC courses error: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to fetch TDC courses',
                'error' => $e->getMessage(),
                'courses' => []
            ], 500);
        }
    }

    // Get Only the PDC
    public function getPDCCourse()
    {
        try {
            $courses = Courses::where('category', 'PDC')->get();
            return response()->json([
                'courses' => $courses
            ]);
        } catch (\Exception $e) {
            \Log::error('Get PDC courses error: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to fetch PDC courses',
                'error' => $e->getMessage(),
                'courses' => []
            ], 500);
        }
    }

    // Get Only the MDC
    public function getMDCCourse()
    {
        try {
            $courses = Courses::where('category', 'MDC')->get();
            return response()->json([
                'courses' => $courses
            ]);
        } catch (\Exception $e) {
            \Log::error('Get MDC courses error: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to fetch MDC courses',
                'error' => $e->getMessage(),
                'courses' => []
            ], 500);
        }
    }

    // Get Only the Refresher
    public function getRefresherCourse()
    {
        try {
            $courses = Courses::where('category', 'Refresher')->get();
            return response()->json([
                'courses' => $courses
            ]);
        } catch (\Exception $e) {
            \Log::error('Get Refresher courses error: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to fetch Refresher courses',
                'error' => $e->getMessage(),
                'courses' => []
            ], 500);
        }
    }
}