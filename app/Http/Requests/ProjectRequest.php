<?php
namespace App\Http\Requests;
use Illuminate\Foundation\Http\FormRequest;
class ProjectRequest extends FormRequest
{
    public function authorize(): bool { return $this->user()?->canManageContent() ?? false; }
    public function rules(): array { return ['title'=>'required|string|max:190','category'=>'required|string|max:120','location'=>'required|string|max:190','image'=>'required|string|max:500','gallery_images'=>'array','gallery_images.*'=>'string|max:500','show_on_homepage'=>'boolean','sort_order'=>'integer','description'=>'nullable|string','detailed_description'=>'nullable|string','client'=>'nullable|string|max:190','year'=>'nullable|integer|min:1900|max:2200','completion_date'=>'nullable|date','size'=>'nullable|integer|min:0','size_unit'=>'nullable|string|max:30','status'=>'nullable|string|max:80','team'=>'array']; }
}
