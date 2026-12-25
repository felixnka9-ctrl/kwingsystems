<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
class PageVisit extends Model
{
    use HasUuids;
    public $incrementing = false; public $timestamps = false; protected $keyType = 'string';
    protected $fillable = ['path','created_at'];
    protected function casts(): array { return ['created_at'=>'datetime']; }
}
