<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
class DiasporaUpdate extends Model
{
    use HasFactory, HasUuids;
    public $incrementing = false; protected $keyType = 'string';
    protected $fillable = ['diaspora_project_id','week_title','update_date','stage_name','progress_percent','summary','spent_this_update','media_gallery','financial_docs'];
    protected function casts(): array { return ['update_date'=>'date','progress_percent'=>'integer','spent_this_update'=>'decimal:2','media_gallery'=>'array','financial_docs'=>'array']; }
    public function diasporaProject() { return $this->belongsTo(DiasporaProject::class); }
    public function comments() { return $this->hasMany(DiasporaComment::class); }
}
