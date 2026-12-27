<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ApplicationStatus;
use App\Http\Controllers\Controller;
use App\Models\JobApplication;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminJobApplicationController extends Controller
{
    public function index(Request $request): Response
    {
        $jobId = $request->string('job')->toString();
        $status = $request->string('status')->toString();

        return Inertia::render('Admin/Careers/Applications/Index', [
            'applications' => JobApplication::query()
                ->with('jobPost')
                ->when($jobId !== '', fn ($query) => $query->where('job_post_id', $jobId))
                ->when($status !== '', fn ($query) => $query->where('status', $status))
                ->latest()
                ->paginate(20)
                ->withQueryString(),
            'statuses' => array_column(ApplicationStatus::cases(), 'value'),
            'filters' => ['job' => $jobId, 'status' => $status],
        ]);
    }

    public function show(JobApplication $application): Response
    {
        return Inertia::render('Admin/Careers/Applications/Show', [
            'application' => $application->load('jobPost'),
            'statuses' => array_column(ApplicationStatus::cases(), 'value'),
        ]);
    }

    public function update(Request $request, JobApplication $application): RedirectResponse
    {
        $application->update($request->validate([
            'status' => ['required', 'in:NEW,REVIEWING,SHORTLISTED,REJECTED,HIRED'],
        ]));

        return back()->with('success', 'Application status updated.');
    }

    public function downloadResume(JobApplication $application): StreamedResponse
    {
        return $this->downloadPrivateFile($application->resume_url, $application->resume_name);
    }

    public function downloadAttachment(JobApplication $application, int $attachmentIndex): StreamedResponse
    {
        $attachment = $application->attachments[$attachmentIndex] ?? null;
        abort_unless(is_array($attachment) && isset($attachment['url'], $attachment['name']), 404);

        return $this->downloadPrivateFile($attachment['url'], $attachment['name']);
    }

    private function downloadPrivateFile(string $storedUrl, string $filename): StreamedResponse
    {
        $privatePrefix = 'private://';
        abort_unless(str_starts_with($storedUrl, $privatePrefix), 404);

        $path = substr($storedUrl, strlen($privatePrefix));
        abort_unless(
            str_starts_with($path, 'career-applications/resumes/')
                || str_starts_with($path, 'career-applications/attachments/'),
            404,
        );

        $disk = Storage::disk('local');
        abort_unless($disk->exists($path), 404);

        return $disk->download($path, basename($filename));
    }
}
