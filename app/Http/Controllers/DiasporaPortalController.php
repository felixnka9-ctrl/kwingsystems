<?php

namespace App\Http\Controllers;

use App\Models\DiasporaComment;
use App\Models\DiasporaProject;
use App\Models\Project;
use App\Services\ContactSubmissionService;
use App\Services\DiasporaProjectPresenter;
use App\Support\DbSafe;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DiasporaPortalController extends Controller
{
    public function index()
    {
        $result = DbSafe::attempt(function () {
            $projects = Project::query()
                ->whereRaw('LOWER(category) LIKE ?', ['%residential%'])
                ->orderBy('sort_order')
                ->take(3)
                ->get();

            if ($projects->count() < 3) {
                $additional = Project::query()
                    ->whereNotIn('id', $projects->pluck('id'))
                    ->orderBy('sort_order')
                    ->take(3 - $projects->count())
                    ->get();

                $projects = $projects->concat($additional);
            }

            return $projects->map(fn (Project $project): array => [
                'id' => (string) $project->id,
                'title' => $project->title,
                'category' => $project->category,
                'location' => $project->location,
                'image' => $project->image,
                'description' => $project->description,
            ])->values()->all();
        }, []);

        return Inertia::render('Diaspora/Index', ['residentialProjects' => $result['value'], 'projectsAvailable' => $result['available']]);
    }

    public function verify(Request $request)
    {
        $email = strtolower(trim((string) $request->input('email')));
        $accessCode = trim((string) $request->input('access_code', $request->input('accessCode')));

        if (! filter_var($email, FILTER_VALIDATE_EMAIL) || ! preg_match('/^\d{5}$/', $accessCode)) {
            return response()->json([
                'success' => false,
                'error' => 'Invalid email address or 5-digit project code.',
            ]);
        }

        $project = DiasporaProject::query()
            ->where('access_code', $accessCode)
            ->whereRaw('LOWER(client_email) = ?', [$email])
            ->first();

        return response()->json($project
            ? ['success' => true, 'accessCode' => $project->access_code]
            : ['success' => false, 'error' => 'Invalid email address or 5-digit project code.']);
    }

    public function show(Request $request, string $accessCode, DiasporaProjectPresenter $presenter)
    {
        $email = strtolower(trim((string) $request->query('email')));

        $project = DiasporaProject::query()
            ->where('access_code', trim($accessCode))
            ->when($email !== '', fn ($query) => $query->whereRaw('LOWER(client_email) = ?', [$email]))
            ->with([
                'weeklyUpdates' => fn ($query) => $query
                    ->orderByDesc('update_date')
                    ->with(['comments' => fn ($comments) => $comments->orderBy('created_at')]),
            ])
            ->first();

        abort_unless($project && $email !== '', 404);

        return Inertia::render('Diaspora/Portal', [
            'project' => $presenter->project($project),
            'clientEmail' => $email,
        ]);
    }

    public function submit(Request $request, ContactSubmissionService $submission)
    {
        $name = trim((string) ($request->input('fullName') ?: $request->input('name')));
        $email = trim((string) $request->input('email'));

        $request->validate([
            'email' => 'nullable|required_without:phone|email|max:190',
            'phone' => 'nullable|required_without:email|string|max:40',
            'country' => 'nullable|string|max:120',
            'landStatus' => 'nullable|string|max:120',
            'budgetRange' => 'nullable|string|max:120',
            'projectStage' => 'nullable|string|max:120',
            'preferredContact' => 'nullable|string|max:120',
            'bestTime' => 'nullable|string|max:120',
            'message' => 'required|string|max:10000',
        ]);

        $enquiry = $submission->submit([
            'name' => $name ?: 'Diaspora enquiry',
            'email' => $email ?: null,
            'phone' => $request->input('phone'),
            'project_type' => 'diaspora-residential',
            'location' => $request->filled('country') ? 'Based in '.$request->input('country') : 'Diaspora',
            'budget' => $request->input('budgetRange'),
            'brief' => $request->input('message') ?: 'Diaspora consultation request',
            'country' => $request->input('country'),
            'land_status' => $request->input('landStatus'),
            'project_stage' => $request->input('projectStage'),
            'preferred_contact' => $request->input('preferredContact'),
            'best_time' => $request->input('bestTime'),
        ], 'diaspora');

        return response()->json(['success' => true, 'id' => $enquiry->id]);
    }

    public function comment(Request $request, string $accessCode)
    {
        $data = $request->validate([
            'update_id' => 'required|uuid',
            'author_name' => 'required|string|max:190',
            'content' => 'required|string|max:4000',
        ]);

        $project = DiasporaProject::query()
            ->where('access_code', trim($accessCode))
            ->firstOrFail();

        abort_unless($project->weeklyUpdates()->whereKey($data['update_id'])->exists(), 404);

        $comment = DiasporaComment::create([
            'diaspora_update_id' => $data['update_id'],
            'author_name' => trim($data['author_name']) ?: 'Client',
            'author_role' => 'CLIENT',
            'content' => trim($data['content']),
        ]);

        if ($request->expectsJson()) {
            return response()->json([
                'success' => true,
                'comment' => [
                    'id' => $comment->id,
                    'authorName' => $comment->author_name,
                    'authorRole' => $comment->author_role,
                    'content' => $comment->content,
                    'createdAt' => $comment->created_at?->toISOString(),
                ],
            ]);
        }

        return back()->with('success', 'Comment added.');
    }
}
