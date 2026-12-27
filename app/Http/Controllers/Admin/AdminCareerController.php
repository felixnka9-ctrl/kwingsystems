<?php

namespace App\Http\Controllers\Admin;

use App\Enums\JobPostStatus;
use App\Http\Controllers\Controller;
use App\Models\JobApplication;
use App\Models\JobPost;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AdminCareerController extends Controller
{
    public function index(): Response
    {
        $jobs = JobPost::query()
            ->withCount('applications')
            ->latest()
            ->paginate(20)
            ->withQueryString()
            ->through(fn (JobPost $job): array => [
                'id' => $job->id,
                'public_id' => $job->public_id,
                'title' => $job->title,
                'department' => $job->department,
                'location' => $job->location,
                'employment_type' => $job->employment_type,
                'status' => $job->status->value,
                'expires_at' => $job->expires_at?->toISOString(),
                'closed_at' => $job->closed_at?->toISOString(),
                'applications_count' => $job->applications_count,
            ]);

        return Inertia::render('Admin/Careers/Index', [
            'jobs' => $jobs,
            'stats' => [
                'total' => JobPost::query()->count(),
                'open' => JobPost::query()
                    ->where('status', JobPostStatus::PUBLISHED)
                    ->whereNull('closed_at')
                    ->where('expires_at', '>=', now())
                    ->count(),
                'applications' => JobApplication::query()->count(),
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Careers/Form', [
            'job' => null,
            'defaultExpiresAt' => now()->addDays(30)->format('Y-m-d\TH:i'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validatedJobData($request);
        $data['public_id'] = $this->uniquePublicId($data['title']);
        $data['published_at'] = $data['status'] === JobPostStatus::PUBLISHED->value ? now() : null;

        JobPost::query()->create($data);

        return redirect()->route('admin.careers.index')->with('success', 'Job post created.');
    }

    public function edit(string $career): Response
    {
        $job = JobPost::query()->findOrFail($career);

        return Inertia::render('Admin/Careers/Form', [
            'job' => [
                'id' => $job->id,
                'title' => $job->title,
                'department' => $job->department,
                'location' => $job->location,
                'employment_type' => $job->employment_type,
                'salary_range' => $job->salary_range,
                'level' => $job->level,
                'education_requirements' => implode("\n", $job->education_requirements ?? []),
                'experience_years' => $job->experience_years,
                'summary' => $job->summary,
                'description' => $job->description,
                'requirements' => implode("\n", $job->requirements ?? []),
                'responsibilities' => implode("\n", $job->responsibilities ?? []),
                'questions' => implode("\n", $job->questions ?? []),
                'status' => $job->status->value,
                'expires_at' => $job->expires_at?->format('Y-m-d\TH:i'),
            ],
            'defaultExpiresAt' => now()->addDays(30)->format('Y-m-d\TH:i'),
        ]);
    }

    public function update(Request $request, string $career): RedirectResponse
    {
        $job = JobPost::query()->findOrFail($career);
        $data = $this->validatedJobData($request);
        $data['published_at'] = $data['status'] === JobPostStatus::PUBLISHED->value
            ? ($job->published_at ?? now())
            : null;

        $job->update($data);

        return redirect()->route('admin.careers.index')->with('success', 'Job post updated.');
    }

    public function toggleClosed(JobPost $career): RedirectResponse
    {
        $isClosed = $career->closed_at !== null;
        $career->update(['closed_at' => $isClosed ? null : now()]);

        return back()->with('success', $isClosed ? 'Job post reopened.' : 'Job post closed.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validatedJobData(Request $request): array
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:190'],
            'department' => ['required', 'string', 'max:190'],
            'location' => ['required', 'string', 'max:190'],
            'employment_type' => ['required', 'string', 'max:120'],
            'salary_range' => ['nullable', 'string', 'max:120'],
            'level' => ['required', 'string', 'max:80'],
            'education_requirements' => ['nullable', 'string'],
            'experience_years' => ['nullable', 'string', 'max:80'],
            'summary' => ['required', 'string', 'max:2000'],
            'description' => ['required', 'string'],
            'requirements' => ['nullable', 'string'],
            'responsibilities' => ['nullable', 'string'],
            'questions' => ['nullable', 'string'],
            'status' => ['required', 'in:DRAFT,PUBLISHED'],
            'expires_at' => ['required', 'date'],
        ]);

        foreach (['education_requirements', 'requirements', 'responsibilities', 'questions'] as $listField) {
            $data[$listField] = $this->parseLines($data[$listField] ?? null);
        }

        return $data;
    }

    /** @return list<string> */
    private function parseLines(?string $value): array
    {
        $lines = preg_split('/\R/u', (string) $value) ?: [];

        return array_values(array_filter(
            array_map(static fn (string $line): string => trim($line), $lines),
            static fn (string $line): bool => $line !== '',
        ));
    }

    private function uniquePublicId(string $title): string
    {
        $slug = Str::limit(Str::slug($title) ?: 'job', 175, '');
        do {
            $publicId = $slug.'-'.Str::lower(Str::random(6));
        } while (JobPost::query()->where('public_id', $publicId)->exists());

        return $publicId;
    }
}
