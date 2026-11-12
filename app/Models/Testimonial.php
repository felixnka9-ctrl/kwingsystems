<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
class Testimonial extends Model
{
    use HasFactory, HasUuids;
    public $incrementing = false; protected $keyType = 'string';
    protected $fillable = ['name','role','content','featured'];
    protected function casts(): array { return ['featured'=>'boolean']; }
}
