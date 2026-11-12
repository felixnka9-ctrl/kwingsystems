<?php
namespace App\Http\Requests;
use Illuminate\Foundation\Http\FormRequest;
class ContactRequest extends FormRequest
{
    public function authorize(): bool { return true; }
    public function rules(): array { return ['name'=>'required|string|max:120','email'=>'required|email|max:190','phone'=>'nullable|string|max:40','project_type'=>'required|string|max:120','location'=>'nullable|string|max:190','budget'=>'nullable|string|max:120','brief'=>'required|string|max:10000','country'=>'nullable|string|max:120','land_status'=>'nullable|string|max:120','project_stage'=>'nullable|string|max:120','preferred_contact'=>'nullable|string|max:120','best_time'=>'nullable|string|max:120']; }
}
