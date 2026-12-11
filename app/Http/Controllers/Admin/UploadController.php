<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\FileUploadService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class UploadController extends Controller
{
    public function store(Request $request, FileUploadService $uploads)
    {
        $request->validate([
            'file' => 'required|file|mimes:jpg,jpeg,png,gif,webp|max:5120',
        ]);

        try {
            return response()->json(
                $uploads->store(
                    $request->file('file'),
                    'insights',
                    ['jpg', 'jpeg', 'png', 'gif', 'webp'],
                    5120,
                ),
            );
        } catch (\Throwable $exception) {
            Log::error('Insight media upload failed.', ['exception' => $exception]);

            return response()->json(['message' => 'The image could not be uploaded. Please try again.'], 500);
        }
    }

    public function diaspora(Request $request, FileUploadService $uploads)
    {
        $request->validate([
            'file' => 'required|file|mimes:jpg,jpeg,png,gif,webp,mp4,mov,webm,pdf,doc,docx|max:25600',
        ]);

        try {
            return response()->json(
                $uploads->store(
                    $request->file('file'),
                    'diaspora',
                    ['jpg', 'jpeg', 'png', 'gif', 'webp', 'mp4', 'mov', 'webm', 'pdf', 'doc', 'docx'],
                    25600,
                ),
            );
        } catch (\Throwable $exception) {
            Log::error('Diaspora media upload failed.', ['exception' => $exception]);

            return response()->json(['message' => 'The project media could not be uploaded. Please try again.'], 500);
        }
    }

    public function partner(Request $request, FileUploadService $uploads)
    {
        $request->validate([
            'file' => 'required|file|mimes:jpg,jpeg,png,gif,webp,svg|max:5120',
        ]);

        try {
            return response()->json(
                $uploads->store(
                    $request->file('file'),
                    'partners',
                    ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'],
                    5120,
                ),
            );
        } catch (\Throwable $exception) {
            Log::error('Partner logo upload failed.', ['exception' => $exception]);

            return response()->json(['message' => 'The partner logo could not be uploaded. Please try again.'], 500);
        }
    }

    public function media(Request $request, FileUploadService $uploads)
    {
        $validated = $request->validate([
            'folder' => ['nullable', 'string', 'in:insights,services,projects,projects/gallery,team,partners,general'],
            'file' => ['required', 'file', 'mimes:jpg,jpeg,png,gif,webp,svg', 'max:25600'],
        ]);

        $folder = $validated['folder'] ?? 'general';
        $allowedExtensions = $folder === 'partners'
            ? ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg']
            : ['jpg', 'jpeg', 'png', 'gif', 'webp'];

        $extension = strtolower($request->file('file')->getClientOriginalExtension() ?: $request->file('file')->extension());
        if (! in_array($extension, $allowedExtensions, true)) {
            return response()->json(['message' => 'This file type is not allowed for the selected upload target.'], 422);
        }

        try {
            return response()->json(
                $uploads->store(
                    $request->file('file'),
                    $folder,
                    $allowedExtensions,
                    25600,
                ),
            );
        } catch (\Throwable $exception) {
            Log::error('Admin media upload failed.', ['folder' => $folder, 'exception' => $exception]);

            return response()->json(['message' => 'The image could not be uploaded. Please try again.'], 500);
        }
    }

    public function proxy(Request $request)
    {
        $url = (string) $request->validate([
            'url' => ['required', 'url', 'max:2000'],
        ])['url'];

        $host = strtolower((string) parse_url($url, PHP_URL_HOST));
        $publicHost = strtolower((string) parse_url((string) config('filesystems.disks.r2.url'), PHP_URL_HOST));

        if ($host === '' || ($host !== $publicHost && ! str_ends_with($host, '.r2.dev'))) {
            abort(403, 'This image host is not allowed.');
        }

        $response = Http::timeout(20)->get($url);
        if (! $response->successful()) {
            abort(404, 'The image could not be loaded.');
        }

        $contentType = strtolower((string) ($response->header('Content-Type') ?: ''));
        if (! str_starts_with($contentType, 'image/')) {
            abort(415, 'The remote resource is not an image.');
        }

        return response($response->body(), 200, [
            'Content-Type' => $contentType,
            'Cache-Control' => 'private, max-age=300',
        ]);
    }
}
