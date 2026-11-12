<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\FileUploadService;
use Illuminate\Http\Request;

class UploadController extends Controller
{
    public function store(Request $request, FileUploadService $uploads)
    {
        $request->validate([
            'file' => 'required|file|mimes:jpg,jpeg,png,gif,webp|max:5120',
        ]);

        return response()->json(
            $uploads->store(
                $request->file('file'),
                'insights',
                ['jpg', 'jpeg', 'png', 'gif', 'webp'],
                5120,
            ),
        );
    }
}
