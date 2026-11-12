<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\DiasporaProject;
use App\Services\DiasporaProjectPresenter;
use App\Services\DiasporaProjectService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AdminDiasporaProjectController extends Controller
{
    public function index(DiasporaProjectPresenter $presenter)
    {
        $projects = DiasporaProject::query()
            ->with([
                'weeklyUpdates' => fn ($query) => $query
                    ->select(['id', 'diaspora_project_id', 'update_date', 'spent_this_update'])
                    ->orderByDesc('update_date'),
            ])
            ->latest()
            ->get();

        return Inertia::render('Admin/Diaspora/Index', [
            'projects' => $presenter->projects($projects),
        ]);
    }

    public function create()
    {
        return Inertia::render('Admin/Diaspora/Form');
    }

    public function store(
        Request $request,
        DiasporaProjectService $service,
        DiasporaProjectPresenter $presenter,
    ) {
        $this->normalizeProjectFields($request);

        $data = $request->validate([
            'access_code' => 'nullable|digits:5|unique:diaspora_projects,access_code',
            'client_name' => 'required|string|max:190',
            'client_email' => 'required|email|max:190',
            'title' => 'required|string|max:190',
            'location' => 'required|string|max:190',
            'category' => 'nullable|string|max:120',
            'total_cost' => 'nullable|numeric|min:0',
            'spent_amount' => 'nullable|numeric|min:0',
            'currency' => 'nullable|string|max:3',
            'agreed_completion' => 'nullable|date',
            'status' => 'nullable|string|max:80',
            'plan_details' => 'nullable|string',
            'design_files' => 'nullable|array',
            'team_members' => 'nullable|array',
        ]);

        $project = $service->create($data)->load('weeklyUpdates.comments');

        if ($request->expectsJson()) {
            return response()->json([
                'success' => true,
                'project' => $presenter->project($project),
            ]);
        }

        return redirect()
            ->route('admin.diaspora-projects.show', $project)
            ->with('success', 'Diaspora project created.');
    }

    public function show(DiasporaProject $diasporaProject, DiasporaProjectPresenter $presenter)
    {
        $project = $diasporaProject->load([
            'weeklyUpdates' => fn ($query) => $query
                ->orderByDesc('update_date')
                ->with(['comments' => fn ($comments) => $comments->orderBy('created_at')]),
        ]);

        return Inertia::render('Admin/Diaspora/Show', [
            'project' => $presenter->project($project),
        ]);
    }

    public function update(
        Request $request,
        DiasporaProject $diasporaProject,
        DiasporaProjectPresenter $presenter,
    ) {
        $this->normalizeProjectFields($request);

        $data = $request->validate([
            'client_name' => 'sometimes|required|string|max:190',
            'client_email' => 'sometimes|required|email|max:190',
            'title' => 'sometimes|required|string|max:190',
            'location' => 'sometimes|required|string|max:190',
            'category' => 'sometimes|required|string|max:120',
            'total_cost' => 'sometimes|numeric|min:0',
            'spent_amount' => 'sometimes|numeric|min:0',
            'currency' => 'sometimes|required|string|max:3',
            'agreed_completion' => 'sometimes|nullable|date',
            'status' => 'sometimes|required|string|max:80',
            'plan_details' => 'sometimes|nullable|string',
            'design_files' => 'sometimes|array',
            'team_members' => 'sometimes|array',
        ]);

        if (array_key_exists('client_email', $data)) {
            $data['client_email'] = strtolower(trim($data['client_email']));
        }

        $diasporaProject->update($data);
        $project = $diasporaProject->fresh()->load('weeklyUpdates.comments');

        if ($request->expectsJson()) {
            return response()->json([
                'success' => true,
                'project' => $presenter->project($project),
            ]);
        }

        return back()->with('success', 'Diaspora project updated.');
    }

    public function destroy(Request $request, DiasporaProject $diasporaProject)
    {
        $diasporaProject->delete();

        if ($request->expectsJson()) {
            return response()->json(['success' => true]);
        }

        return back()->with('success', 'Diaspora project deleted.');
    }

    private function normalizeProjectFields(Request $request): void
    {
        $aliases = [
            'access_code' => 'accessCode',
            'client_name' => 'clientName',
            'client_email' => 'clientEmail',
            'total_cost' => 'totalCost',
            'spent_amount' => 'spentAmount',
            'agreed_completion' => 'agreedCompletion',
            'plan_details' => 'planDetails',
            'design_files' => 'designFiles',
            'team_members' => 'teamMembers',
        ];

        $normalized = [];
        foreach ($aliases as $snake => $camel) {
            if (! $request->exists($snake) && $request->exists($camel)) {
                $normalized[$snake] = $request->input($camel);
            }
        }

        if ($normalized !== []) {
            $request->merge($normalized);
        }
    }
}
