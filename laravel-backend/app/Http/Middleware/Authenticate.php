<?php

namespace App\Http\Middleware;

use Illuminate\Auth\Middleware\Authenticate as Middleware;
use Illuminate\Http\Request;

class Authenticate extends Middleware
{
    /**
     * Get the path the user should be redirected to when they are not authenticated.
     */
    protected function redirectTo(Request $request): ?string
    {
        // For API requests, return null (no redirect)
        if ($request->expectsJson() || $request->is('api/*')) {
            return null;
        }
        // For web requests, no login route exists, so return null
        return null;
    }
}
