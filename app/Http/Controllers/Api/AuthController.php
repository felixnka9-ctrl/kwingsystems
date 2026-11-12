<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller; use App\Models\User; use Illuminate\Http\Request; use Illuminate\Support\Facades\Auth; use Illuminate\Support\Facades\Hash;
class AuthController extends Controller
{
    public function login(Request $request) { $data=$request->validate(['email'=>'required|email','password'=>'required|string']); $user=User::where('email',$data['email'])->first(); abort_unless($user && Hash::check($data['password'],$user->password),401,'Invalid credentials.'); Auth::login($user); $request->session()->regenerate(); return response()->json(['user'=>$user]); }
    public function logout(Request $request) { Auth::logout(); $request->session()->invalidate(); $request->session()->regenerateToken(); return response()->json(['ok'=>true]); }
    public function me(Request $request) { return response()->json(['user'=>$request->user()]); }
}
