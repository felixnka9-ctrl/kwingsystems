<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
class Team extends Model
{
    use HasFactory, HasUuids;
    public $incrementing = false; public $timestamps = false; protected $keyType = 'string';
    protected $fillable = ['name','role','image','sort_order','created_at'];
    protected function casts(): array { return ['sort_order'=>'integer','created_at'=>'datetime']; }
}
