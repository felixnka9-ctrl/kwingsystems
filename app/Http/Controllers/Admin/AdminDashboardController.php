<?php
namespace App\Http\Controllers\Admin;
use App\Http\Controllers\Controller; use App\Models\Enquiry; use App\Models\JobApplication; use App\Models\Project; use App\Models\Post; use App\Models\PageVisit; use App\Support\DbSafe; use Inertia\Inertia;
class AdminDashboardController extends Controller { public function index() { return Inertia::render('Admin/Dashboard',['stats'=>['projects'=>DbSafe::call(fn()=>Project::count(),0),'posts'=>DbSafe::call(fn()=>Post::count(),0),'unread_messages'=>DbSafe::call(fn()=>Enquiry::where('read',false)->count(),0),'applications'=>DbSafe::call(fn()=>JobApplication::count(),0),'visits'=>DbSafe::call(fn()=>PageVisit::whereDate('created_at',today())->count(),0)]]); } }
