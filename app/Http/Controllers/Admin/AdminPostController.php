<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\PostRequest;
use App\Models\Post;
use App\Services\PostPublishingService;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Throwable;

class AdminPostController extends Controller
{
    public function index()
    {
        return Inertia::render('Admin/Posts/Index', [
            'posts' => Post::query()
                ->with(['author', 'tags'])
                ->latest('created_at')
                ->get(),
        ]);
    }

    public function create()
    {
        return Inertia::render('Admin/Posts/Editor', ['post' => null]);
    }

    public function store(PostRequest $request, PostPublishingService $service)
    {
        try {
            $service->save($request->validated());

            return redirect()
                ->route('admin.posts.index')
                ->with('success', 'Post created successfully.');
        } catch (Throwable $exception) {
            Log::error('Insight creation failed.', ['exception' => $exception]);

            return back()
                ->withInput()
                ->withErrors(['form' => 'The insight could not be saved. Please try again.']);
        }
    }

    public function edit(Post $post)
    {
        return Inertia::render('Admin/Posts/Editor', [
            'post' => $post->load(['author', 'tags']),
        ]);
    }

    public function update(PostRequest $request, Post $post, PostPublishingService $service)
    {
        try {
            $service->save($request->validated(), $post);

            return redirect()
                ->route('admin.posts.index')
                ->with('success', 'Post updated successfully.');
        } catch (Throwable $exception) {
            Log::error('Insight update failed.', ['post_id' => $post->id, 'exception' => $exception]);

            return back()
                ->withInput()
                ->withErrors(['form' => 'The insight could not be updated. Please try again.']);
        }
    }

    public function destroy(Post $post)
    {
        try {
            $post->delete();

            return back()->with('success', 'Post deleted successfully.');
        } catch (Throwable $exception) {
            Log::error('Insight deletion failed.', ['post_id' => $post->id, 'exception' => $exception]);

            return back()->withErrors(['form' => 'The insight could not be deleted.']);
        }
    }
}
