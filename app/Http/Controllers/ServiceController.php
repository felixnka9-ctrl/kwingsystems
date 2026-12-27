<?php

namespace App\Http\Controllers;

use App\Models\Service;
use App\Services\PublicServicesCatalog;
use App\Support\DbSafe;
use Inertia\Inertia;

class ServiceController extends Controller
{
    public function index()
    {
        $services = DbSafe::call(fn () => PublicServicesCatalog::combine(Service::query()->orderBy('sort_order')->orderByDesc('created_at')->get()), PublicServicesCatalog::defaults());

        return Inertia::render('Services/Index', ['services' => $services, 'servicesAvailable' => true]);
    }

    public function show(string $service)
    {
        $default = PublicServicesCatalog::findDefault($service);
        if ($default !== null) {
            return Inertia::render('Services/Show', ['service' => $default, 'dataAvailable' => true]);
        }

        $result = DbSafe::attempt(fn () => Service::query()->whereKey($service)->first(), null);
        if ($result['available']) {
            abort_unless(
                $result['value'] && ! PublicServicesCatalog::isRemovedTitle($result['value']->title),
                404,
            );
        }

        return Inertia::render('Services/Show', ['service' => $result['value'], 'dataAvailable' => $result['available']]);
    }
}
