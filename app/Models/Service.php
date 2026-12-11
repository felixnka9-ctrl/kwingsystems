<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
    use HasFactory, HasUuids;

    public $incrementing = false;

    public $timestamps = false;

    protected $keyType = 'string';

    protected $fillable = [
        'title', 'description', 'image', 'image_data', 'image_mime',
        'items', 'sort_order', 'created_at',
    ];

    protected $hidden = ['image_data'];

    protected function casts(): array
    {
        return [
            'items' => 'array',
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
            return "/media/model/service/{$this->getKey()}";
        }

        return $value;
    }
}
