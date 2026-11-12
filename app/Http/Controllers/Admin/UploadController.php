<?php
namespace App\Http\Controllers\Admin;
use App\Http\Controllers\Controller; use App\Services\FileUploadService; use Illuminate\Http\Request;
class UploadController extends Controller { public function store(Request $request, FileUploadService $uploads) { $request->validate(['file'=>'required|file|max:25600']); return response()->json($uploads->store($request->file('file'),'uploads')); } }
