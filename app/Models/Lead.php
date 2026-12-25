<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Lead extends Model
{
    use HasUuids;

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'name', 'email', 'email_normalized', 'phone', 'phone_normalized', 'status', 'source',
    ];

    public function enquiries(): HasMany
    {
        return $this->hasMany(Enquiry::class);
    }

    public function responses(): HasMany
    {
        return $this->hasMany(LeadResponse::class)->orderBy('created_at');
    }
}
