<?php

namespace App\Services;

use App\Models\StoredMedia;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class FileUploadService
{
    public function store(
        ?UploadedFile $file,
        string $directory,
        array $mimes = ['jpg', 'jpeg', 'png', 'webp', 'pdf', 'doc', 'docx'],
        int $maxKb = 25600,
    ): ?array {
        if (! $file) {
            return null;
        }

        $extension = $this->validateUpload($file, $mimes, $maxKb);
        $mimeType = $this->resolveMimeType($file, $extension);
        $directory = trim($directory, '/');

        if ($this->hasR2Config()) {
            try {
                $filename = Str::uuid()->toString().($extension ? '.'.$extension : '');
                $path = $file->storeAs($directory, $filename, 'r2');

                if ($path) {
                    return [
                        'name' => $file->getClientOriginalName(),
                        'path' => $path,
                        'url' => $this->r2PublicUrl($path),
                        'type' => $mimeType,
                        'storage' => 'r2',
                    ];
                }
            } catch (\Throwable $exception) {
                Log::warning('Cloudflare R2 upload failed; falling back to MySQL database storage.', [
                    'directory' => $directory,
                    'filename' => $file->getClientOriginalName(),
                    'error' => $exception->getMessage(),
                ]);
            }
        }

        $media = $this->storeInDatabase($file, $directory, $mimeType);

        return [
            'name' => $file->getClientOriginalName(),
            'path' => 'db://'.$media->id,
            'url' => '/media/db/'.$media->id,
            'type' => $mimeType,
            'storage' => 'database',
            'media_id' => $media->id,
        ];
    }

    /**
     * Resolve an image/logo input into either a URL (Cloudflare R2 / external)
     * or a binary database fallback when Cloudflare R2 fails and no URL is provided.
     *
     * @return array{url: ?string, data: ?string, mime: ?string}
     */
    public function resolveModelMediaInput(
        ?UploadedFile $file,
        string $submittedUrl,
        string $directory,
        array $mimes,
        int $maxKb,
        string $modelPrefix,
        ?string $existingRawUrl = null,
        ?string $existingData = null,
        ?string $existingMime = null,
        ?string $defaultUrl = null,
    ): array {
        $submittedUrl = trim($submittedUrl);

        if ($file) {
            $extension = $this->validateUpload($file, $mimes, $maxKb);
            $mimeType = $this->resolveMimeType($file, $extension);

            if ($this->hasR2Config()) {
                try {
                    $filename = Str::uuid()->toString().($extension ? '.'.$extension : '');
                    $path = $file->storeAs(trim($directory, '/'), $filename, 'r2');

                    if ($path) {
                        return [
                            'url' => $this->r2PublicUrl($path),
                            'data' => null,
                            'mime' => null,
                        ];
                    }
                } catch (\Throwable $exception) {
                    Log::warning('Cloudflare R2 upload failed for model; storing binary directly in MySQL.', [
                        'directory' => $directory,
                        'filename' => $file->getClientOriginalName(),
                        'error' => $exception->getMessage(),
                    ]);
                }
            }

            return [
                'url' => null,
                'data' => $this->readUploadedBinary($file),
                'mime' => $mimeType,
            ];
        }

        if (preg_match('#^/media/db/([0-9a-fA-F-]{36})$#', $submittedUrl, $matches)) {
            $media = StoredMedia::query()->find($matches[1]);
            if ($media) {
                $binary = is_resource($media->data) ? stream_get_contents($media->data) : $media->data;
                $mime = $media->mime_type;
                $media->delete();

                return [
                    'url' => null,
                    'data' => $binary,
                    'mime' => $mime,
                ];
            }
        }

        if ($submittedUrl !== '' && str_starts_with($submittedUrl, $modelPrefix)) {
            return [
                'url' => null,
                'data' => $existingData,
                'mime' => $existingMime,
            ];
        }

        if ($submittedUrl !== '') {
            return [
                'url' => $submittedUrl,
                'data' => null,
                'mime' => null,
            ];
        }

        if (filled($existingRawUrl)) {
            return [
                'url' => $existingRawUrl,
                'data' => null,
                'mime' => null,
            ];
        }

        if (! empty($existingData)) {
            return [
                'url' => null,
                'data' => $existingData,
                'mime' => $existingMime,
            ];
        }

        return [
            'url' => $defaultUrl,
            'data' => null,
            'mime' => null,
        ];
    }

    private function validateUpload(UploadedFile $file, array $mimes, int $maxKb): string
    {
        if (! $file->isValid()) {
            throw ValidationException::withMessages([
                'file' => 'The upload could not be read. Please choose the file again.',
            ]);
        }

        $extension = strtolower($file->getClientOriginalExtension() ?: $file->extension());
        $allowedExtensions = array_map('strtolower', $mimes);

        if ($file->getSize() > ($maxKb * 1024) || ! in_array($extension, $allowedExtensions, true)) {
            throw ValidationException::withMessages([
                'file' => 'The uploaded file type or size is not allowed.',
            ]);
        }

        return $extension;
    }

    private function resolveMimeType(UploadedFile $file, string $extension): string
    {
        if ($extension === 'svg') {
            return 'image/svg+xml';
        }

        return $file->getMimeType() ?: 'application/octet-stream';
    }

    private function readUploadedBinary(UploadedFile $file): string
    {
        $realPath = $file->getRealPath();
        $contents = $realPath ? @file_get_contents($realPath) : false;

        if ($contents === false) {
            throw ValidationException::withMessages([
                'file' => 'The uploaded file contents could not be read.',
            ]);
        }

        return $contents;
    }

    private function storeInDatabase(UploadedFile $file, string $directory, string $mimeType): StoredMedia
    {
        $binary = $this->readUploadedBinary($file);

        return StoredMedia::create([
            'folder' => $directory ?: 'general',
            'original_name' => $file->getClientOriginalName(),
            'mime_type' => $mimeType,
            'size' => strlen($binary),
            'data' => $binary,
        ]);
    }

    private function hasR2Config(): bool
    {
        $r2 = config('filesystems.disks.r2', []);

        return filled($r2['key'] ?? null)
            && filled($r2['secret'] ?? null)
            && filled($r2['bucket'] ?? null)
            && filled($r2['endpoint'] ?? null);
    }

    private function r2PublicUrl(string $path): string
    {
        if (filled(config('filesystems.disks.r2.url'))) {
            return rtrim((string) config('filesystems.disks.r2.url'), '/').'/'.ltrim($path, '/');
        }

        return Storage::disk('r2')->url($path);
    }
}
