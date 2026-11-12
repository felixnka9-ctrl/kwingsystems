<?php
namespace App\Http\Controllers;
use App\Models\DiasporaProject; use App\Models\DiasporaComment; use App\Support\DbSafe; use Illuminate\Http\Request; use Inertia\Inertia;
class DiasporaPortalController extends Controller
{
    public function index() { return Inertia::render('Diaspora/Index'); }
    public function show(string $accessCode) { $project=DbSafe::call(fn()=>DiasporaProject::with(['weeklyUpdates.comments'])->where('access_code',$accessCode)->first(),null); abort_unless($project,404); return Inertia::render('Diaspora/Portal',['project'=>$project]); }
    public function comment(Request $request, string $accessCode) { $request->validate(['update_id'=>'required|uuid','author_name'=>'required|string|max:190','content'=>'required|string|max:4000']); $project=DiasporaProject::where('access_code',$accessCode)->firstOrFail(); abort_unless($project->weeklyUpdates()->whereKey($request->update_id)->exists(),404); DiasporaComment::create(['diaspora_update_id'=>$request->update_id,'author_name'=>$request->author_name,'author_role'=>'CLIENT','content'=>$request->content]); return back()->with('success','Comment added.'); }
}
