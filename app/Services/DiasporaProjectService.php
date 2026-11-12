<?php

namespace App\Services;

use App\Models\DiasporaProject;
use App\Models\DiasporaUpdate;
use Illuminate\Support\Str;

class DiasporaProjectService
{
    public function create(array $data): DiasporaProject
    {
        $data['id'] ??= (string) Str::uuid();
        $data['client_email'] = strtolower(trim((string) ($data['client_email'] ?? '')));
        $data['category'] = $data['category'] ?? 'Residential Villa';
        $data['currency'] = $data['currency'] ?? 'USD';
        $data['status'] = $data['status'] ?? 'Active';
        $data['spent_amount'] = $data['spent_amount'] ?? 0;
        $data['plan_details'] = $data['plan_details'] ?? '';
        $data['team_members'] = $data['team_members'] ?? [];
        $data['design_files'] = $data['design_files'] ?? [];
        $data['access_code'] = $this->uniqueAccessCode($data['access_code'] ?? null);

        return DiasporaProject::create($data);
    }

    public function addUpdate(DiasporaProject $project, array $data): DiasporaUpdate
    {
        $data['id'] ??= (string) Str::uuid();
        $data['diaspora_project_id'] = $project->id;
        $data['stage_name'] = $data['stage_name'] ?? 'General Progress';
        $data['progress_percent'] = (int) ($data['progress_percent'] ?? 0);
        $data['media_gallery'] = $data['media_gallery'] ?? [];
        $data['financial_docs'] = $data['financial_docs'] ?? [];
        $data['spent_this_update'] = ($data['spent_this_update'] ?? null) === ''
            ? null
            : ($data['spent_this_update'] ?? null);

        $update = $project->weeklyUpdates()->create($data);

        if ((float) ($update->spent_this_update ?? 0) > 0) {
            $project->update([
                'spent_amount' => (float) ($project->spent_amount ?? 0) + (float) $update->spent_this_update,
            ]);
        }

        return $update->load('comments');
    }

    private function uniqueAccessCode(?string $requested): string
    {
        $requested = trim((string) $requested);

        if (preg_match('/^\d{5}$/', $requested) && ! DiasporaProject::where('access_code', $requested)->exists()) {
            return $requested;
        }

        do {
            $candidate = (string) random_int(10000, 99999);
        } while (DiasporaProject::where('access_code', $candidate)->exists());

        return $candidate;
    }
}
