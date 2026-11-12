<?php
namespace App\Http\Controllers;
use App\Models\Partner; use App\Models\Project; use App\Models\Service; use App\Models\Testimonial; use App\Support\DbSafe; use Inertia\Inertia;
class HomeController extends Controller
{
    public function index() { return Inertia::render('Home', ['projects'=>DbSafe::call(fn()=>Project::where('show_on_homepage',true)->orderBy('sort_order')->get(),collect()),'services'=>DbSafe::call(fn()=>Service::orderBy('sort_order')->get(),collect()),'testimonials'=>DbSafe::call(fn()=>Testimonial::where('featured',true)->latest()->get(),collect()),'partners'=>DbSafe::call(fn()=>Partner::orderBy('sort_order')->get(),collect())]); }
}
