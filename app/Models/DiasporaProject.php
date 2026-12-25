<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
class DiasporaProject extends Model
{
    use HasFactory, HasUuids;
    public $incrementing = false; protected $keyType = 'string';
    protected $fillable = ['access_code','client_name','client_email','title','location','category','total_cost','spent_amount','currency','agreed_completion','status','plan_details','design_files','team_members'];
    protected function casts(): array { return ['total_cost'=>'decimal:2','spent_amount'=>'decimal:2','agreed_completion'=>'date','design_files'=>'array','team_members'=>'array']; }
    public function weeklyUpdates() { return $this->hasMany(DiasporaUpdate::class); }
}
