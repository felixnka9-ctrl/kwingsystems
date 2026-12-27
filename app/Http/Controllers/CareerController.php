<?php

namespace App\Http\Controllers;

use App\Enums\JobPostStatus;
use App\Models\JobPost;
use App\Support\DbSafe;
use Inertia\Inertia;
use Inertia\Response;

class CareerController extends Controller
{
    public function index(): Response
    {
        $jobs = DbSafe::attempt(fn () => JobPost::where('status', JobPostStatus::PUBLISHED)->whereNull('closed_at')->where('expires_at', '>=', now())->orderBy('expires_at')->get(), collect());

        return Inertia::render('Careers/Index', ['jobs' => $jobs['value'], 'jobsAvailable' => $jobs['available']]);
    }

    public function show(string $publicId): Response
    {
        $result = DbSafe::attempt(fn () => JobPost::where('public_id', $publicId)
            ->where('status', JobPostStatus::PUBLISHED)
            ->whereNull('closed_at')
            ->where('expires_at', '>=', now())
            ->first(), null);
        if ($result['available']) {
            abort_unless($result['value'], 404);
        }

        return Inertia::render('Careers/Show', ['job' => $result['value'], 'dataAvailable' => $result['available']]);
    }
}
