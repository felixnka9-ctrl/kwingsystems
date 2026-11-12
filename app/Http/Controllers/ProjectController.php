<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Support\DbSafe;
use Inertia\Inertia;

class ProjectController extends Controller
{
    public function index()
    {
        return Inertia::render('Projects/Index', [
            'projects' => DbSafe::call(
                fn () => Project::query()
                    ->orderBy('sort_order')
                    ->get(),
                collect(),
            ),
        ]);
    }

    public function show(Project $project)
    {
        return Inertia::render('Projects/Show', [
            'project' => $project,
        ]);
    }
}
