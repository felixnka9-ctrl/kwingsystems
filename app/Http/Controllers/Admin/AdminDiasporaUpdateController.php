<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\DiasporaComment;
use App\Models\DiasporaProject;
use App\Models\DiasporaUpdate;
use App\Services\DiasporaProjectPresenter;
use App\Services\DiasporaProjectService;
use Illuminate\Http\Request;

class AdminDiasporaUpdateController extends Controller
{
    public function store(
        Request $request,
        DiasporaProject $diasporaProject,
        DiasporaProjectService $service,
        DiasporaProjectPresenter $presenter,
    ) {
        $this->normalizeUpdateFields($request);

        $data = $request->validate([
            'week_title' => 'required|string|max:190',
            'update_date' => 'required|date',
            'stage_name' => 'nullable|string|max:120',
            'progress_percent' => 'required|integer|min:0|max:100',
            'summary' => 'required|string',
            'spent_this_update' => 'nullable|numeric|min:0',
            'media_gallery' => 'nullable|array',
            'financial_docs' => 'nullable|array',
        ]);

        $update = $service->addUpdate($diasporaProject, $data);

        if ($request->expectsJson()) {
            return response()->json([
                'success' => true,
                'update' => $presenter->updateRecord($update),
            ]);
        }

        return back()->with('success', 'Weekly update added.');
    }

    public function update(
        Request $request,
        DiasporaUpdate $diasporaUpdate,
        DiasporaProjectPresenter $presenter,
    ) {
        $this->normalizeUpdateFields($request);

        $data = $request->validate([
            'week_title' => 'sometimes|required|string|max:190',
            'update_date' => 'sometimes|required|date',
            'stage_name' => 'sometimes|nullable|string|max:120',
            'progress_percent' => 'sometimes|required|integer|min:0|max:100',
            'summary' => 'sometimes|required|string',
            'spent_this_update' => 'sometimes|nullable|numeric|min:0',
            'media_gallery' => 'sometimes|array',
            'financial_docs' => 'sometimes|array',
        ]);

        $diasporaUpdate->update($data);
        $update = $diasporaUpdate->fresh()->load('comments');

        if ($request->expectsJson()) {
            return response()->json([
                'success' => true,
                'update' => $presenter->updateRecord($update),
            ]);
        }

        return back()->with('success', 'Weekly update updated.');
    }

    public function destroy(Request $request, DiasporaUpdate $diasporaUpdate)
    {
        $diasporaUpdate->delete();

        if ($request->expectsJson()) {
            return response()->json(['success' => true]);
        }

        return back()->with('success', 'Weekly update deleted.');
    }

    public function reply(
        Request $request,
        DiasporaProject $diasporaProject,
        DiasporaUpdate $diasporaUpdate,
    ) {
        $data = $request->validate([
            'content' => 'required|string|max:4000',
        ]);

        abort_unless(
            $diasporaProject->weeklyUpdates()->whereKey($diasporaUpdate->id)->exists(),
            404,
        );

        $comment = DiasporaComment::create([
            'diaspora_update_id' => $diasporaUpdate->id,
            'author_name' => 'Kwings Engineering Team',
            'author_role' => 'ADMIN',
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

        return back()->with('success', 'Reply posted.');
    }

    private function normalizeUpdateFields(Request $request): void
    {
        $aliases = [
            'week_title' => 'weekTitle',
            'update_date' => 'updateDate',
            'stage_name' => 'stageName',
            'progress_percent' => 'progressPercent',
            'spent_this_update' => 'spentThisUpdate',
            'media_gallery' => 'mediaGallery',
            'financial_docs' => 'financialDocs',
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
