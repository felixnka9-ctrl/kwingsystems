<?php

namespace App\Http\Controllers\Admin;

use App\Models\Setting;
use App\Services\FeatureModules;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminSettingController extends AdminResourceController
{
    protected string $model = Setting::class;

    protected string $title = 'Setting';

    protected string $resource = 'settings';

    protected array $rules = ['key' => 'required|string|max:190', 'value' => 'required|string'];

    public function index(Request $request): Response
    {
        $settings = Setting::query()->where('key', 'notificationEmail')->value('value');

        return Inertia::render('Admin/Settings/Index', [
            'initialSettings' => [
                'notificationEmail' => $settings ?: env('ADMIN_NOTIFICATION_EMAIL', config('mail.from.address', '')),
                'enableCareersPortal' => FeatureModules::enabled('careers'),
                'enableDiasporaPortal' => FeatureModules::enabled('diaspora'),
            ],
        ]);
    }

    public function updateAll(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'notificationEmail' => ['required', 'string', 'max:2000'],
            'enableCareersPortal' => ['required', 'boolean'],
            'enableDiasporaPortal' => ['required', 'boolean'],
        ]);

        $recipients = preg_split('/[,;\s]+/', $validated['notificationEmail'], -1, PREG_SPLIT_NO_EMPTY) ?: [];
        $recipients = array_values(array_unique(array_map(static fn (string $email): string => strtolower(trim($email)), $recipients)));
        $invalidRecipients = array_filter($recipients, static fn (string $email): bool => ! filter_var($email, FILTER_VALIDATE_EMAIL));

        if (! $recipients || $invalidRecipients) {
            return back()->withErrors([
                'notificationEmail' => 'Enter one or more valid email addresses, separated by commas, semicolons, or spaces.',
            ])->withInput();
        }

        $validated['notificationEmail'] = implode(', ', $recipients);

        Setting::updateOrCreate(
            ['key' => 'notificationEmail'],
            ['value' => $validated['notificationEmail']],
        );
        Setting::updateOrCreate(
            ['key' => 'enableCareersPortal'],
            ['value' => $validated['enableCareersPortal'] ? 'true' : 'false'],
        );
        Setting::updateOrCreate(
            ['key' => 'enableDiasporaPortal'],
            ['value' => $validated['enableDiasporaPortal'] ? 'true' : 'false'],
        );

        return back()->with('success', 'System settings updated successfully.');
    }
}
