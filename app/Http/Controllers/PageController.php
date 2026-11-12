<?php
namespace App\Http\Controllers;
use App\Models\Team; use App\Models\Service; use Inertia\Inertia;
class PageController extends Controller
{
    public function about() { return Inertia::render('About'); }
    public function process() { return Inertia::render('Process'); }
    public function designBuild() { return Inertia::render('DesignBuild'); }
    public function team() { return Inertia::render('Team', ['team'=>\App\Support\DbSafe::call(fn()=>Team::orderBy('sort_order')->get(),collect())]); }
    public function siteContent(string $page) { return Inertia::render('ContentPage', ['page'=>$page]); }
}
