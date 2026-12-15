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
        $media = $this->storeInDatabase($file, $directory, $mimeType);
        $r2Backup = $this->storeR2Backup($file, $directory, $extension);

        if ($r2Backup !== null) {
            try {
                $media->forceFill(['backup_url' => $r2Backup['url']])->save();
            } catch (\Throwable $exception) {
                Log::warning('Cloudflare R2 copy was uploaded but its database reference could not be saved.', [
                    'media_id' => $media->id,
                    'exception_type' => $exception::class,
                ]);
            }

            return [
                'name' => $file->getClientOriginalName(),
                'path' => $r2Backup['path'],
                'url' => $r2Backup['url'],
                'database_url' => '/media/db/'.$media->id,
                'type' => $mimeType,
                'storage' => 'r2',
                'media_id' => $media->id,
            ];
        }

        return [
            'name' => $file->getClientOriginalName(),
            'path' => 'db://'.$media->id,
            'url' => '/media/db/'.$media->id,
            'database_url' => '/media/db/'.$media->id,
            'type' => $mimeType,
            'storage' => 'database',
            'media_id' => $media->id,
        ];
    }

    /**
     * Resolve an image/logo input while preserving a MySQL copy for uploaded files.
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
            $binary = $this->readUploadedBinary($file);
            $r2Backup = $this->storeR2Backup($file, trim($directory, '/'), $extension);

            return [
                'url' => $r2Backup['url'] ?? null,
                'data' => $binary,
                'mime' => $mimeType,
            ];
        }

        if (preg_match('#^/media/db/([0-9a-fA-F-]{36})$#', $submittedUrl, $matches)) {
            $media = StoredMedia::query()->find($matches[1]);

            if (! $media) {
                throw ValidationException::withMessages([
                    'image' => 'The uploaded image copy could not be found. Please upload it again.',
                ]);
            }

            $binary = is_resource($media->data) ? stream_get_contents($media->data) : $media->data;
            $mime = $media->mime_type;
            $backupUrl = $media->backup_url;
            $media->delete();

            return [
                'url' => filled($backupUrl) ? $backupUrl : null,
                'data' => $binary,
                'mime' => $mime,
            ];
        }

        if ($submittedUrl !== '' && $submittedUrl === $existingRawUrl && ! empty($existingData)) {
            return [
                'url' => $submittedUrl,
                'data' => $existingData,
                'mime' => $existingMime,
            ];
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
                'data' => $existingData,
                'mime' => $existingMime,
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

    /**
     * @return array{path: string, url: string}|null
     */
    private function storeR2Backup(UploadedFile $file, string $directory, string $extension): ?array
    {
        if (! $this->hasR2Config()) {
            return null;
        }

        try {
            $filename = Str::uuid()->toString().($extension ? '.'.$extension : '');
            $path = $file->storeAs($directory, $filename, 'r2');

            if (! filled($path)) {
                Log::warning('Cloudflare R2 copy failed. The MySQL media copy was retained.', [
                    'folder' => $directory,
                ]);

                return null;
            }

            return [
                'path' => $path,
                'url' => $this->r2PublicUrl($path),
            ];
        } catch (\Throwable $exception) {
            Log::warning('Cloudflare R2 copy failed. The MySQL media copy was retained.', [
                'folder' => $directory,
                'exception_type' => $exception::class,
            ]);

            return null;
        }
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
