<?php

namespace App\Services;

use App\Models\JobApplication;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use RuntimeException;

class CareerApplicationService
{
    public function __construct(private NotificationService $notifications) {}

    /**
     * @param  array<string, mixed>  $data
     * @param  array<int, UploadedFile>  $attachments
     */
    public function submit(array $data, ?UploadedFile $resume, array $attachments = []): JobApplication
    {
        if (! $resume) {
            throw ValidationException::withMessages(['resume' => 'Please attach your CV or resume.']);
        }

        $resumeData = $this->storeApplicantFile($resume, 'resumes');
        $data['id'] ??= (string) Str::uuid();
        $data['resume_url'] = $resumeData['url'];
        $data['resume_name'] = $resumeData['name'];
        $data['consented_at'] ??= now();
        $data['attachments'] = array_map(
            fn (UploadedFile $file): array => $this->storeApplicantFile($file, 'attachments'),
            $attachments,
        );

        $application = JobApplication::query()->create($data);
        $this->notifications->applicationReceived($application->load('jobPost'));

        return $application;
    }

    /**
     * @return array{name: string, url: string}
     */
    private function storeApplicantFile(UploadedFile $file, string $category): array
    {
        $extension = strtolower($file->getClientOriginalExtension() ?: $file->extension());
        $filename = Str::uuid()->toString().'.'.$extension;
        $path = $file->storeAs('career-applications/'.$category, $filename, 'local');

        if (! filled($path)) {
            throw new RuntimeException('The application file could not be saved.');
        }

        return [
            'name' => $file->getClientOriginalName(),
            'url' => 'private://'.$path,
        ];
    }
}
