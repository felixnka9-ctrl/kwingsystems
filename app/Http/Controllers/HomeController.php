<?php

namespace App\Http\Controllers;

use App\Models\Partner;
use App\Models\Project;
use App\Models\Service;
use App\Models\Setting;
use App\Models\Testimonial;
use App\Services\PublicServicesCatalog;
use App\Support\DbSafe;
use Illuminate\Http\JsonResponse;
use Inertia\Inertia;

class HomeController extends Controller
{
    public function index()
    {
        $testimonials = DbSafe::attempt(fn () => Testimonial::query()->where('featured', true)->latest()->get(), collect());
        $partners = DbSafe::attempt(fn () => Partner::query()->orderBy('sort_order')->orderByDesc('created_at')->get(), collect());

        return Inertia::render('Home', [
            'featuredProjectsUrl' => route('home.featured-projects', [], false),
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

    public function featuredProjects(): JsonResponse
    {
        $projects = Project::query()
            ->where('show_on_homepage', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get(['id', 'title', 'location', 'image', 'image_data'])
            ->map(fn (Project $project): array => [
                'id' => $project->id,
                'title' => $project->title,
                'location' => $project->location,
                'image' => $project->image ?: route('media.model', ['type' => 'project', 'id' => $project->id], false),
                'href' => route('projects.show', $project, false),
            ]);

        return response()->json($projects)->header('Cache-Control', 'no-store');
    }
}
