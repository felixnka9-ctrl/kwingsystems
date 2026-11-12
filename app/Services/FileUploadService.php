<?php
namespace App\Services;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
class FileUploadService
{
    public function store(?UploadedFile $file, string $directory, array $mimes = ['jpg','jpeg','png','webp','pdf','doc','docx'], int $maxKb = 25600): ?array
    {
        if (! $file) return null;
        if ($file->getSize() > $maxKb * 1024 || ! in_array(strtolower($file->getClientOriginalExtension()), $mimes, true)) {
            throw ValidationException::withMessages(['file' => 'The uploaded file type or size is not allowed.']);
        }
        $path = $file->store($directory, config('filesystems.default', 'public'));
        return ['name' => $file->getClientOriginalName(), 'path' => $path, 'url' => Storage::url($path), 'type' => $file->getMimeType()];
    }
}
