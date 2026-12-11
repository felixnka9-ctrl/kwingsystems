<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Lead;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

class AdminLeadController extends Controller
{
    public function index(Request $request)
    {
        $search = trim($request->string('search')->toString());
        $status = strtoupper($request->string('status')->toString());

        $leads = Lead::query()
            ->withCount(['enquiries', 'responses'])
            ->when($search !== '', fn ($query) => $query->where(function ($query) use ($search) {
                $query->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%");
            }))
            ->when(in_array($status, ['NEW', 'CONTACTED', 'QUALIFIED', 'WON', 'LOST'], true), fn ($query) => $query->where('status', $status))
            ->latest('updated_at')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('Admin/Leads/Index', [
            'leads' => $leads,
            'filters' => ['search' => $search, 'status' => $status],
            'statuses' => ['NEW', 'CONTACTED', 'QUALIFIED', 'WON', 'LOST'],
        ]);
    }

    public function show(Lead $lead)
    {
        $lead->load([
            'enquiries' => fn ($query) => $query->latest('created_at')->with('replies'),
            'responses' => fn ($query) => $query->with('enquiry'),
        ]);

        return Inertia::render('Admin/Leads/Show', [
            'lead' => $lead,
            'statuses' => ['NEW', 'CONTACTED', 'QUALIFIED', 'WON', 'LOST'],
        ]);
    }

    public function update(Request $request, Lead $lead)
    {
        $data = $request->validate([
            'name' => 'nullable|string|max:190',
            'email' => 'nullable|email|max:190',
            'phone' => 'nullable|string|max:40',
            'status' => 'required|in:NEW,CONTACTED,QUALIFIED,WON,LOST',
        ]);

        $data['email_normalized'] = filled($data['email'] ?? null) ? Str::lower(trim($data['email'])) : null;
        $data['phone_normalized'] = filled($data['phone'] ?? null)
            ? (preg_replace('/\D+/', '', $data['phone']) ?: null)
            : null;
        $lead->update($data);

        return back()->with('success', 'Lead updated.');
    }
}
