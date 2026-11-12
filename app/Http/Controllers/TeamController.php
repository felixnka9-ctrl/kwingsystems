<?php
namespace App\Http\Controllers;
use App\Models\Team; use App\Support\DbSafe; use Inertia\Inertia;
class TeamController extends Controller { public function index() { return Inertia::render('Team',['team'=>DbSafe::call(fn()=>Team::orderBy('sort_order')->get(),collect())]); } }
