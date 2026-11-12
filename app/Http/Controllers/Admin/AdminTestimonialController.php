<?php
namespace App\Http\Controllers\Admin;
use App\Models\Testimonial;
class AdminTestimonialController extends AdminResourceController { protected string $model=Testimonial::class; protected string $title='Testimonial'; protected string $resource='testimonials'; protected array $rules=['name'=>'required|string|max:190','role'=>'nullable|string|max:190','content'=>'required|string','featured'=>'boolean']; }
