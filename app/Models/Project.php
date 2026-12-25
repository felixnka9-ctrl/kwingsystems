<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Project extends Model
{
    use HasFactory, HasUuids;

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'title', 'category', 'location', 'image', 'image_data', 'image_mime',
        'gallery_images', 'show_on_homepage', 'sort_order', 'description',
        'detailed_description', 'client', 'year', 'completion_date',
        'size', 'size_unit', 'status', 'team',
    ];

    protected $hidden = ['image_data'];

    protected function casts(): array
    {
        return [
            'gallery_images' => 'array',
            'show_on_homepage' => 'boolean',
            'team' => 'array',
            'completion_date' => 'date',
            'year' => 'integer',
            'size' => 'integer',
            'sort_order' => 'integer',
        ];
    }

    public function getImageAttribute(?string $value): ?string
    {
        if (filled($value)) {
            return $value;
        }

        if (! empty($this->attributes['image_data']) && $this->exists) {
            return "/media/model/project/{$this->getKey()}";
        }

        return $value;
    }
}
