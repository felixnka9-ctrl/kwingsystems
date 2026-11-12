<?php
namespace App\Services;
use App\Models\Author;
use App\Models\Post;
use App\Models\Tag;
use Illuminate\Support\Str;
class PostPublishingService
{
    public function save(array $data, ?Post $post = null): Post
    {
        $data['slug'] = $data['slug'] ?: Str::slug($data['title']);
        $data['reading_time'] = max(1, (int) ceil(str_word_count(strip_tags(json_encode($data['content'] ?? []))) / 200));
        $data['author_id'] = $data['author_id'] ?? Author::firstOrCreate(['name' => 'Kwing Systems'])->id;
        $post ??= new Post();
        $post->fill($data);
        $post->save();
        $tags = collect($data['tags'] ?? [])->filter()->map(fn ($tag) => Tag::firstOrCreate(['name' => trim($tag)])->id)->all();
        $post->tags()->sync($tags);
        return $post->load(['author','tags']);
    }
}
