<?php
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\LegacyApiController;
use App\Http\Controllers\Api\UploadController;
use Illuminate\Support\Facades\Route;

Route::post('/auth/login', [AuthController::class, 'login'])->name('api.auth.login');
Route::post('/auth/logout', [AuthController::class, 'logout'])->middleware('auth')->name('api.auth.logout');
Route::get('/auth/me', [AuthController::class, 'me'])->middleware('auth')->name('api.auth.me');
Route::post('/upload', [UploadController::class, 'store'])->middleware('auth')->name('api.upload');
Route::post('/careers/applications', [LegacyApiController::class, 'careerApplication']);
Route::middleware('auth')->group(function () {
    Route::get('/careers/jobs', [LegacyApiController::class, 'careerJobs']);
    Route::get('/careers/jobs/{id}', [LegacyApiController::class, 'careerJob']);
    Route::get('/careers/applications/{id}', [LegacyApiController::class, 'application']);
    Route::patch('/careers/applications/{id}', [LegacyApiController::class, 'applicationUpdate']);
    Route::patch('/users/{id}/reset-password', [LegacyApiController::class, 'resetPassword']);
    Route::get('/{resource}', [LegacyApiController::class, 'index'])->where('resource','posts|projects|services|team|testimonials|partners|settings|users|careers/jobs');
    Route::post('/{resource}', [LegacyApiController::class, 'store'])->where('resource','posts|projects|services|team|testimonials|partners|settings|users|careers/jobs');
    Route::get('/{resource}/{id}', [LegacyApiController::class, 'show'])->where('resource','posts|projects|services|team|testimonials|partners|settings|users|careers/jobs');
    Route::put('/{resource}/{id}', [LegacyApiController::class, 'update'])->where('resource','posts|projects|services|team|testimonials|partners|settings|users|careers/jobs');
    Route::patch('/{resource}/{id}', [LegacyApiController::class, 'update'])->where('resource','posts|projects|services|team|testimonials|partners|settings|users|careers/jobs');
    Route::delete('/{resource}/{id}', [LegacyApiController::class, 'destroy'])->where('resource','posts|projects|services|team|testimonials|partners|settings|users|careers/jobs');
});
