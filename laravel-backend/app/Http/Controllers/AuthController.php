<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use App\Models\AuditLog;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        $user = User::where('email', $request->email)->first();

        if (! $user || ! Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        $user->tokens()->delete();
        $token = $user->createToken('auth-token')->plainTextToken;

        if (in_array($user->role, ['admin', 'staff', 'instructor'])) {
            AuditLog::create([
                'user_id'   => $user->id,
                'user_type' => $user->role,
                'action'    => 'login',
                'details'   => "User logged in successfully",
                'created_at'=> now(),
            ]);
        }

        return response()->json([
            'user'  => $user,
            'token' => $token
        ], 200);
    }

    public function logout(Request $request)
    {
        $user = $request->user();

        if ($user) {
            if (in_array($user->role, ['admin', 'staff', 'instructor'])) {
                AuditLog::create([
                    'user_id'   => $user->id,
                    'user_type' => $user->role,
                    'action'    => 'logout',
                    'details'   => "User logged out",
                    'created_at'=> now(),
                ]);
            }

            $user->currentAccessToken()->delete();
        }

        return response()->json(['message' => 'Logged out successfully']);
    }

    // GET ADMIN INFO
    public function getAdmin()
    {
        return response()->json([
            'user' => Auth::user()
        ]);
    }

    // GET STAFF INFO
    public function getStaff()
    {
        return response()->json([
            'user' => Auth::user()
        ]);
    }

    // GET INSTRUCTOR INFO
    public function getInstructor()
    {
        return response()->json([
            'user' => Auth::user()
        ]);
    }

    // GET STUDENT PROFILE
    public function getProfile()
    {
        $user = Auth::user();

        if ($user->role === 'student') {
            return response()->json([
                'role' => $user->role,
                'name' => $user->name,
            ]);
        }

        return response()->json(['message' => 'Role not permitted'], 403);
    }

    // GET AUTHENTICATED USER (generic)
    public function getAuthenticatedUser()
    {
        $user = Auth::user();
        return response()->json([
            'user' => $user
        ]);
    }
}