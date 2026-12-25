<?php

namespace App\Services;

use App\Enums\PostStatus;
use App\Models\Author;
use App\Models\Post;
use App\Models\Tag;
use Illuminate\Support\Str;

class PostPublishingService
{
    public function save(array $data, ?Post $post = null, ?FileUploadService $uploads = null): Post
    {
        $uploads ??= app(FileUploadService::class);
        $content = is_array($data['content'] ?? null)
            ? $data['content']
            : ['type' => 'doc', 'content' => []];
        $status = PostStatus::tryFrom((string) ($data['status'] ?? 'DRAFT')) ?? PostStatus::DRAFT;
        $authorName = trim((string) ($data['author_name'] ?? $data['authorName'] ?? 'Anonymous')) ?: 'Anonymous';
        $authorAvatar = $data['author_avatar'] ?? $data['authorAvatar'] ?? null;
        $authorBio = $data['author_bio'] ?? $data['authorBio'] ?? null;

        $author = Author::firstOrCreate(
            ['name' => $authorName],
            ['bio' => $authorBio],
        );

        $existingAvatarData = is_resource($author->avatar_data)
            ? stream_get_contents($author->avatar_data)
            : $author->avatar_data;
        $avatarMedia = $uploads->resolveModelMediaInput(
            null,
            (string) ($authorAvatar ?? ''),
            'insights',
            ['jpg', 'jpeg', 'png', 'gif', 'webp'],
            25600,
            '/media/model/author/',
            $author->getRawOriginal('avatar'),
            $existingAvatarData,
            $author->avatar_mime,
        );

        $authorUpdates = [];
        if (
            $avatarMedia['url'] !== $author->getRawOriginal('avatar')
            || $avatarMedia['data'] !== $existingAvatarData
            || $avatarMedia['mime'] !== $author->avatar_mime
        ) {
            $authorUpdates['avatar'] = $avatarMedia['url'];
            $authorUpdates['avatar_data'] = $avatarMedia['data'];
            $authorUpdates['avatar_mime'] = $avatarMedia['mime'];
        }
        if ($authorBio !== null && $author->bio !== $authorBio) {
            $authorUpdates['bio'] = $authorBio;
        }
        if ($authorUpdates !== []) {
            $author->update($authorUpdates);
        }

        $post ??= new Post();
        $publishedAt = $status === PostStatus::PUBLISHED
            ? ($post->published_at ?? now())
            : null;

        $coverProvided = array_key_exists('cover_image', $data) || array_key_exists('coverImage', $data);
        $submittedCover = (string) ($data['cover_image'] ?? $data['coverImage'] ?? '');
        $existingCoverData = $post->exists
            ? (is_resource($post->cover_image_data) ? stream_get_contents($post->cover_image_data) : $post->cover_image_data)
            : null;
        $coverMedia = $coverProvided && trim($submittedCover) === ''
            ? ['url' => null, 'data' => null, 'mime' => null]
            : $uploads->resolveModelMediaInput(
                null,
                $submittedCover,
                'insights',
                ['jpg', 'jpeg', 'png', 'gif', 'webp'],
                25600,
                '/media/model/post/',
                $post->exists ? $post->getRawOriginal('cover_image') : null,
                $existingCoverData,
                $post->exists ? $post->cover_image_mime : null,
            );

        $post->fill([
            'title' => trim((string) ($data['title'] ?? '')),
            'slug' => $this->uniqueSlug(
                (string) ($data['slug'] ?? ''),
                (string) ($data['title'] ?? ''),
                $post,
            ),
            'excerpt' => $data['excerpt'] ?? null,
            'status' => $status->value,
            'content' => $content,
            'cover_image' => $coverMedia['url'],
            'cover_image_data' => $coverMedia['data'],
            'cover_image_mime' => $coverMedia['mime'],
            'accent_color' => $data['accent_color'] ?? $data['accentColor'] ?? '#B23A48',
            'reading_time' => $this->estimateReadingTime($content),
            'published_at' => $publishedAt,
            'author_id' => $author->id,
        ]);
        $post->save();

        $tagIds = collect($data['tags'] ?? [])
            ->map(function (mixed $tag): string {
                if (is_array($tag)) {
                    return trim((string) ($tag['name'] ?? ''));
                }

                return trim((string) $tag);
            })
            ->filter()
            ->unique(fn (string $tag) => mb_strtolower($tag))
            ->map(fn (string $tag) => Tag::firstOrCreate(['name' => $tag])->id)
            ->values()
            ->all();

        $post->tags()->sync($tagIds);

        return $post->load(['author', 'tags']);
    }

    private function uniqueSlug(string $requestedSlug, string $title, Post $post): string
    {
        $base = Str::slug($requestedSlug !== '' ? $requestedSlug : $title) ?: 'insight';
        $candidate = $base;
        $suffix = 1;

        while (
            Post::query()
                ->where('slug', $candidate)
                ->when($post->exists, fn ($query) => $query->whereKeyNot($post->getKey()))
                ->exists()
        ) {
            $candidate = $base.'-'.$suffix;
            $suffix++;
        }

        return $candidate;
    }

    private function estimateReadingTime(array $content): int
    {
        $text = [];
        $walk = function (mixed $node) use (&$walk, &$text): void {
            if (! is_array($node)) {
                return;
            }

            if (isset($node['text']) && is_string($node['text'])) {
                $text[] = $node['text'];
            }

            foreach (($node['content'] ?? []) as $child) {
                $walk($child);
            }
        };

        $walk($content);
        preg_match_all('/[\p{L}\p{N}\']+/u', implode(' ', $text), $matches);

        return max(1, (int) round(count($matches[0] ?? []) / 200));
    }
}
