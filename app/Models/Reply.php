<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
class Reply extends Model
{
    use HasFactory, HasUuids;
    public $incrementing = false; public $timestamps = false; protected $keyType = 'string';
    protected $fillable = ['message','sent_to','sent_from','attachment_url','attachment_name','enquiry_id','created_at'];
    protected function casts(): array { return ['created_at'=>'datetime']; }
    public function enquiry() { return $this->belongsTo(Enquiry::class); }
    public function leadResponse() { return $this->hasOne(LeadResponse::class); }
}
