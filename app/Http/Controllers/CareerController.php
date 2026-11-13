<?php
namespace App\Http\Controllers;
use App\Enums\JobPostStatus; use App\Models\JobPost; use App\Models\Setting; use App\Support\DbSafe; use Carbon\Carbon; use Inertia\Inertia;
class CareerController extends Controller
{
    public function index() { $this->ensureEnabled(); $jobs=DbSafe::call(fn()=>JobPost::where('status',JobPostStatus::PUBLISHED)->whereNull('closed_at')->where('expires_at','>=',now())->orderBy('expires_at')->get(),collect()); return Inertia::render('Careers/Index',['jobs'=>$jobs]); }
    public function show(string $publicId) { $this->ensureEnabled(); $job=DbSafe::call(fn()=>JobPost::where('public_id',$publicId)->where('status',JobPostStatus::PUBLISHED)->firstOrFail(),null); abort_unless($job,404); return Inertia::render('Careers/Show',['job'=>$job]); }

    private function ensureEnabled(): void
    {
        abort_unless(Setting::query()->where('key', 'enableCareersPortal')->value('value') === 'true', 404);
    }
}
