<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Partner;
use App\Services\FileUploadService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class AdminPartnerController extends Controller
{
    public function index(Request $request)
    {
        $items = Partner::query()->latest()->paginate(20)->withQueryString();

        return Inertia::render('Admin/Resource/Index', [
            'title' => 'Partner',
            'resource' => 'partners',
            'items' => $items,
        ]);
    }

    public function create()
    {
        return Inertia::render('Admin/Partners/Form', [
            'title' => 'Add New Partner',
            'item' => null,
        ]);
    }

    public function store(Request $request, FileUploadService $uploads)
    {
        try {
            Partner::create($this->buildPartnerData($request, $uploads));
        } catch (ValidationException $exception) {
            throw $exception;
        } catch (\Throwable $exception) {
            Log::error('Partner creation failed.', ['exception' => $exception]);

            return back()->withInput()->withErrors(['form' => 'The partner could not be saved. Please try again.']);
        }

        return redirect()->route('admin.partners.index')->with('success', 'Partner created.');
    }

    public function edit(string $id)
    {
        return Inertia::render('Admin/Partners/Form', [
            'title' => 'Edit Partner',
            'item' => Partner::query()->findOrFail($id),
        ]);
    }

    public function update(Request $request, string $id, FileUploadService $uploads)
    {
        $partner = Partner::query()->findOrFail($id);

        try {
            $partner->update($this->buildPartnerData($request, $uploads, $partner));
        } catch (ValidationException $exception) {
            throw $exception;
        } catch (\Throwable $exception) {
            Log::error('Partner update failed.', ['partner_id' => $id, 'exception' => $exception]);

            return back()->withInput()->withErrors(['form' => 'The partner could not be updated. Please try again.']);
        }

        return redirect()->route('admin.partners.index')->with('success', 'Partner updated.');
    }

    public function destroy(string $id)
    {
        Partner::query()->findOrFail($id)->delete();

        return back()->with('success', 'Partner deleted.');
    }

    private function buildPartnerData(Request $request, FileUploadService $uploads, ?Partner $existing = null): array
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:190'],
            'logo_url' => ['nullable', 'string', 'max:1000'],
            'logoFile' => ['nullable', 'file', 'mimes:jpg,jpeg,png,gif,webp,svg', 'max:5120'],
            'sort_order' => ['nullable', 'integer'],
        ]);

        $media = $uploads->resolveModelMediaInput(
            $request->file('logoFile'),
            (string) ($validated['logo_url'] ?? ''),
            'partners',
            ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'],
            5120,
            '/media/model/partner/',
            $existing?->getRawOriginal('logo_url'),
            $existing ? (is_resource($existing->logo_data) ? stream_get_contents($existing->logo_data) : $existing->logo_data) : null,
            $existing?->logo_mime,
        );

        return [
            'name' => trim($validated['name']),
            'logo_url' => $media['url'],
            'logo_data' => $media['data'],
            'logo_mime' => $media['mime'],
            'sort_order' => (int) ($validated['sort_order'] ?? $existing?->sort_order ?? 0),
        ];
    }
}
