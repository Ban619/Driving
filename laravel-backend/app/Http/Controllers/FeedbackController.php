<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Feedback;

class FeedbackController extends Controller
{
    /**
     * Get all feedbacks (Admin Dashboard)
     */
    public function index()
    {
        // Fetch feedback with user info
        $feedbacks = Feedback::with('user')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($feedbacks, 200);
    }

    /**
     * Store feedback (Student submission)
     */
    public function store(Request $request)
    {
        \Log::info('Feedback request received:', $request->all());

        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
            'enrollment_id' => 'required|exists:enrollments,id',
            'feedback_title' => 'required|string|max:255',
            'feedback_description' => 'required|string|max:1000', 
            'rating' => 'nullable|integer|min:1|max:5',
        ]);

        $feedback = Feedback::create([
            'user_id' => $validated['user_id'],
            'enrollment_id' => $validated['enrollment_id'],
            'feedback_title' => $validated['feedback_title'],
            'feedback_description' => $validated['feedback_description'],
            'rating' => $validated['rating'] ?? null,
        ]);

        return response()->json([
            'message' => 'Feedback submitted successfully.',
            'data' => $feedback,
        ], 201);
    }
}
