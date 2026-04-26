<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class CheckAdminToken
{
    public function handle(Request $request, Closure $next)
    {
        if ($request->session()->get('admin_verified')) {
            return $next($request);
        }

        $token = $request->query('token');

        if (!$token) {
            abort(403, 'Unauthorized: admin access only.');
        }

        $response = Http::withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'apikey'        => config('services.supabase.anon_key'),
        ])->get(config('services.supabase.url') . '/auth/v1/user');

        if (!$response->ok()) {
            abort(403, 'Unauthorized: invalid token.');
        }

        $role = $response->json('user_metadata.role') ?? 'alumni';

        if ($role !== 'admin') {
            abort(403, 'Forbidden: admin access only.');
        }

        $request->session()->put('admin_verified', true);

        return $next($request);
    }
}
