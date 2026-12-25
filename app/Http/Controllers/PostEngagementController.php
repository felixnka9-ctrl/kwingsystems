<?php

namespace App\Http\Controllers;

use App\Enums\PostStatus;
use App\Models\Post;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PostEngagementController extends Controller
{
    public function comment(Request $request, string $slug): JsonResponse
    {
        $post = $this->publishedPost($slug);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:190'],
            'email' => ['required', 'email', 'max:190'],
            'content' => ['required', 'string', 'max:4000'],
        ]);

        $comment = $post->comments()->create($data);

        return response()->json([
            'comment' => [
                'id' => $comment->id,
                'name' => $comment->name,
                'content' => $comment->content,
            ],
        ], 201);
    }

    public function like(Request $request, string $slug): JsonResponse
    {
        $data = $request->validate(['visitor_key' => ['required', 'uuid']]);

        return DB::transaction(function () use ($slug, $data): JsonResponse {
            $post = $this->publishedPost($slug, true);
            $likes = DB::table('post_likes')->where('post_id', $post->id);
            $visitorLike = (clone $likes)->where('visitor_key', $data['visitor_key']);
            $liked = ! $visitorLike->exists();

            if ($liked) {
                DB::table('post_likes')->insert([
                    'post_id' => $post->id,
                    'visitor_key' => $data['visitor_key'],
                ]);
            } else {
                $visitorLike->delete();
            }

            return response()->json(['liked' => $liked, 'likes_count' => $likes->count()]);
        });
    }

    private function publishedPost(string $slug, bool $lock = false): Post
    {
        return Post::query()
            ->where('slug', $slug)
            ->where('status', PostStatus::PUBLISHED->value)
            ->when($lock, fn ($query) => $query->lockForUpdate())
            ->firstOrFail();
    }
}
