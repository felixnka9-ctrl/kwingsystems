<?php
namespace App\Http\Controllers\Admin;
use App\Enums\UserRole; use App\Http\Controllers\Controller; use App\Models\User; use Illuminate\Http\Request; use Illuminate\Support\Facades\Hash; use Inertia\Inertia;
class AdminUserController extends Controller
{
    public function index() { return Inertia::render('Admin/Users/Index',['users'=>User::latest()->paginate(20),'roles'=>array_column(UserRole::cases(),'value')]); }
    public function store(Request $request) { $data=$request->validate(['name'=>'required|string|max:190','email'=>'required|email|unique:users,email','password'=>'required|string|min:8','role'=>'required|in:SUPERADMIN,ADMIN,EDITOR,AUTHOR']); $data['password']=Hash::make($data['password']); User::create($data); return back()->with('success','User created.'); }
    public function update(Request $request, User $user) { $data=$request->validate(['name'=>'required|string|max:190','role'=>'required|in:SUPERADMIN,ADMIN,EDITOR,AUTHOR','password'=>'nullable|string|min:8']); if($data['password']??null)$data['password']=Hash::make($data['password']);else unset($data['password']); $user->update($data); return back()->with('success','User updated.'); }
    public function destroy(User $user) { abort_if(auth()->id()===$user->id,422,'You cannot delete your own account.'); $user->delete(); return back()->with('success','User deleted.'); }
}
