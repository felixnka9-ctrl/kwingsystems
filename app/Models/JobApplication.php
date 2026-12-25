<?php
namespace App\Models;
use App\Enums\ApplicationStatus;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
class JobApplication extends Model
{
    use HasFactory, HasUuids;
    public $incrementing = false; protected $keyType = 'string';
    protected $fillable = ['job_post_id','name','email','phone','date_of_birth','nationality','address','bio','education_background','work_experience','years_experience','cover_letter','consented_at','answers','resume_url','resume_name','attachments','status'];
    protected function casts(): array { return ['answers'=>'array','attachments'=>'array','status'=>ApplicationStatus::class,'consented_at'=>'datetime']; }
    public function jobPost() { return $this->belongsTo(JobPost::class); }
}
