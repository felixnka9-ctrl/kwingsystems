<?php
namespace App\Http\Middleware;
use App\Models\PageVisit;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
class TrackPageVisit
{
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);
        if ($request->isMethod('GET') && ! $request->expectsJson()) {
            try { PageVisit::create(['path' => '/'.$request->path()]); } catch (\Throwable) { }
        }
        return $response;
    }
}
