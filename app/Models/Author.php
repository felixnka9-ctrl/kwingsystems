<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
class Author extends Model
{
    use HasFactory;
    public $timestamps = false;
    protected $fillable = ['name','avatar','bio'];
    public function posts() { return $this->hasMany(Post::class); }
}
