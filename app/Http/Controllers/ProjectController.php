<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Support\DbSafe;
use Inertia\Inertia;

class ProjectController extends Controller
{
    public function index()
    {
        $result = DbSafe::attempt(fn () => Project::query()->orderBy('sort_order')->get(), collect());

        return Inertia::render('Projects/Index', ['projects' => $result['value'], 'projectsAvailable' => $result['available']]);
    }

    public function show(string $project)
    {
        $result = DbSafe::attempt(fn () => Project::query()->whereKey($project)->first(), null);
        if ($result['available']) {
            abort_unless($result['value'], 404);
        }

        return Inertia::render('Projects/Show', ['project' => $result['value'], 'dataAvailable' => $result['available']]);
    }
}
