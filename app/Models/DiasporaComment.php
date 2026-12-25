<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
class DiasporaComment extends Model
{
    use HasUuids;
    public $incrementing = false; public $timestamps = false; protected $keyType = 'string';
    protected $fillable = ['diaspora_update_id','author_name','author_role','content','created_at'];
    protected function casts(): array { return ['created_at'=>'datetime']; }
    public function diasporaUpdate() { return $this->belongsTo(DiasporaUpdate::class); }
}
