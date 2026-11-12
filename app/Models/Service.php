<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
class Service extends Model
{
    use HasFactory, HasUuids;
    public $incrementing = false; public $timestamps = false; protected $keyType = 'string';
    protected $fillable = ['title','description','image','items','sort_order','created_at'];
    protected function casts(): array { return ['items'=>'array','sort_order'=>'integer','created_at'=>'datetime']; }
}
