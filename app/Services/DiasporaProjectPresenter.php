<?php

namespace App\Services;

use App\Models\DiasporaProject;
use App\Models\DiasporaUpdate;
use Illuminate\Support\Collection;

final class DiasporaProjectPresenter
{
    public function projects(Collection $projects): array
    {
        return $projects
            ->map(fn (DiasporaProject $project): array => $this->project($project))
            ->values()
            ->all();
    }

    public function project(DiasporaProject $project): array
    {
        $weeklyUpdates = $project->relationLoaded('weeklyUpdates')
            ? $project->weeklyUpdates
            : collect();

        $weeklyUpdates = $weeklyUpdates
            ->sortByDesc(fn (DiasporaUpdate $update) => $update->update_date?->timestamp ?? 0)
            ->values();

        $weeklySpent = (float) $weeklyUpdates->sum(
            fn (DiasporaUpdate $update): float => (float) ($update->spent_this_update ?? 0),
        );

        return [
            'id' => (string) $project->id,
            'accessCode' => (string) $project->access_code,
            'clientName' => (string) $project->client_name,
            'clientEmail' => (string) $project->client_email,
            'title' => (string) $project->title,
            'location' => (string) $project->location,
            'category' => (string) $project->category,
            'totalCost' => (float) $project->total_cost,
            'spentAmount' => max((float) ($project->spent_amount ?? 0), $weeklySpent),
            'currency' => (string) $project->currency,
            'agreedCompletion' => $project->agreed_completion?->toISOString(),
            'status' => (string) $project->status,
            'planDetails' => $project->plan_details,
            'designFiles' => $project->design_files ?? [],
            'teamMembers' => $project->team_members ?? [],
            'weeklyUpdates' => $weeklyUpdates
                ->map(fn (DiasporaUpdate $update): array => $this->update($update))
                ->all(),
        ];
    }

    public function updateRecord(DiasporaUpdate $update): array
    {
        return $this->update($update);
    }

    private function update(DiasporaUpdate $update): array
    {
        $comments = $update->relationLoaded('comments')
            ? $update->comments
                ->sortBy(fn ($comment) => $comment->created_at?->timestamp ?? 0)
                ->values()
            : collect();

        return [
            'id' => (string) $update->id,
            'weekTitle' => (string) $update->week_title,
            'updateDate' => $update->update_date?->toISOString(),
            'stageName' => $update->stage_name,
            'progressPercent' => (int) $update->progress_percent,
            'summary' => (string) $update->summary,
            'spentThisUpdate' => $update->spent_this_update === null ? null : (float) $update->spent_this_update,
            'mediaGallery' => $update->media_gallery ?? [],
            'financialDocs' => $update->financial_docs ?? [],
            'comments' => $comments->map(fn ($comment): array => [
                'id' => (string) $comment->id,
                'authorName' => (string) $comment->author_name,
                'authorRole' => (string) $comment->author_role,
                'content' => (string) $comment->content,
                'createdAt' => $comment->created_at?->toISOString(),
            ])->all(),
        ];
    }
}

