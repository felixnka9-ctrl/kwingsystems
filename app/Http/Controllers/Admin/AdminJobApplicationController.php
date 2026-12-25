<?php
namespace App\Http\Controllers\Admin;
use App\Enums\ApplicationStatus; use App\Http\Controllers\Controller; use App\Models\JobApplication; use App\Models\Setting; use Illuminate\Http\Request; use Inertia\Inertia;
class AdminJobApplicationController extends Controller
{
    public function index(Request $request) { $this->ensureEnabled(); $job=$request->string('job')->toString(); return Inertia::render('Admin/Careers/Applications/Index',['applications'=>JobApplication::with('jobPost')->when($job,fn($q)=>$q->where('job_post_id',$job))->latest()->paginate(20)->withQueryString(),'statuses'=>array_column(ApplicationStatus::cases(),'value')]); }
    public function show(JobApplication $application) { $this->ensureEnabled(); return Inertia::render('Admin/Careers/Applications/Show',['application'=>$application->load('jobPost')]); }
    public function update(Request $request, JobApplication $application) { $this->ensureEnabled(); $application->update($request->validate(['status'=>'required|in:NEW,REVIEWING,SHORTLISTED,REJECTED,HIRED'])); return back()->with('success','Application updated.'); }

    private function ensureEnabled(): void
    {
        abort_unless(Setting::query()->where('key', 'enableCareersPortal')->value('value') === 'true', 404);
    }
}
