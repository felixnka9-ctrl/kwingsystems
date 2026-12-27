<?php

namespace App\Services;

use App\Models\Service;
use Illuminate\Support\Collection;

final class PublicServicesCatalog
{
    private const REMOVED_TITLES = [
        'master planning and development advisory',
    ];

    /**
     * The public services that are part of the website by default.
     *
     * Custom admin-created services are appended after these entries.
     */
    public static function defaults(): array
    {
        return [
            [
                'id' => 'default-architectural-design-approvals',
                'title' => 'Architectural Design',
                'description' => 'From concept sketches to construction-ready drawings, we design spaces that balance beauty, function and buildability. We begin by understanding how you live, work or welcome guests, then guide the design and approval process.',
                'image' => '/assets/images/service-architecture.jpg',
                'items' => [
                    'Concept and schematic design',
                    'Design development and working drawings',
                    'Specifications and bills of quantities',
                    'County, NCA and NEMA approvals coordination',
                    'Structural, electrical and mechanical engineering coordination',
                ],
                'sort_order' => 1,
            ],
            [
                'id' => 'default-visualization',
                'title' => 'Visualization',
                'description' => 'See your project before construction begins. Our realistic visuals help you explore design options, make confident decisions and present developments to buyers and investors.',
                'image' => '/assets/images/service-3d.jpg',
                'items' => [
                    'Photorealistic exterior and interior renders',
                    'Walkthrough animations and virtual tours',
                    'AI-enhanced renders for faster design exploration',
                    'Marketing visuals for property launches and investor presentations',
                ],
                'sort_order' => 2,
            ],
            [
                'id' => 'default-interior-design',
                'title' => 'Interior Design and Remodelling',
                'description' => 'Functional, beautiful interiors, thoughtfully considered from the layout to the last light fitting. We bring materials, furniture and lighting together to reflect your lifestyle or brand.',
                'image' => '/assets/images/service-interior.jpg',
                'items' => [
                    'Space planning and schematic drawings',
                    'Furniture, finishes and lighting design',
                    'Custom joinery and cabinetry',
                    'Residential, commercial and hospitality interiors',
                    'Procurement and installation coordination',
                ],
                'sort_order' => 3,
            ],
            [
                'id' => 'default-construction-build',
                'title' => 'Construction',
                'description' => 'One coordinated team, from design to completed space. Our design-build approach provides a single point of accountability, with close attention to workmanship and the agreed design.',
                'image' => '/assets/images/service-designbuild.jpg',
                'items' => [
                    'Turnkey design-and-build delivery',
                    'New builds, renovations and extensions',
                    'Residential, commercial and hospitality construction',
                    'Defects follow-up after handover',
                ],
                'sort_order' => 4,
            ],
            [
                'id' => 'default-project-management-site-supervision',
                'title' => 'Project Management',
                'description' => 'Active oversight from foundation to finish. We coordinate delivery, monitor costs and progress, and check construction against the agreed drawings and specifications.',
                'image' => '/assets/images/service-pm.jpg',
                'items' => [
                    'Budgeting, scheduling and procurement',
                    'Contractor and consultant coordination',
                    'Full-time or periodic site supervision',
                    'Site reports, quality checks and snagging before handover',
                    'Independent supervision for clients with their own contractor',
                ],
                'sort_order' => 5,
            ],
            [
                'id' => 'default-cost-estimates',
                'title' => 'Cost Estimates',
                'description' => 'We prepare practical construction cost estimates to help you plan your budget, compare options and make informed decisions before work begins.',
                'image' => '/assets/images/service-masterplan.jpg',
                'items' => [
                    'Early-stage budget estimates',
                    'Bills of quantities and material takeoffs',
                    'Cost comparisons for design and material options',
                    'Tender cost review and budget guidance',
                ],
                'sort_order' => 6,
            ],
        ];
    }

    public static function combine(Collection $customServices): array
    {
        $defaults = self::defaults();
        $defaultTitles = collect($defaults)
            ->pluck('title')
            ->map(fn (string $title) => mb_strtolower(trim($title)))
            ->all();

        $custom = $customServices
            ->reject(function (Service $service) use ($defaultTitles): bool {
                $title = mb_strtolower(trim($service->title));

                return self::isRemovedTitle($title) || in_array($title, $defaultTitles, true);
            })
            ->values()
            ->map(function (Service $service, int $index): array {
                return [
                    'id' => $service->id,
                    'title' => $service->title,
                    'description' => $service->description,
                    'image' => $service->image,
                    'items' => $service->items ?? [],
                    'sort_order' => count(self::defaults()) + $index + 1,
                ];
            })
            ->all();

        return array_merge($defaults, $custom);
    }

    public static function isRemovedTitle(string $title): bool
    {
        return in_array(mb_strtolower(trim($title)), self::REMOVED_TITLES, true);
    }

    public static function findDefault(string $id): ?array
    {
        return collect(self::defaults())->firstWhere('id', $id);
    }
}
