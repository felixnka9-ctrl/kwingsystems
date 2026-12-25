<?php

namespace App\Models;

use Database\Factories\PostCommentFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PostComment extends Model
{
    /** @use HasFactory<PostCommentFactory> */
    use HasFactory;

    public $timestamps = false;

    protected $fillable = ['post_id', 'name', 'email', 'content'];

    protected $hidden = ['email'];

    public function post()
    {
        return $this->belongsTo(Post::class);
    }
}
