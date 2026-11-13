<?php

namespace App\Http\Controllers;

use App\Models\Partner;
use App\Models\Project;
use App\Models\Setting;
use App\Models\Testimonial;
use App\Support\DbSafe;
use Inertia\Inertia;

class HomeController extends Controller
{
    public function index()
    {
        return Inertia::render('Home', [
            'projects' => DbSafe::call(
                fn () => Project::query()
                    ->where('show_on_homepage', true)
                    ->orderBy('sort_order')
                    ->take(3)
                    ->get(),
                collect(),
            ),
            'services' => $this->homepageServices(),
            'testimonials' => DbSafe::call(
                fn () => Testimonial::query()
                    ->where('featured', true)
                    ->latest()
                    ->get(),
                collect(),
            ),
            'partners' => DbSafe::call(
                fn () => Partner::query()
                    ->orderBy('sort_order')
                    ->orderByDesc('created_at')
                    ->get(),
                collect(),
            ),
            'careersEnabled' => DbSafe::call(
                fn () => Setting::query()
                    ->where('key', 'enableCareersPortal')
                    ->value('value') === 'true',
                false,
            ),
        ]);
    }

    private function homepageServices(): array
    {
        return [
            [
                'id' => 'default-architectural-design-approvals',
                'title' => 'Architectural Design and Approvals',
                'description' => 'From concept sketches to construction-ready drawings, we design spaces that balance beauty, function and buildability. We begin by understanding how you live, work or welcome guests, then guide the design and approval process.',
                'image' => '/assets/images/service-architecture.jpg',
                'items' => ['Concept and schematic design', 'Design development and working drawings', 'Specifications and bills of quantities', 'County, NCA and NEMA approvals coordination', 'Structural, electrical and mechanical engineering coordination'],
                'sort_order' => 1,
            ],
            [
                'id' => 'default-visualization',
                'title' => 'Visualization',
                'description' => 'See your project before construction begins. Our realistic visuals help you explore design options, make confident decisions and present developments to buyers and investors.',
                'image' => '/assets/images/service-3d.jpg',
                'items' => ['Photorealistic exterior and interior renders', 'Walkthrough animations and virtual tours', 'AI-enhanced renders for faster design exploration', 'Marketing visuals for property launches and investor presentations'],
                'sort_order' => 2,
            ],
            [
                'id' => 'default-interior-design',
                'title' => 'Interior Design',
                'description' => 'Functional, beautiful interiors, thoughtfully considered from the layout to the last light fitting. We bring materials, furniture and lighting together to reflect your lifestyle or brand.',
                'image' => '/assets/images/service-interior.jpg',
                'items' => ['Space planning and schematic drawings', 'Furniture, finishes and lighting design', 'Custom joinery and cabinetry', 'Residential, commercial and hospitality interiors', 'Procurement and installation coordination'],
                'sort_order' => 3,
            ],
            [
                'id' => 'default-master-planning-development-advisory',
                'title' => 'Master Planning and Development Advisory',
                'description' => 'We help landowners and investors turn development ideas into practical plans, balancing land potential, infrastructure and investment goals while respecting the coastal landscape and surrounding communities.',
                'image' => '/assets/images/service-masterplan.jpg',
                'items' => ['Site analysis and feasibility studies', 'Land-use planning and development phasing', 'Infrastructure planning and environmental assessment coordination', 'Concept costing and highest-and-best-use studies'],
                'sort_order' => 4,
            ],
            [
                'id' => 'default-construction-build',
                'title' => 'Construction (Build)',
                'description' => 'One coordinated team, from design to completed space. Our design-build approach provides a single point of accountability, with close attention to workmanship and the agreed design.',
                'image' => '/assets/images/service-designbuild.jpg',
                'items' => ['Turnkey design-and-build delivery', 'New builds, renovations and extensions', 'Residential, commercial and hospitality construction', 'Defects follow-up after handover'],
                'sort_order' => 5,
            ],
            [
                'id' => 'default-project-management-site-supervision',
                'title' => 'Project Management and Site Supervision',
                'description' => 'Active oversight from foundation to finish. We coordinate delivery, monitor costs and progress, and check construction against the agreed drawings and specifications.',
                'image' => '/assets/images/service-pm.jpg',
                'items' => ['Budgeting, scheduling and procurement', 'Contractor and consultant coordination', 'Full-time or periodic site supervision', 'Site reports, quality checks and snagging before handover', 'Independent supervision for clients with their own contractor'],
                'sort_order' => 6,
            ],
        ];
    }
}
