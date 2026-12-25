<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Team extends Model
{
    use HasFactory, HasUuids;

    public $incrementing = false;

    public $timestamps = false;

    protected $keyType = 'string';

    protected $fillable = [
        'name', 'role', 'image', 'image_data', 'image_mime',
        'sort_order', 'created_at',
    ];

    protected $hidden = ['image_data'];

    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
            'created_at' => 'datetime',
        ];
    }

    public function getImageAttribute(?string $value): ?string
    {
        if (filled($value)) {
            return $value;
        }

        if (! empty($this->attributes['image_data']) && $this->exists) {
            return "/media/model/team/{$this->getKey()}";
        }

        return $value;
    }
}
