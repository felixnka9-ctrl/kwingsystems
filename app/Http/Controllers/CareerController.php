<?php
namespace App\Http\Controllers;
use App\Enums\JobPostStatus; use App\Models\JobPost; use App\Support\DbSafe; use Carbon\Carbon; use Inertia\Inertia;
class CareerController extends Controller
{
    public function index() { $jobs=DbSafe::call(fn()=>JobPost::where('status',JobPostStatus::PUBLISHED)->whereNull('closed_at')->where('expires_at','>=',now())->orderBy('expires_at')->get(),collect()); return Inertia::render('Careers/Index',['jobs'=>$jobs]); }
    public function show(string $publicId) { $job=DbSafe::call(fn()=>JobPost::where('public_id',$publicId)->where('status',JobPostStatus::PUBLISHED)->firstOrFail(),null); abort_unless($job,404); return Inertia::render('Careers/Show',['job'=>$job]); }
}
