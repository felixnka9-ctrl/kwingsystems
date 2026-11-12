<?php
namespace App\Http\Controllers;
use App\Http\Requests\JobApplicationRequest; use App\Models\JobPost; use App\Services\CareerApplicationService; use Illuminate\Validation\ValidationException;
class CareerApplicationController extends Controller
{
    public function store(JobApplicationRequest $request, string $publicId, CareerApplicationService $service) { $job=JobPost::where('public_id',$publicId)->where('status','PUBLISHED')->firstOrFail(); $data=$request->validated(); unset($data['resume'],$data['attachments'],$data['consent']); $data['job_post_id']=$job->id; $service->submit($data,$request->file('resume'),$request->file('attachments',[])); return back()->with('success','Your application has been submitted.'); }
}
