<?php

namespace App\Http\Controllers;

use App\Models\Partner;
use App\Models\Project;
use App\Models\Service;
use App\Models\Setting;
use App\Models\Testimonial;
use App\Services\PublicServicesCatalog;
use App\Support\DbSafe;
use Inertia\Inertia;

class HomeController extends Controller
{
    public function index()
    {
        $projects = DbSafe::attempt(fn () => Project::query()->where('show_on_homepage', true)->orderBy('sort_order')->take(3)->get(), collect());
        $testimonials = DbSafe::attempt(fn () => Testimonial::query()->where('featured', true)->latest()->get(), collect());
        $partners = DbSafe::attempt(fn () => Partner::query()->orderBy('sort_order')->orderByDesc('created_at')->get(), collect());

        return Inertia::render('Home', [
            'projects' => $projects['value'], 'projectsAvailable' => $projects['available'],
            'services' => DbSafe::call(
                fn () => PublicServicesCatalog::combine(Service::query()->orderBy('sort_order')->orderByDesc('created_at')->get()),
                PublicServicesCatalog::defaults(),
            ),
            'testimonials' => $testimonials['value'], 'testimonialsAvailable' => $testimonials['available'],
            'partners' => $partners['value'], 'partnersAvailable' => $partners['available'],
            'careersEnabled' => DbSafe::call(
                fn () => Setting::query()
                    ->where('key', 'enableCareersPortal')
                    ->value('value') === 'true',
                false,
            ),
        ]);
    }
}
