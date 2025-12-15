<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    public function handle(Request $request, Closure $next, $role): Response
    {
        // Debug logging - check storage/logs/laravel.log after testing
        \Log::info('RoleMiddleware Debug', [
            'has_user' => $request->user() ? 'yes' : 'no',
            'user_role' => $request->user()?->role,
            'required_role' => $role,
            'token_present' => $request->bearerToken() ? 'yes' : 'no'
        ]);

        if (!$request->user()) {
            return response()->json([
                'error' => 'Unauthenticated - No user found',
                'token_present' => $request->bearerToken() ? 'yes' : 'no'
            ], 401);
        }

        if ($request->user()->role !== $role) {
            return response()->json([
                'error' => 'Unauthorized - Wrong role',
                'your_role' => $request->user()->role,
                'required_role' => $role
            ], 403);
        }

        return $next($request);
    }
}