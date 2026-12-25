<?php

namespace Tests\Feature;

use App\Models\Service;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PublicServicesTest extends TestCase
{
    use RefreshDatabase;

    public function test_fixed_services_and_custom_services_are_displayed_on_public_pages(): void
    {
        $customService = Service::create([
            'title' => 'Landscape Design',
            'description' => 'Outdoor spaces designed for your site.',
            'image' => '/assets/images/service-masterplan.jpg',
            'items' => ['Planting plans'],
        ]);

        Service::create([
            'title' => ' architectural design ',
            'description' => 'A duplicate of a fixed service.',
            'image' => '/assets/images/service-architecture.jpg',
            'items' => [],
        ]);

        $titles = [
            'Architectural Design',
            'Visualization',
            'Interior Design and Remodelling',
            'Master Planning and Development Advisory',
            'Construction',
            'Project Management',
            'Cost Estimates',
            'Landscape Design',
        ];

        foreach (['/', '/services'] as $url) {
            $this->get($url)->assertInertia(fn (Assert $page) => $page
                ->has('services', count($titles))
                ->where('services', fn ($services) => collect($services)->pluck('title')->all() === $titles)
                ->where('services.7.id', $customService->id));
        }
    }

    public function test_fixed_service_details_are_available_without_a_database_record(): void
    {
        $this->get('/services/default-cost-estimates')->assertInertia(fn (Assert $page) => $page
            ->component('Services/Show')
            ->where('service.title', 'Cost Estimates')
            ->where('dataAvailable', true));
    }
}
