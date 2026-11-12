<?php
namespace App\Http\Controllers;
use App\Models\Service; use App\Support\DbSafe; use Inertia\Inertia;
class ServiceController extends Controller
{
    public function index() { return Inertia::render('Services/Index', ['services'=>DbSafe::call(fn()=>Service::orderBy('sort_order')->get(),collect())]); }
    public function show(Service $service) { return Inertia::render('Services/Show', ['service'=>$service]); }
}
