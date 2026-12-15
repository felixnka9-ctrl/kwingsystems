<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\Author;
use App\Models\Partner;
use App\Models\Post;
use App\Models\Project;
use App\Models\Service;
use App\Models\StoredMedia;
use App\Models\Team;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class DatabaseImageFallbackTest extends TestCase
{
    use RefreshDatabase;

    private function actingAsAdmin(): User
    {
        $user = User::factory()->create([
            'role' => UserRole::SUPERADMIN,
        ]);

        $this->actingAs($user);

        return $user;
    }

    public function test_upload_falls_back_to_database_when_r2_fails_and_serves_binary(): void
    {
        $this->actingAsAdmin();

        Config::set('filesystems.disks.r2.key', 'bad-key');
        Config::set('filesystems.disks.r2.secret', 'bad-secret');
        Config::set('filesystems.disks.r2.bucket', 'bad-bucket');
        Config::set('filesystems.disks.r2.endpoint', 'https://invalid.r2.example');
        Storage::shouldReceive('disk')
            ->with('r2')
            ->andThrow(new \RuntimeException('Simulated R2 outage'));

        $file = UploadedFile::fake()->image('sample.png', 40, 40);

        $response = $this->postJson('/admin/media-upload', [
            'folder' => 'services',
            'file' => $file,
        ]);

        $response->assertOk()
            ->assertJsonPath('storage', 'database');

        $url = $response->json('url');
        $this->assertStringStartsWith('/media/db/', $url);

        $mediaId = $response->json('media_id');
        $this->assertDatabaseHas('stored_media', ['id' => $mediaId]);

        $served = $this->get($url);
        $served->assertOk();
        $served->assertHeader('Content-Type', 'image/png');
        $this->assertNotEmpty($served->getContent());
    }

    public function test_upload_saves_a_database_copy_and_cloudflare_backup_when_r2_succeeds(): void
    {
        $this->actingAsAdmin();
        Config::set('filesystems.disks.r2.key', 'test-key');
        Config::set('filesystems.disks.r2.secret', 'test-secret');
        Config::set('filesystems.disks.r2.bucket', 'test-bucket');
        Config::set('filesystems.disks.r2.endpoint', 'https://account.r2.example');
        Config::set('filesystems.disks.r2.url', 'https://cdn.example.com');
        Storage::fake('r2');

        $response = $this->postJson('/admin/media-upload', [
            'folder' => 'projects',
            'file' => UploadedFile::fake()->image('project.png', 40, 40),
        ]);

        $response->assertOk()
            ->assertJsonPath('storage', 'r2');

        $media = StoredMedia::query()->findOrFail($response->json('media_id'));

        $this->assertNotEmpty($media->data);
        $this->assertSame(strlen($media->data), $media->size);
        $this->assertSame($response->json('url'), $media->backup_url);
        $this->assertStringStartsWith('/media/db/', $response->json('database_url'));
        $this->assertTrue(Storage::disk('r2')->exists($response->json('path')));

        $this->get($response->json('database_url'))
            ->assertOk()
            ->assertHeader('Content-Type', 'image/png')
            ->assertContent($media->data);
    }

    public function test_models_store_binary_fallback_when_r2_fails_and_prefer_url_when_present(): void
    {
        $this->actingAsAdmin();

        Config::set('filesystems.disks.r2.key', null);

        $serviceFile = UploadedFile::fake()->image('service.jpg', 50, 50);
        $this->post('/admin/services', [
            'title' => 'Custom Service',
            'description' => 'Service description',
            'items' => 'Item A, Item B',
            'sortOrder' => 1,
            'imageFile' => $serviceFile,
        ])->assertRedirect('/admin/services');

        $service = Service::query()->firstOrFail();
        $this->assertNull($service->getRawOriginal('image'));
        $this->assertNotEmpty($service->image_data);
        $this->assertSame("/media/model/service/{$service->id}", $service->image);
        $this->assertArrayNotHasKey('image_data', $service->toArray());

        $this->get($service->image)
            ->assertOk()
            ->assertHeader('Content-Type', 'image/jpeg');

        // When URL is set on a model, URL takes precedence over binary fallback
        $project = Project::create([
            'title' => 'URL Project',
            'category' => 'Residential',
            'location' => 'Mombasa',
            'image' => 'https://cdn.example.com/project.jpg',
            'image_data' => 'fallback-bytes',
            'image_mime' => 'image/png',
            'gallery_images' => [],
        ]);
        $this->assertSame('https://cdn.example.com/project.jpg', $project->image);

        // When URL is empty/null, fallback URL resolves and serves binary for all models
        $team = Team::create([
            'name' => 'Arch. Jane',
            'role' => 'Lead',
            'image' => null,
            'image_data' => 'team-bytes',
            'image_mime' => 'image/png',
        ]);
        $this->assertSame("/media/model/team/{$team->id}", $team->image);
        $this->get($team->image)->assertOk()->assertHeader('Content-Type', 'image/png');

        $partner = Partner::create([
            'name' => 'Partner Co',
            'logo_url' => null,
            'logo_data' => 'partner-bytes',
            'logo_mime' => 'image/webp',
        ]);
        $this->assertSame("/media/model/partner/{$partner->id}", $partner->logo_url);
        $this->get($partner->logo_url)->assertOk()->assertHeader('Content-Type', 'image/webp');

        // StoredMedia fallback URL submitted to Post moves binary directly onto Post & Author
        $storedCover = StoredMedia::create([
            'folder' => 'insights',
            'original_name' => 'cover.jpg',
            'mime_type' => 'image/jpeg',
            'size' => 11,
            'data' => 'cover-bytes',
        ]);
        $storedAvatar = StoredMedia::create([
            'folder' => 'insights',
            'original_name' => 'avatar.png',
            'mime_type' => 'image/png',
            'size' => 12,
            'data' => 'avatar-bytes',
        ]);

        $this->post('/admin/posts', [
            'title' => 'Fallback Post',
            'slug' => 'fallback-post',
            'status' => 'PUBLISHED',
            'cover_image' => "/media/db/{$storedCover->id}",
            'author_name' => 'Test Author',
            'author_avatar' => "/media/db/{$storedAvatar->id}",
            'content' => ['type' => 'doc', 'content' => []],
        ])->assertRedirect('/admin/posts');

        $post = Post::query()->firstOrFail();
        $author = Author::query()->firstOrFail();

        $this->assertNull($post->getRawOriginal('cover_image'));
        $this->assertSame("/media/model/post/{$post->id}", $post->cover_image);
        $this->get($post->cover_image)->assertOk()->assertHeader('Content-Type', 'image/jpeg');

        $this->assertNull($author->getRawOriginal('avatar'));
        $this->assertSame("/media/model/author/{$author->id}", $author->avatar);
        $this->get($author->avatar)->assertOk()->assertHeader('Content-Type', 'image/png');
    }
}
