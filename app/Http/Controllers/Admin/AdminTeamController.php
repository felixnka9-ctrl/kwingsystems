<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Team;
use App\Services\FileUploadService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class AdminTeamController extends Controller
{
    private const IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif', 'webp'];

    public function index(Request $request)
    {
        $items = Team::query()->latest()->paginate(20)->withQueryString();

        return Inertia::render('Admin/Team/Index', [
            'title' => 'Team member',
            'resource' => 'team',
            'items' => $items,
        ]);
    }

    public function create()
    {
        return Inertia::render('Admin/Team/Form', [
            'title' => 'Add New Team Member',
            'item' => null,
        ]);
    }

    public function store(Request $request, FileUploadService $uploads)
    {
        try {
            Team::create($this->buildTeamData($request, $uploads));
        } catch (ValidationException $exception) {
            throw $exception;
        } catch (\Throwable $exception) {
            Log::error('Team member creation failed.', ['exception' => $exception]);

            return back()->withInput()->withErrors(['form' => 'The team member could not be saved. Please try again.']);
        }

        return redirect()->route('admin.team.index')->with('success', 'Team member created.');
    }

    public function edit(string $id)
    {
        return Inertia::render('Admin/Team/Form', [
            'title' => 'Edit Team Member',
            'item' => Team::query()->findOrFail($id),
        ]);
    }

    public function update(Request $request, string $id, FileUploadService $uploads)
    {
        $member = Team::query()->findOrFail($id);

        try {
            $member->update($this->buildTeamData($request, $uploads, $member));
        } catch (ValidationException $exception) {
            throw $exception;
        } catch (\Throwable $exception) {
            Log::error('Team member update failed.', ['team_id' => $id, 'exception' => $exception]);

            return back()->withInput()->withErrors(['form' => 'The team member could not be updated. Please try again.']);
        }

        return redirect()->route('admin.team.index')->with('success', 'Team member updated.');
    }

    public function destroy(string $id)
    {
        Team::query()->findOrFail($id)->delete();

        return back()->with('success', 'Team member deleted.');
    }

    private function buildTeamData(Request $request, FileUploadService $uploads, ?Team $existing = null): array
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:190'],
            'role' => ['required', 'string', 'max:190'],
            'image' => ['nullable', 'string', 'max:1000'],
            'imageFile' => ['nullable', 'file', 'mimes:jpg,jpeg,png,gif,webp', 'max:25600'],
            'sortOrder' => ['nullable', 'integer'],
        ]);

        $media = $uploads->resolveModelMediaInput(
            $request->file('imageFile'),
            (string) ($validated['image'] ?? ''),
            'team',
            self::IMAGE_EXTENSIONS,
            25600,
            '/media/model/team/',
            $existing?->getRawOriginal('image'),
            $existing ? (is_resource($existing->image_data) ? stream_get_contents($existing->image_data) : $existing->image_data) : null,
            $existing?->image_mime,
        );

        return [
            'name' => trim($validated['name']),
            'role' => trim($validated['role']),
            'image' => $media['url'],
            'image_data' => $media['data'],
            'image_mime' => $media['mime'],
            'sort_order' => (int) ($validated['sortOrder'] ?? $existing?->sort_order ?? 0),
        ];
    }
}
