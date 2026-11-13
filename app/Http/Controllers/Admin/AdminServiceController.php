<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Service;
use App\Services\FileUploadService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class AdminServiceController extends Controller
{
    private const IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif', 'webp'];

    public function index(Request $request)
    {
        $items = Service::query()->latest()->paginate(20)->withQueryString();

        return Inertia::render('Admin/Resource/Index', [
            'title' => 'Service',
            'resource' => 'services',
            'items' => $items,
        ]);
    }

    public function create()
    {
        return Inertia::render('Admin/Services/Form', [
            'title' => 'Add New Service',
            'item' => null,
        ]);
    }

    public function store(Request $request, FileUploadService $uploads)
    {
        try {
            Service::create($this->buildServiceData($request, $uploads));
        } catch (ValidationException $exception) {
            throw $exception;
        } catch (\Throwable $exception) {
            Log::error('Service creation failed.', ['exception' => $exception]);

            return back()->withInput()->withErrors(['form' => 'The service could not be saved. Please try again.']);
        }

        return redirect()->route('admin.services.index')->with('success', 'Service created.');
    }

    public function edit(string $id)
    {
        return Inertia::render('Admin/Services/Form', [
            'title' => 'Edit Service',
            'item' => Service::query()->findOrFail($id),
        ]);
    }

    public function update(Request $request, string $id, FileUploadService $uploads)
    {
        $service = Service::query()->findOrFail($id);

        try {
            $service->update($this->buildServiceData($request, $uploads, $service));
        } catch (ValidationException $exception) {
            throw $exception;
        } catch (\Throwable $exception) {
            Log::error('Service update failed.', ['service_id' => $id, 'exception' => $exception]);

            return back()->withInput()->withErrors(['form' => 'The service could not be updated. Please try again.']);
        }

        return redirect()->route('admin.services.index')->with('success', 'Service updated.');
    }

    public function destroy(string $id)
    {
        Service::query()->findOrFail($id)->delete();

        return back()->with('success', 'Service deleted.');
    }

    private function buildServiceData(Request $request, FileUploadService $uploads, ?Service $existing = null): array
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:190'],
            'description' => ['required', 'string'],
            'items' => ['required'],
            'image' => ['nullable', 'string', 'max:1000'],
            'imageFile' => ['nullable', 'file', 'mimes:jpg,jpeg,png,gif,webp', 'max:25600'],
            'sortOrder' => ['nullable', 'integer'],
        ]);

        $image = trim((string) ($validated['image'] ?? ''));
        if ($request->hasFile('imageFile')) {
            $image = $uploads->store(
                $request->file('imageFile'),
                'services',
                self::IMAGE_EXTENSIONS,
                25600,
            )['url'];
        } elseif ($image === '') {
            $image = $existing?->image ?: 'assets/images/service-architecture.jpg';
        }

        $items = $validated['items'];
        if (is_string($items)) {
            $items = explode(',', $items);
        }

        return [
            'title' => trim($validated['title']),
            'description' => $validated['description'],
            'image' => $image,
            'items' => collect(is_array($items) ? $items : [])
                ->map(fn (mixed $item) => trim((string) $item))
                ->filter()
                ->values()
                ->all(),
            'sort_order' => (int) ($validated['sortOrder'] ?? $existing?->sort_order ?? 0),
        ];
    }
}
