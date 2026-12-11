<?php

namespace App\Http\Controllers;

use App\Models\Author;
use App\Models\Partner;
use App\Models\Post;
use App\Models\Project;
use App\Models\Service;
use App\Models\StoredMedia;
use App\Models\Team;
use Illuminate\Http\Response;

class MediaController extends Controller
{
    public function database(string $id): Response
    {
        $media = StoredMedia::query()->findOrFail($id);
        $binary = is_resource($media->data) ? stream_get_contents($media->data) : $media->data;

        if ($binary === false || $binary === null || $binary === '') {
            abort(404);
        }

        return $this->binaryResponse($binary, $media->mime_type ?: 'application/octet-stream');
    }

    public function model(string $type, string $id): Response
    {
        $mapping = [
            'project' => [Project::class, 'image_data', 'image_mime'],
            'service' => [Service::class, 'image_data', 'image_mime'],
            'team' => [Team::class, 'image_data', 'image_mime'],
            'partner' => [Partner::class, 'logo_data', 'logo_mime'],
            'post' => [Post::class, 'cover_image_data', 'cover_image_mime'],
            'author' => [Author::class, 'avatar_data', 'avatar_mime'],
        ];

        if (! isset($mapping[$type])) {
            abort(404);
        }

        [$modelClass, $dataColumn, $mimeColumn] = $mapping[$type];
        $record = $modelClass::query()->findOrFail($id);

        $raw = $record->{$dataColumn};
        $binary = is_resource($raw) ? stream_get_contents($raw) : $raw;

        if ($binary === false || $binary === null || $binary === '') {
            abort(404);
        }

        return $this->binaryResponse($binary, $record->{$mimeColumn} ?: 'image/jpeg');
    }

    private function binaryResponse(string $binary, string $mimeType): Response
    {
        $headers = [
            'Content-Type' => $mimeType,
            'Content-Length' => (string) strlen($binary),
            'Cache-Control' => 'public, max-age=31536000',
            'X-Content-Type-Options' => 'nosniff',
        ];

        if (str_contains(strtolower($mimeType), 'svg')) {
            $headers['Content-Security-Policy'] = "default-src 'none'; style-src 'unsafe-inline'; sandbox";
        }

        return response($binary, 200, $headers);
    }
}
