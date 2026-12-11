<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Enquiry;
use App\Models\Lead;
use App\Models\PageVisit;
use App\Models\Project;
use App\Support\DbSafe;
use Illuminate\Support\Carbon;
use Inertia\Inertia;

class AdminDashboardController extends Controller
{
    public function index()
    {
        $traffic = DbSafe::call(function () {
            $start = today()->subDays(6);

            return PageVisit::query()
                ->where('created_at', '>=', $start)
                ->selectRaw('DATE(created_at) as day, COUNT(*) as visits')
                ->groupBy('day')
                ->orderBy('day')
                ->pluck('visits', 'day');
        }, collect());

        $trafficByDay = collect(range(0, 6))->map(function (int $offset) use ($traffic) {
            $day = today()->subDays(6 - $offset)->toDateString();

            return [
                'label' => Carbon::parse($day)->format('D'),
                'visits' => (int) ($traffic[$day] ?? 0),
            ];
        });

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'leads' => DbSafe::call(fn () => Lead::count(), 0),
                'open_leads' => DbSafe::call(fn () => Lead::whereNotIn('status', ['WON', 'LOST'])->count(), 0),
                'inquiries_sent' => DbSafe::call(fn () => Enquiry::count(), 0),
                'projects' => DbSafe::call(fn () => Project::count(), 0),
            ],
            'traffic' => $trafficByDay,
        ]);
    }
}
