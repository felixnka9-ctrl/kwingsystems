<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller; use App\Models\Author; use App\Models\Enquiry; use App\Models\JobApplication; use App\Models\JobPost; use App\Models\Partner; use App\Models\Post; use App\Models\Project; use App\Models\Service; use App\Models\Setting; use App\Models\Team; use App\Models\Testimonial; use App\Models\User; use App\Services\CareerApplicationService; use App\Services\PostPublishingService; use Illuminate\Http\Request; use Illuminate\Support\Facades\Hash; use Illuminate\Support\Str;
class LegacyApiController extends Controller
{
    private array $models=['posts'=>Post::class,'projects'=>Project::class,'services'=>Service::class,'team'=>Team::class,'testimonials'=>Testimonial::class,'partners'=>Partner::class,'settings'=>Setting::class,'users'=>User::class,'careers/jobs'=>JobPost::class];
    private function model(string $resource): string { abort_unless(isset($this->models[$resource]),404); return $this->models[$resource]; }
    public function index(string $resource) { $class=$this->model($resource); return response()->json($class==='posts' ? [] : $class::latest()->paginate(50)); }
    public function show(string $resource, string $id) { $item=$this->model($resource)::findOrFail($id); return response()->json($item); }
    public function store(Request $request, string $resource, ?PostPublishingService $posts=null) { $class=$this->model($resource); $data=$request->all(); if($class===Post::class){return response()->json($posts->save($data),201);} if($class===User::class){$data['password']=Hash::make($data['password']??Str::random(32));$data['role']=$data['role']??'ADMIN';} $item=$class::create($data); return response()->json($item,201); }
    public function update(Request $request, string $resource, string $id, ?PostPublishingService $posts=null) { $item=$this->model($resource)::findOrFail($id); $data=$request->all(); if($item instanceof Post){$item=$posts->save($data,$item);} else {$item->update($data);} return response()->json($item); }
    public function destroy(string $resource, string $id) { $this->model($resource)::findOrFail($id)->delete(); return response()->json(['ok'=>true]); }
    public function careerJobs() { $this->ensureCareersEnabled(); return $this->index('careers/jobs'); }
    public function careerJob(string $id) { $this->ensureCareersEnabled(); return $this->show('careers/jobs',$id); }
    public function careerApplication(Request $request, CareerApplicationService $service) { $this->ensureCareersEnabled(); $data=$request->validate(['job_post_id'=>'required|uuid','name'=>'required|string|max:190','email'=>'required|email','phone'=>'required|string|max:40','cover_letter'=>'required|string','answers'=>'array','resume'=>'required|file|mimes:pdf,doc,docx|max:10240']); $resume=$request->file('resume'); unset($data['resume']); $application=$service->submit($data,$resume,[]); return response()->json($application,201); }
    public function application(string $id) { $this->ensureCareersEnabled(); return response()->json(JobApplication::with('jobPost')->findOrFail($id)); }
    public function applicationUpdate(Request $request, string $id) { $this->ensureCareersEnabled(); $application=JobApplication::findOrFail($id); $application->update($request->validate(['status'=>'required|in:NEW,REVIEWING,SHORTLISTED,REJECTED,HIRED'])); return response()->json($application); }
    public function resetPassword(Request $request, string $id) { $request->validate(['password'=>'required|string|min:8']); $user=User::findOrFail($id); $user->update(['password'=>Hash::make($request->password)]); return response()->json(['ok'=>true]); }

    private function ensureCareersEnabled(): void { abort_unless(Setting::query()->where('key', 'enableCareersPortal')->value('value') === 'true', 403); }
}
