<?php

namespace App\Http\Controllers;

use App\Enums\PostStatus;
use App\Models\Post;
use App\Support\DbSafe;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class PostController extends Controller
{
    public function index()
    {
        $result = DbSafe::attempt(fn () => Post::query()->with(['author', 'tags'])->where('status', PostStatus::PUBLISHED->value)->orderByDesc('created_at')->get(), collect());

        return Inertia::render('Insights/Index', ['posts' => $result['value'], 'postsAvailable' => $result['available']]);
    }

    public function show(string $slug)
    {
        $result = DbSafe::attempt(function () use ($slug) {
            $post = Post::query()->with(['author', 'tags', 'comments' => fn ($query) => $query->select('id', 'post_id', 'name', 'content')->orderByDesc('id')])->where('slug', $slug)->where('status', PostStatus::PUBLISHED->value)->first();
            if (! $post) {
                return null;
            }
            $related = Post::query()->with(['author', 'tags'])->where('status', PostStatus::PUBLISHED->value)->whereKeyNot($post->getKey())->whereHas('tags', fn ($q) => $q->whereIn('tags.id', $post->tags->pluck('id')))->take(3)->get();
            if ($related->count() < 3) {
                $related = $related->concat(Post::query()->with(['author', 'tags'])->where('status', PostStatus::PUBLISHED->value)->whereNotIn('id', [$post->getKey(), ...$related->pluck('id')->all()])->latest('created_at')->take(3 - $related->count())->get());
            }

            return [
                'post' => $post,
                'related' => $related->values(),
                'likesCount' => DB::table('post_likes')->where('post_id', $post->id)->count(),
            ];
        }, null);
        if ($result['available']) {
            abort_unless($result['value'], 404);
        }

        return Inertia::render('Insights/Show', ['post' => $result['value']['post'] ?? null, 'related' => $result['value']['related'] ?? [], 'likesCount' => $result['value']['likesCount'] ?? 0, 'dataAvailable' => $result['available']]);
    }
}
