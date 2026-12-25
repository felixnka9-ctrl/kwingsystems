<?php
namespace App\Models;
use App\Enums\JobPostStatus;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
class JobPost extends Model
{
    use HasFactory, HasUuids;
    public $incrementing = false; protected $keyType = 'string';
    protected $fillable = ['public_id','title','department','location','employment_type','salary_range','level','education_requirements','experience_years','summary','description','requirements','responsibilities','questions','status','published_at','expires_at','closed_at'];
    protected function casts(): array { return ['education_requirements'=>'array','requirements'=>'array','responsibilities'=>'array','questions'=>'array','status'=>JobPostStatus::class,'published_at'=>'datetime','expires_at'=>'datetime','closed_at'=>'datetime']; }
    public function applications() { return $this->hasMany(JobApplication::class); }
}
