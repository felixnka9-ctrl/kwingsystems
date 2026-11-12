<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
class Partner extends Model
{
    use HasFactory, HasUuids;
    public $incrementing = false; protected $keyType = 'string';
    protected $fillable = ['name','logo_url','sort_order'];
    protected function casts(): array { return ['sort_order'=>'integer']; }
}
