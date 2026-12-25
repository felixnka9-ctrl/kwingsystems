<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Partner extends Model
{
    use HasFactory, HasUuids;

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = ['name', 'logo_url', 'logo_data', 'logo_mime', 'sort_order'];

    protected $hidden = ['logo_data'];

    protected function casts(): array
    {
        return ['sort_order' => 'integer'];
    }

    public function getLogoUrlAttribute(?string $value): ?string
    {
        if (filled($value)) {
            return $value;
        }

        if (! empty($this->attributes['logo_data']) && $this->exists) {
            return "/media/model/partner/{$this->getKey()}";
        }

        return $value;
    }
}
