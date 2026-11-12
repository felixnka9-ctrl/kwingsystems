<?php
namespace App\Http\Controllers;
use App\Enums\PostStatus; use App\Models\Post; use App\Support\DbSafe; use Inertia\Inertia;
class PostController extends Controller
{
    public function index() { return Inertia::render('Insights/Index',['posts'=>DbSafe::call(fn()=>Post::with(['author','tags'])->where('status',PostStatus::PUBLISHED)->whereNotNull('published_at')->latest('published_at')->get(),collect())]); }
    public function show(string $slug) { $post=DbSafe::call(fn()=>Post::with(['author','tags'])->where('slug',$slug)->where('status',PostStatus::PUBLISHED)->firstOrFail(),null); abort_unless($post,404); return Inertia::render('Insights/Show',['post'=>$post]); }
}
