<?php
namespace App\Http\Controllers;
use App\Models\PageVisit; use Illuminate\Http\Request;
class PageTrackerController extends Controller { public function store(Request $request) { $request->validate(['path'=>'required|string|max:500']); PageVisit::create(['path'=>$request->path]); return response()->json(['ok'=>true]); } }
