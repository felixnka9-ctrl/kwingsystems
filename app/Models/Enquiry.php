<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
class Enquiry extends Model
{
    use HasFactory, HasUuids;
    public $incrementing = false; public $timestamps = false; protected $keyType = 'string';
    protected $fillable = ['name','email','phone','project_type','location','budget','brief','country','land_status','project_stage','preferred_contact','best_time','read','replied','custom_email','created_at'];
    protected function casts(): array { return ['read'=>'boolean','replied'=>'boolean','created_at'=>'datetime']; }
    public function replies() { return $this->hasMany(Reply::class); }
    public function lead() { return $this->belongsTo(Lead::class); }
}
