<?php

namespace App\Http\Controllers\Admin;

use App\Models\Setting;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AdminSettingController extends AdminResourceController
{
    protected string $model = Setting::class;
    protected string $title = 'Setting';
    protected string $resource = 'settings';
    protected array $rules = ['key' => 'required|string|max:190', 'value' => 'required|string'];

    public function index(Request $request)
    {
        $settings = Setting::query()->whereIn('key', ['notificationEmail', 'enableCareersPortal'])->pluck('value', 'key');

        return Inertia::render('Admin/Settings/Index', [
            'initialSettings' => [
                'notificationEmail' => $settings->get('notificationEmail') ?: env('ADMIN_NOTIFICATION_EMAIL', config('mail.from.address', '')),
                'enableCareersPortal' => $settings->get('enableCareersPortal') === 'true',
            ],
        ]);
    }

    public function updateAll(Request $request)
    {
        $validated = $request->validate([
            'notificationEmail' => ['required', 'email', 'max:190'],
            'enableCareersPortal' => ['required', 'boolean'],
        ]);

        Setting::updateOrCreate(
            ['key' => 'notificationEmail'],
            ['value' => $validated['notificationEmail']],
        );
        Setting::updateOrCreate(
            ['key' => 'enableCareersPortal'],
            ['value' => $validated['enableCareersPortal'] ? 'true' : 'false'],
        );

        return back()->with('success', 'System settings updated successfully.');
    }
}
