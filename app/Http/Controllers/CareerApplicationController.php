<?php

namespace App\Http\Controllers;

use App\Http\Requests\JobApplicationRequest;
use App\Models\JobPost;
use App\Services\CareerApplicationService;
use Illuminate\Http\RedirectResponse;

class CareerApplicationController extends Controller
{
    public function store(JobApplicationRequest $request, string $publicId, CareerApplicationService $service): RedirectResponse
    {
        $job = JobPost::query()
            ->where('public_id', $publicId)
            ->where('status', 'PUBLISHED')
            ->whereNull('closed_at')
            ->where('expires_at', '>=', now())
            ->firstOrFail();

        $data = $request->validated();
        unset($data['resume'], $data['attachments'], $data['consent']);
        $data['job_post_id'] = $job->id;

        $resume = $request->file('resume');
        $attachments = $request->file('attachments', []);
        $attachments = is_array($attachments) ? $attachments : [];

        $service->submit($data, $resume, $attachments);

        return back()->with('success', 'Your application has been submitted.');
    }
}
