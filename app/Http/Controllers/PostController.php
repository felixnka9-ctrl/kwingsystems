<?php

namespace App\Http\Controllers;

use App\Enums\PostStatus;
use App\Models\Post;
use App\Support\DbSafe;
use Inertia\Inertia;

class PostController extends Controller
{
    public function index()
    {
        return Inertia::render('Insights/Index', [
            'posts' => DbSafe::call(
                fn () => Post::query()
                    ->with(['author', 'tags'])
                    ->where('status', PostStatus::PUBLISHED->value)
                    ->orderByDesc('created_at')
                    ->get(),
                collect(),
            ),
        ]);
    }

    public function show(string $slug)
    {
        $post = Post::query()
            ->with(['author', 'tags'])
            ->where('slug', $slug)
            ->where('status', PostStatus::PUBLISHED->value)
            ->firstOrFail();

        $tagIds = $post->tags->pluck('id');
        $related = Post::query()
            ->with(['author', 'tags'])
            ->where('status', PostStatus::PUBLISHED->value)
            ->whereKeyNot($post->getKey())
            ->when($tagIds->isNotEmpty(), fn ($query) => $query->whereHas(
                'tags',
                fn ($tagQuery) => $tagQuery->whereIn('tags.id', $tagIds),
            ))
            ->take(3)
            ->get();

        if ($related->count() < 3) {
            $fallback = Post::query()
                ->with(['author', 'tags'])
                ->where('status', PostStatus::PUBLISHED->value)
                ->whereNotIn('id', [$post->getKey(), ...$related->pluck('id')->all()])
                ->latest('created_at')
                ->take(3 - $related->count())
                ->get();
            $related = $related->concat($fallback);
        }

        return Inertia::render('Insights/Show', [
            'post' => $post,
            'related' => $related->values(),
        ]);
    }
}
