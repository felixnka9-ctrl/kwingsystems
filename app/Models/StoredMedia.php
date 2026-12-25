<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class StoredMedia extends Model
{
    use HasUuids;

    protected $table = 'stored_media';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = [
        'folder',
        'original_name',
        'mime_type',
        'size',
        'data',
        'backup_url',
    ];

    protected $hidden = [
        'data',
    ];

    protected function casts(): array
    {
        return [
            'size' => 'integer',
        ];
    }
}
