<?php

namespace App\Http\Controllers;

use App\Enums\JobPostStatus;
use App\Models\JobPost;
use App\Models\Setting;
use App\Support\DbSafe;
use Inertia\Inertia;

class CareerController extends Controller
{
    public function index()
    {
        $enabled = DbSafe::attempt(fn () => Setting::query()->where('key', 'enableCareersPortal')->value('value') === 'true', false);
        abort_if($enabled['available'] && ! $enabled['value'], 404);
        $jobs = DbSafe::attempt(fn () => JobPost::where('status', JobPostStatus::PUBLISHED)->whereNull('closed_at')->where('expires_at', '>=', now())->orderBy('expires_at')->get(), collect());

        return Inertia::render('Careers/Index', ['jobs' => $jobs['value'], 'jobsAvailable' => $jobs['available'] && $enabled['available']]);
    }

    public function show(string $publicId)
    {
        $enabled = DbSafe::attempt(fn () => Setting::query()->where('key', 'enableCareersPortal')->value('value') === 'true', false);
        abort_if($enabled['available'] && ! $enabled['value'], 404);
        $result = DbSafe::attempt(fn () => JobPost::where('public_id', $publicId)->where('status', JobPostStatus::PUBLISHED)->first(), null);
        if ($result['available']) {
            abort_unless($result['value'], 404);
        }

return Inertia::render('Careers/Show', ['job' => $result['value'], 'dataAvailable' => $result['available'] && $enabled['available']]);
    }

    private function ensureEnabled(): void
    {
        $enabled = DbSafe::attempt(fn () => Setting::query()->where('key', 'enableCareersPortal')->value('value') === 'true', false);
        abort_if($enabled['available'] && ! $enabled['value'], 404);
    }
}
