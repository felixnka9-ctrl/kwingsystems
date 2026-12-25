<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Enquiry;
use App\Models\Lead;
use App\Support\DbSafe;
use Inertia\Inertia;
use Inertia\Response;

class AdminDashboardController extends Controller
{
    public function index(): Response
    {
        $stats = [
            'unread_inquiries' => DbSafe::call(fn () => Enquiry::query()->where('read', false)->count(), 0),
            'unreplied_inquiries' => DbSafe::call(fn () => Enquiry::query()->where('replied', false)->count(), 0),
            'new_leads' => DbSafe::call(fn () => Lead::query()->where('status', 'NEW')->count(), 0),
            'open_leads' => DbSafe::call(fn () => Lead::query()->whereNotIn('status', ['WON', 'LOST'])->count(), 0),
        ];

        $recentInquiries = DbSafe::call(
            fn () => Enquiry::query()
                ->select(['id', 'name', 'email', 'project_type', 'brief', 'read', 'replied', 'created_at'])
                ->latest('created_at')
                ->limit(6)
                ->get(),
            collect(),
        );

        $recentLeads = DbSafe::call(
            fn () => Lead::query()
                ->select(['id', 'name', 'email', 'phone', 'status', 'updated_at'])
                ->latest('updated_at')
                ->limit(6)
                ->get(),
            collect(),
        );

        return Inertia::render('Admin/Dashboard', [
            'stats' => $stats,
            'recentInquiries' => $recentInquiries,
            'recentLeads' => $recentLeads,
        ]);
    }
}
