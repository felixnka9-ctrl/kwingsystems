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
        return Inertia::render('Services/Index', [
            'services' => DbSafe::call(
                fn () => PublicServicesCatalog::combine(
                    Service::query()
                        ->orderBy('sort_order')
                        ->orderByDesc('created_at')
                        ->get(),
                ),
                PublicServicesCatalog::defaults(),
            ),
        ]);
    }

    public function show(Service $service)
    {
        return Inertia::render('Services/Show', ['service' => $service]);
    }
}
