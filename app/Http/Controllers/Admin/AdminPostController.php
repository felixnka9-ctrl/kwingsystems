<?php
namespace App\Http\Controllers\Admin;
use App\Http\Controllers\Controller; use App\Enums\PostStatus; use App\Models\Post; use App\Services\PostPublishingService; use Illuminate\Http\Request; use Inertia\Inertia;
class AdminPostController extends Controller
{
    public function index() { return Inertia::render('Admin/Posts/Index',['posts'=>Post::with(['author','tags'])->latest()->paginate(20)]); }
    public function create() { return Inertia::render('Admin/Posts/Editor',['post'=>null]); }
    public function store(Request $request, PostPublishingService $service) { $data=$this->validateData($request); $service->save($data); return redirect()->route('admin.posts.index')->with('success','Insight created.'); }
    public function edit(Post $post) { return Inertia::render('Admin/Posts/Editor',['post'=>$post->load(['author','tags'])]); }
    public function update(Request $request, Post $post, PostPublishingService $service) { $service->save($this->validateData($request),$post); return redirect()->route('admin.posts.index')->with('success','Insight updated.'); }
    public function destroy(Post $post) { $post->delete(); return back()->with('success','Insight deleted.'); }
    private function validateData(Request $request): array { return $request->validate(['title'=>'required|string|max:190','slug'=>'nullable|string|max:190','excerpt'=>'nullable|string','status'=>'required|in:DRAFT,PUBLISHED','content'=>'required','cover_image'=>'nullable|string|max:500','accent_color'=>'nullable|string|max:20','published_at'=>'nullable|date','author_id'=>'nullable|integer','tags'=>'array']); }
}
