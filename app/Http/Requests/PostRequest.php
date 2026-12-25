<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class PostRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->canManageContent() ?? false;
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:190'],
            'slug' => ['nullable', 'string', 'max:190'],
            'excerpt' => ['nullable', 'string', 'max:5000'],
            'status' => ['required', 'in:DRAFT,PUBLISHED'],
            'content' => ['required', 'array'],
            'cover_image' => ['nullable', 'string', 'max:1000'],
            'accent_color' => ['nullable', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'author_name' => ['nullable', 'string', 'max:190'],
            'author_avatar' => ['nullable', 'string', 'max:1000'],
            'author_bio' => ['nullable', 'string', 'max:2000'],
            'tags' => ['nullable', 'array'],
            'tags.*' => ['string', 'max:80'],
        ];
    }
}
