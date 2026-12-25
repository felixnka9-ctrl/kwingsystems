<?php
namespace App\Services;
use App\Models\JobApplication;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
class CareerApplicationService
{
    public function __construct(private FileUploadService $uploads, private NotificationService $notifications) {}
    public function submit(array $data, ?UploadedFile $resume, array $attachments = []): JobApplication
    {
        $resumeData = $this->uploads->store($resume, 'careers/resumes', ['pdf','doc','docx']);
        $data['id'] ??= (string) Str::uuid();
        $data['resume_url'] = $resumeData['url'] ?? '';
        $data['resume_name'] = $resumeData['name'] ?? '';
        $data['attachments'] = collect($attachments)->map(fn ($file) => $this->uploads->store($file, 'careers/attachments'))->values()->all();
        $application = JobApplication::create($data);
        $this->notifications->applicationReceived($application->load('jobPost'));
        return $application;
    }
}
