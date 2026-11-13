<?php

namespace App\Http\Controllers\Admin;

use App\Models\JobPost;
use App\Models\Setting;
use Illuminate\Http\Request;

class AdminCareerController extends AdminResourceController
{
    protected string $model = JobPost::class;
    protected string $title = 'Job post';
    protected string $resource = 'careers';
    protected array $rules = [
        'public_id' => 'required|string|max:190',
        'title' => 'required|string|max:190',
        'department' => 'required|string|max:190',
        'location' => 'required|string|max:190',
        'employment_type' => 'required|string|max:120',
        'salary_range' => 'nullable|string|max:120',
        'level' => 'required|string|max:80',
        'education_requirements' => 'array',
        'experience_years' => 'nullable|string|max:80',
        'summary' => 'required|string',
        'description' => 'required|string',
        'requirements' => 'array',
        'responsibilities' => 'array',
        'questions' => 'array',
        'status' => 'required|in:DRAFT,PUBLISHED',
        'published_at' => 'nullable|date',
        'expires_at' => 'required|date',
        'closed_at' => 'nullable|date',
    ];

    public function index(Request $request)
    {
        $this->ensureEnabled();
        return parent::index($request);
    }

    public function create()
    {
        $this->ensureEnabled();
        return parent::create();
    }

    public function store(Request $request)
    {
        $this->ensureEnabled();
        return parent::store($request);
    }

    public function edit(string $id)
    {
        $this->ensureEnabled();
        return parent::edit($id);
    }

    public function update(Request $request, string $id)
    {
        $this->ensureEnabled();
        return parent::update($request, $id);
    }

    public function destroy(string $id)
    {
        $this->ensureEnabled();
        return parent::destroy($id);
    }

    private function ensureEnabled(): void
    {
        abort_unless(Setting::query()->where('key', 'enableCareersPortal')->value('value') === 'true', 404);
    }
}
