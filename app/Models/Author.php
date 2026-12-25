<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Author extends Model
{
    use HasFactory;

    public $timestamps = false;

    protected $fillable = ['name', 'avatar', 'avatar_data', 'avatar_mime', 'bio'];

    protected $hidden = ['avatar_data'];

    public function getAvatarAttribute(?string $value): ?string
    {
        if (filled($value)) {
            return $value;
        }

        if (! empty($this->attributes['avatar_data']) && $this->exists) {
            return "/media/model/author/{$this->getKey()}";
        }

        return $value;
    }

    public function posts()
    {
        return $this->hasMany(Post::class);
    }
}
