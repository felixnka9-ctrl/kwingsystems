<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Services\FileUploadService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class AdminProjectController extends Controller
{
    private const IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif', 'webp'];

    public function index(Request $request)
    {
        $items = Project::query()->latest()->paginate(20)->withQueryString();

        return Inertia::render('Admin/Resource/Index', [
            'title' => 'Project',
            'resource' => 'projects',
            'items' => $items,
        ]);
    }

    public function create()
    {
        return Inertia::render('Admin/Projects/Form', [
            'title' => 'Add New Project',
            'item' => null,
        ]);
    }

    public function store(Request $request, FileUploadService $uploads)
    {
        try {
            Project::create($this->buildProjectData($request, $uploads));
        } catch (ValidationException $exception) {
            throw $exception;
        } catch (\Throwable $exception) {
            Log::error('Project creation failed.', ['exception' => $exception]);

            return back()->withInput()->withErrors(['form' => 'The project could not be saved. Please try again.']);
        }

        return redirect()->route('admin.projects.index')->with('success', 'Project created.');
    }

    public function edit(string $id)
    {
        return Inertia::render('Admin/Projects/Form', [
            'title' => 'Edit Project',
            'item' => Project::query()->findOrFail($id),
        ]);
    }

    public function update(Request $request, string $id, FileUploadService $uploads)
    {
        $project = Project::query()->findOrFail($id);

        try {
            $project->update($this->buildProjectData($request, $uploads, $project));
        } catch (ValidationException $exception) {
            throw $exception;
        } catch (\Throwable $exception) {
            Log::error('Project update failed.', ['project_id' => $id, 'exception' => $exception]);

            return back()->withInput()->withErrors(['form' => 'The project could not be updated. Please try again.']);
        }

        return redirect()->route('admin.projects.index')->with('success', 'Project updated.');
    }

    public function destroy(string $id)
    {
        Project::query()->findOrFail($id)->delete();

        return back()->with('success', 'Project deleted.');
    }

    private function buildProjectData(Request $request, FileUploadService $uploads, ?Project $existing = null): array
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:190'],
            'category' => ['required', 'string', 'max:120'],
            'location' => ['required', 'string', 'max:190'],
            'image' => ['nullable', 'string', 'max:1000'],
            'imageFile' => ['nullable', 'file', 'mimes:jpg,jpeg,png,gif,webp', 'max:25600'],
            'galleryImages' => ['nullable', 'string'],
            'galleryFiles' => ['nullable', 'array'],
            'galleryFiles.*' => ['file', 'mimes:jpg,jpeg,png,gif,webp', 'max:25600'],
            'showOnHomepage' => ['nullable'],
            'sortOrder' => ['nullable', 'integer'],
            'description' => ['nullable', 'string'],
            'detailedDescription' => ['nullable', 'string'],
            'client' => ['nullable', 'string', 'max:190'],
            'completionYear' => ['nullable', 'integer', 'min:1900', 'max:2200'],
            'completionMonth' => ['nullable', 'string', 'max:20'],
            'size' => ['nullable', 'string', 'max:30'],
            'sizeUnit' => ['nullable', 'string', 'max:30'],
            'status' => ['nullable', 'string', 'max:80'],
            'team' => ['nullable'],
        ]);

        $media = $uploads->resolveModelMediaInput(
            $request->file('imageFile'),
            (string) ($validated['image'] ?? ''),
            'projects',
            self::IMAGE_EXTENSIONS,
            25600,
            '/media/model/project/',
            $existing?->getRawOriginal('image'),
            $existing ? (is_resource($existing->image_data) ? stream_get_contents($existing->image_data) : $existing->image_data) : null,
            $existing?->image_mime,
            '/assets/images/project-1.jpg',
        );

        $galleryImages = $this->decodeStringList(
            $validated['galleryImages'] ?? null,
            $existing?->gallery_images ?? [],
        );
        foreach ($request->file('galleryFiles', []) as $file) {
            $galleryImages[] = $uploads->store(
                $file,
                'projects/gallery',
                self::IMAGE_EXTENSIONS,
                25600,
            )['url'];
        }

        $team = $this->decodeJson($validated['team'] ?? null);

        return [
            'title' => trim($validated['title']),
            'category' => trim($validated['category']),
            'location' => trim($validated['location']),
            'image' => $media['url'],
            'image_data' => $media['data'],
            'image_mime' => $media['mime'],
            'gallery_images' => $galleryImages,
            'show_on_homepage' => filter_var($validated['showOnHomepage'] ?? false, FILTER_VALIDATE_BOOLEAN),
            'sort_order' => (int) ($validated['sortOrder'] ?? $existing?->sort_order ?? 0),
            'description' => $validated['description'] ?? null,
            'detailed_description' => $validated['detailedDescription'] ?? null,
            'client' => blank($validated['client'] ?? null) ? null : trim($validated['client']),
            'year' => $validated['completionYear'] ?? null,
            'completion_date' => $this->completionDate(
                $validated['completionYear'] ?? null,
                $validated['completionMonth'] ?? null,
            ),
            'size' => $this->integerOrNull($validated['size'] ?? null),
            'size_unit' => blank($validated['sizeUnit'] ?? null) ? null : $validated['sizeUnit'],
            'status' => blank($validated['status'] ?? null) ? null : $validated['status'],
            'team' => $team ?? $existing?->team,
        ];
    }

    private function decodeStringList(?string $value, mixed $fallback = []): array
    {
        $decoded = $this->decodeJson($value);
        $list = is_array($decoded) ? $decoded : (is_array($fallback) ? $fallback : []);

        return collect($list)
            ->map(fn (mixed $item) => is_string($item) ? trim($item) : '')
            ->filter()
            ->values()
            ->all();
    }

    private function decodeJson(mixed $value): mixed
    {
        if (is_string($value)) {
            $decoded = json_decode($value, true);

            return json_last_error() === JSON_ERROR_NONE ? $decoded : null;
        }

        return is_array($value) ? $value : null;
    }

    private function integerOrNull(mixed $value): ?int
    {
        $value = preg_replace('/[^0-9-]/', '', (string) $value);

        return $value === '' ? null : (int) $value;
    }

    private function completionDate(mixed $year, mixed $month): ?string
    {
        if (! $year || ! $month) {
            return null;
        }

        try {
            $monthNumber = Carbon::parse('1 '.trim((string) $month).' 2000')->month;

            return Carbon::create((int) $year, $monthNumber, 1)->toDateString();
        } catch (\Throwable) {
            return null;
        }
    }
}
