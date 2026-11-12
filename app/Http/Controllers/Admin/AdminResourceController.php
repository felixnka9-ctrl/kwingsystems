<?php
namespace App\Http\Controllers\Admin;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
abstract class AdminResourceController extends Controller
{
    protected string $model; protected string $title; protected array $rules = []; protected string $resource;
    public function index(Request $request) { $items=$this->model::query()->latest()->paginate(20)->withQueryString(); return Inertia::render('Admin/Resource/Index',['title'=>$this->title,'resource'=>$this->resource,'items'=>$items]); }
    public function create() { return Inertia::render('Admin/Resource/Form',['title'=>'Create '.$this->title,'resource'=>$this->resource,'item'=>null,'rules'=>$this->rules]); }
    public function store(Request $request) { $item=$this->model::create($request->validate($this->rules)); return redirect()->route('admin.'.$this->resource.'.index')->with('success',$this->title.' created.'); }
    public function edit(string $id) { $item=$this->model::findOrFail($id); return Inertia::render('Admin/Resource/Form',['title'=>'Edit '.$this->title,'resource'=>$this->resource,'item'=>$item,'rules'=>$this->rules]); }
    public function update(Request $request, string $id) { $item=$this->model::findOrFail($id); $item->update($request->validate($this->rules)); return redirect()->route('admin.'.$this->resource.'.index')->with('success',$this->title.' updated.'); }
    public function destroy(string $id) { $this->model::findOrFail($id)->delete(); return back()->with('success',$this->title.' deleted.'); }
}
