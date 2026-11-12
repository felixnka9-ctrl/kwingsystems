<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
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

        $disk = $this->uploadDisk();
        $directory = trim($directory, '/');
        $filename = Str::uuid()->toString().($extension ? '.'.$extension : '');
        $path = $file->storeAs($directory, $filename, $disk);

        if (! $path) {
            throw ValidationException::withMessages([
                'file' => 'The file could not be saved. Please try again.',
            ]);
        }

        return [
            'name' => $file->getClientOriginalName(),
            'path' => $path,
            'url' => $this->publicUrl($disk, $path),
            'type' => $file->getMimeType(),
        ];
    }

    private function uploadDisk(): string
    {
        $r2 = config('filesystems.disks.r2', []);

        if (
            filled($r2['key'] ?? null)
            && filled($r2['secret'] ?? null)
            && filled($r2['bucket'] ?? null)
            && filled($r2['endpoint'] ?? null)
        ) {
            return 'r2';
        }

        return config('filesystems.default', 'public');
    }

    private function publicUrl(string $disk, string $path): string
    {
        if ($disk === 'r2' && filled(config('filesystems.disks.r2.url'))) {
            return rtrim((string) config('filesystems.disks.r2.url'), '/').'/'.ltrim($path, '/');
        }

        return Storage::disk($disk)->url($path);
    }
}
