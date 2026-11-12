<?php
namespace App\Http\Controllers\Admin;
use App\Http\Controllers\Controller; use App\Models\DiasporaProject; use App\Models\DiasporaUpdate; use App\Services\DiasporaProjectService; use Illuminate\Http\Request;
class AdminDiasporaUpdateController extends Controller
{
    public function store(Request $request, DiasporaProject $diasporaProject, DiasporaProjectService $service) { $data=$request->validate(['week_title'=>'required|string|max:190','update_date'=>'required|date','stage_name'=>'nullable|string|max:120','progress_percent'=>'required|integer|min:0|max:100','summary'=>'required|string','spent_this_update'=>'nullable|numeric','media_gallery'=>'array','financial_docs'=>'array']); $service->addUpdate($diasporaProject,$data); return back()->with('success','Weekly update added.'); }
    public function update(Request $request, DiasporaUpdate $diasporaUpdate) { $diasporaUpdate->update($request->validate(['week_title'=>'required|string|max:190','update_date'=>'required|date','stage_name'=>'nullable|string|max:120','progress_percent'=>'required|integer|min:0|max:100','summary'=>'required|string','spent_this_update'=>'nullable|numeric','media_gallery'=>'array','financial_docs'=>'array'])); return back()->with('success','Weekly update updated.'); }
    public function destroy(DiasporaUpdate $diasporaUpdate) { $diasporaUpdate->delete(); return back()->with('success','Weekly update deleted.'); }
}
