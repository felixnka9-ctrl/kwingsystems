<?php

namespace App\Models;

use App\Enums\PostStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Post extends Model
{
    use HasFactory;

    protected $fillable = [
        'title', 'slug', 'excerpt', 'status', 'content',
        'cover_image', 'cover_image_data', 'cover_image_mime',
        'accent_color', 'reading_time', 'published_at', 'author_id',
    ];

    protected $hidden = ['cover_image_data'];

    protected function casts(): array
    {
        return [
            'content' => 'array',
            'status' => PostStatus::class,
            'published_at' => 'datetime',
            'reading_time' => 'integer',
        ];
    }

    public function getCoverImageAttribute(?string $value): ?string
    {
        if (filled($value)) {
            return $value;
        }

        if (! empty($this->attributes['cover_image_data']) && $this->exists) {
            return "/media/model/post/{$this->getKey()}";
        }

        return $value;
    }

    public function author()
    {
        return $this->belongsTo(Author::class);
    }

    public function tags()
    {
        return $this->belongsToMany(Tag::class);
    }

    public function comments()
    {
        return $this->hasMany(PostComment::class);
    }
}
