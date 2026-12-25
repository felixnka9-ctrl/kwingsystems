<?php

namespace Tests\Feature;

use App\Enums\PostStatus;
use App\Models\Author;
use App\Models\Post;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PostEngagementTest extends TestCase
{
    use RefreshDatabase;

    private function createPost(PostStatus $status = PostStatus::PUBLISHED): Post
    {
        $author = Author::create(['name' => 'Editorial team']);

        return Post::create([
            'title' => 'Building guide',
            'slug' => 'building-guide',
            'status' => $status,
            'content' => [],
            'author_id' => $author->id,
        ]);
    }

    public function test_guests_can_comment_without_exposing_email_or_recording_dates(): void
    {
        $post = $this->createPost();

        $this->postJson('/insights/building-guide/comments', [
            'name' => 'Alex',
            'email' => 'alex@example.com',
            'content' => 'Helpful guide.',
        ])->assertCreated()->assertJsonMissingPath('comment.email');

        $this->assertDatabaseHas('post_comments', [
            'post_id' => $post->id,
            'name' => 'Alex',
            'email' => 'alex@example.com',
            'content' => 'Helpful guide.',
        ]);
        $this->get('/insights/building-guide')->assertInertia(fn (Assert $page) => $page
            ->where('post.comments.0.name', 'Alex')
            ->missing('post.comments.0.email')
            ->missing('post.comments.0.created_at'));
    }

    public function test_anonymous_likes_can_be_saved_and_removed(): void
    {
        $this->createPost();
        $visitorKey = (string) Str::uuid();

        $this->postJson('/insights/building-guide/like', ['visitor_key' => $visitorKey])
            ->assertOk()->assertJson(['liked' => true, 'likes_count' => 1]);
        $this->get('/insights/building-guide')->assertInertia(fn (Assert $page) => $page->where('likesCount', 1));
        $this->postJson('/insights/building-guide/like', ['visitor_key' => $visitorKey])
            ->assertOk()->assertJson(['liked' => false, 'likes_count' => 0]);
    }

    public function test_draft_posts_cannot_receive_engagement(): void
    {
        $this->createPost(PostStatus::DRAFT);

        $this->postJson('/insights/building-guide/comments', [
            'name' => 'Alex',
            'email' => 'alex@example.com',
            'content' => 'Helpful guide.',
        ])->assertNotFound();
        $this->postJson('/insights/building-guide/like', ['visitor_key' => (string) Str::uuid()])
            ->assertNotFound();
    }
}
