<?php
namespace App\Http\Controllers;
use App\Models\Project; use App\Support\DbSafe; use Illuminate\Http\Request; use Inertia\Inertia;
class ProjectController extends Controller
{
    public function index(Request $request) { $category=$request->string('category')->toString(); return Inertia::render('Projects/Index',['projects'=>DbSafe::call(fn()=>Project::when($category,fn($q)=>$q->where('category',$category))->orderBy('sort_order')->get(),collect()),'category'=>$category]); }
    public function show(Project $project) { return Inertia::render('Projects/Show',['project'=>$project]); }
}
