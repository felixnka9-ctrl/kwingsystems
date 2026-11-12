<?php
namespace App\Models;
use App\Enums\PostStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
class Post extends Model
{
    use HasFactory;
    protected $fillable = ['title','slug','excerpt','status','content','cover_image','accent_color','reading_time','published_at','author_id'];
    protected function casts(): array { return ['content'=>'array','status'=>PostStatus::class,'published_at'=>'datetime','reading_time'=>'integer']; }
    public function author() { return $this->belongsTo(Author::class); }
    public function tags() { return $this->belongsToMany(Tag::class); }
}
