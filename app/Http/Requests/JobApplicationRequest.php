<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class JobApplicationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return ['name' => 'required|string|max:190', 'email' => 'required|email|max:190', 'phone' => 'required|string|max:40', 'date_of_birth' => 'nullable|string|max:30', 'nationality' => 'nullable|string|max:120', 'address' => 'nullable|string|max:255', 'bio' => 'nullable|string', 'education_background' => 'nullable|string', 'work_experience' => 'nullable|string', 'years_experience' => 'nullable|string|max:80', 'cover_letter' => 'required|string', 'answers' => 'array', 'resume' => 'required|file|mimes:pdf,doc,docx|max:10240', 'attachments' => 'nullable|array|max:5', 'attachments.*' => 'file|mimes:pdf,doc,docx,jpg,jpeg,png|max:10240', 'consent' => 'accepted'];
    }
}
