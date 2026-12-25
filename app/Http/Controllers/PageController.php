<?php

namespace App\Http\Controllers;

use App\Models\Team;
use App\Support\DbSafe;
use Inertia\Inertia;

class PageController extends Controller
{
    public function about()
    {
        $team = DbSafe::attempt(fn () => Team::query()->orderBy('sort_order')->get(), collect());

        return Inertia::render('About', [
            'team' => $team['value'], 'teamAvailable' => $team['available'],
        ]);
    }

    public function process()
    {
        return Inertia::render('Process');
    }

    public function designBuild()
    {
        return Inertia::render('DesignBuild');
    }

    public function team()
    {
        return Inertia::render('Team', [
            'team' => DbSafe::call(
                fn () => Team::query()
                    ->orderBy('sort_order')
                    ->get(),
                collect(),
            ),
        ]);
    }

    public function siteContent(string $page)
    {
        return Inertia::render('ContentPage', ['page' => $page]);
    }
}
