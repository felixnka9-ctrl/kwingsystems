<?php

namespace App\Http\Controllers;

use App\Models\Team;
use App\Support\DbSafe;
use Inertia\Inertia;

class TeamController extends Controller
{
    public function index()
    {
        $result = DbSafe::attempt(fn () => Team::orderBy('sort_order')->get(), collect());

        return Inertia::render('Team', ['team' => $result['value'], 'teamAvailable' => $result['available']]);
    }
}
