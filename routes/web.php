<?php

use App\Http\Controllers\Admin\AdminCareerController;
use App\Http\Controllers\Admin\AdminDashboardController;
use App\Http\Controllers\Admin\AdminDiasporaProjectController;
use App\Http\Controllers\Admin\AdminDiasporaUpdateController;
use App\Http\Controllers\Admin\AdminEnquiryController;
use App\Http\Controllers\Admin\AdminJobApplicationController;
use App\Http\Controllers\Admin\AdminLeadController;
use App\Http\Controllers\Admin\AdminPartnerController;
use App\Http\Controllers\Admin\AdminPostController;
use App\Http\Controllers\Admin\AdminProjectController;
use App\Http\Controllers\Admin\AdminServiceController;
use App\Http\Controllers\Admin\AdminSettingController;
use App\Http\Controllers\Admin\AdminTeamController;
use App\Http\Controllers\Admin\AdminTestimonialController;
use App\Http\Controllers\Admin\AdminUserController;
use App\Http\Controllers\Admin\UploadController;
use App\Http\Controllers\CareerApplicationController;
use App\Http\Controllers\CareerController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\DiasporaPortalController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\PageController;
use App\Http\Controllers\PageTrackerController;
use App\Http\Controllers\PostController;
use App\Http\Controllers\PostEngagementController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\SitemapController;
use App\Http\Controllers\SystemMigrationController;
use App\Http\Controllers\TeamController;
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\Support\Facades\Route;
use Illuminate\View\Middleware\ShareErrorsFromSession;

Route::get('/media/db/{id}', [MediaController::class, 'database'])->name('media.database');
Route::get('/media/model/{type}/{id}', [MediaController::class, 'model'])->name('media.model');

Route::get('/', [HomeController::class, 'index'])->name('home');
Route::get('/featured-projects', [HomeController::class, 'featuredProjects'])->name('home.featured-projects');
Route::get('/about', [PageController::class, 'about'])->name('about');
Route::get('/process', [PageController::class, 'process'])->name('process');
Route::get('/design-build', [PageController::class, 'designBuild'])->name('design-build');
Route::get('/services', [ServiceController::class, 'index'])->name('services.index');
Route::get('/services/{service}', [ServiceController::class, 'show'])->name('services.show');
Route::get('/projects', [ProjectController::class, 'index'])->name('projects.index');
Route::get('/projects/{project}', [ProjectController::class, 'show'])->name('projects.show');
Route::get('/team', [TeamController::class, 'index'])->name('team.index');
Route::get('/contact', [ContactController::class, 'create'])->name('contact.create');
Route::post('/contact', [ContactController::class, 'store'])->name('contact.store');
Route::get('/insights', [PostController::class, 'index'])->name('insights.index');
Route::get('/insights/{slug}', [PostController::class, 'show'])->name('insights.show');
Route::post('/insights/{slug}/comments', [PostEngagementController::class, 'comment'])->name('insights.comments.store');
Route::post('/insights/{slug}/like', [PostEngagementController::class, 'like'])->name('insights.like');
Route::middleware('module:careers')->group(function (): void {
    Route::get('/career', [CareerController::class, 'index'])->name('career.index');
    Route::get('/career/{publicId}', [CareerController::class, 'show'])->name('career.show');
    Route::post('/career/{publicId}/apply', [CareerApplicationController::class, 'store'])->name('career.apply');
});
Route::middleware('module:diaspora')->group(function (): void {
    Route::get('/diaspora', [DiasporaPortalController::class, 'index'])->name('diaspora.index');
    Route::post('/diaspora/verify', [DiasporaPortalController::class, 'verify'])->name('diaspora.verify');
    Route::post('/diaspora/contact', [DiasporaPortalController::class, 'submit'])->name('diaspora.contact');
    Route::get('/diaspora/portal/{accessCode}', [DiasporaPortalController::class, 'show'])->name('diaspora.portal');
    Route::post('/diaspora/portal/{accessCode}/comments', [DiasporaPortalController::class, 'comment'])->name('diaspora.comments.store');
});
Route::post('/tracking/page-visit', [PageTrackerController::class, 'store'])->name('tracking.page-visit');
Route::get('/sitemap.xml', [SitemapController::class, 'index'])->name('sitemap');

Route::get('/system/run-migrations', [SystemMigrationController::class, 'run'])
    ->withoutMiddleware([
        StartSession::class,
        ShareErrorsFromSession::class,
        PreventRequestForgery::class,
    ])
    ->name('system.migrations');

Route::middleware('auth')->group(function () {
    Route::get('/dashboard', fn () => redirect()->route('admin.dashboard'))->name('dashboard');
    Route::prefix('admin')->name('admin.')->middleware('role:SUPERADMIN,ADMIN,EDITOR,AUTHOR')->group(function () {
        Route::get('/', [AdminDashboardController::class, 'index'])->name('dashboard');
        Route::get('/dashboard', [AdminDashboardController::class, 'index'])->name('dashboard.view');
        Route::resource('projects', AdminProjectController::class)->except(['show']);
        Route::resource('services', AdminServiceController::class)->except(['show']);
        Route::resource('team', AdminTeamController::class)->except(['show']);
        Route::resource('testimonials', AdminTestimonialController::class)->except(['show']);
        Route::resource('partners', AdminPartnerController::class)->except(['show']);
        Route::put('/settings', [AdminSettingController::class, 'updateAll'])->name('settings.update-all');
        Route::resource('settings', AdminSettingController::class)->except(['show']);
        Route::middleware('module:careers')->group(function (): void {
            Route::resource('careers', AdminCareerController::class)->except(['show', 'destroy']);
            Route::patch('/careers/{career}/toggle-closed', [AdminCareerController::class, 'toggleClosed'])->name('careers.toggle-closed');
            Route::get('/careers-applications', [AdminJobApplicationController::class, 'index'])->name('careers.applications.index');
            Route::get('/careers-applications/{application}', [AdminJobApplicationController::class, 'show'])->name('careers.applications.show');
            Route::patch('/careers-applications/{application}', [AdminJobApplicationController::class, 'update'])->name('careers.applications.update');
            Route::get('/careers-applications/{application}/resume', [AdminJobApplicationController::class, 'downloadResume'])->name('careers.applications.resume');
            Route::get('/careers-applications/{application}/attachments/{attachmentIndex}', [AdminJobApplicationController::class, 'downloadAttachment'])->name('careers.applications.attachments.show');
        });
        Route::resource('posts', AdminPostController::class)->except(['show']);
        // Legacy editorial URLs kept alongside the Laravel posts resource.
        Route::get('/insights', [AdminPostController::class, 'index'])->name('insights.index');
        Route::get('/insights/new', [AdminPostController::class, 'create'])->name('insights.create');
        Route::post('/insights', [AdminPostController::class, 'store'])->name('insights.store');
        Route::get('/insights/edit/{post}', [AdminPostController::class, 'edit'])->name('insights.edit');
        Route::put('/insights/{post}', [AdminPostController::class, 'update'])->name('insights.update');
        Route::delete('/insights/{post}', [AdminPostController::class, 'destroy'])->name('insights.destroy');
        Route::get('/messages', [AdminEnquiryController::class, 'index'])->name('messages.index');
        Route::get('/messages/{enquiry}', [AdminEnquiryController::class, 'show'])->name('messages.show');
        Route::patch('/messages/{enquiry}', [AdminEnquiryController::class, 'update'])->name('messages.update');
        Route::post('/messages/{enquiry}/reply', [AdminEnquiryController::class, 'reply'])->name('messages.reply');
        Route::delete('/messages/{enquiry}', [AdminEnquiryController::class, 'destroy'])->name('messages.destroy');
        Route::get('/leads', [AdminLeadController::class, 'index'])->name('leads.index');
        Route::get('/leads/{lead}', [AdminLeadController::class, 'show'])->name('leads.show');
        Route::patch('/leads/{lead}', [AdminLeadController::class, 'update'])->name('leads.update');
        Route::middleware('module:diaspora')->group(function (): void {
            Route::resource('diaspora-projects', AdminDiasporaProjectController::class)->parameters(['diaspora-projects' => 'diasporaProject']);
            Route::post('/diaspora-projects/{diasporaProject}/updates', [AdminDiasporaUpdateController::class, 'store'])->name('diaspora-projects.updates.store');
            Route::post('/diaspora-projects/{diasporaProject}/updates/{diasporaUpdate}/comments', [AdminDiasporaUpdateController::class, 'reply'])->name('diaspora-updates.comments.store');
            Route::patch('/diaspora-updates/{diasporaUpdate}', [AdminDiasporaUpdateController::class, 'update'])->name('diaspora-updates.update');
            Route::delete('/diaspora-updates/{diasporaUpdate}', [AdminDiasporaUpdateController::class, 'destroy'])->name('diaspora-updates.destroy');
        });
        Route::post('/upload', [UploadController::class, 'store'])->name('upload');
        Route::post('/media-upload', [UploadController::class, 'media'])->name('media.upload');
        Route::post('/diaspora-upload', [UploadController::class, 'diaspora'])->middleware('module:diaspora')->name('diaspora.upload');
        Route::post('/partner-upload', [UploadController::class, 'partner'])->name('partner.upload');
        Route::get('/image-proxy', [UploadController::class, 'proxy'])->name('image.proxy');
        Route::middleware('role:SUPERADMIN,ADMIN')->group(function () {
            Route::get('/users', [AdminUserController::class, 'index'])->name('users.index');
            Route::post('/users', [AdminUserController::class, 'store'])->name('users.store');
            Route::post('/users/{user}/invite', [AdminUserController::class, 'resendInvitation'])->name('users.invite');
            Route::patch('/users/{user}', [AdminUserController::class, 'update'])->name('users.update');
            Route::delete('/users/{user}', [AdminUserController::class, 'destroy'])->name('users.destroy');
        });
    });
});
