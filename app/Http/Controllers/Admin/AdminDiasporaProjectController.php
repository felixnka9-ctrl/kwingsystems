<?php
namespace App\Http\Controllers\Admin;
use App\Http\Controllers\Controller; use App\Models\DiasporaProject; use App\Services\DiasporaProjectService; use Illuminate\Http\Request; use Inertia\Inertia;
class AdminDiasporaProjectController extends Controller
{
    public function index() { return Inertia::render('Admin/Diaspora/Index',['projects'=>DiasporaProject::withCount('weeklyUpdates')->latest()->paginate(20)]); }
    public function create() { return Inertia::render('Admin/Diaspora/Form'); }
    public function store(Request $request, DiasporaProjectService $service) { $data=$request->validate(['access_code'=>'nullable|digits:5|unique:diaspora_projects,access_code','client_name'=>'required|string|max:190','client_email'=>'required|email','title'=>'required|string|max:190','location'=>'required|string|max:190','category'=>'required|string|max:120','total_cost'=>'numeric','spent_amount'=>'numeric','currency'=>'required|string|max:3','agreed_completion'=>'nullable|date','status'=>'required|string|max:80','plan_details'=>'nullable|string','design_files'=>'array','team_members'=>'array']); $service->create($data); return redirect()->route('admin.diaspora-projects.index')->with('success','Diaspora project created.'); }
    public function show(DiasporaProject $diasporaProject) { return Inertia::render('Admin/Diaspora/Show',['project'=>$diasporaProject->load(['weeklyUpdates.comments'])]); }
    public function update(Request $request, DiasporaProject $diasporaProject) { $diasporaProject->update($request->validate(['client_name'=>'required|string|max:190','client_email'=>'required|email','title'=>'required|string|max:190','location'=>'required|string|max:190','category'=>'required|string|max:120','total_cost'=>'numeric','spent_amount'=>'numeric','currency'=>'required|string|max:3','agreed_completion'=>'nullable|date','status'=>'required|string|max:80','plan_details'=>'nullable|string','design_files'=>'array','team_members'=>'array'])); return back()->with('success','Diaspora project updated.'); }
    public function destroy(DiasporaProject $diasporaProject) { $diasporaProject->delete(); return back()->with('success','Diaspora project deleted.'); }
}
