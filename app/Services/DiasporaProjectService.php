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
        $data['access_code'] ??= (string) random_int(10000, 99999);
        return DiasporaProject::create($data);
    }
    public function addUpdate(DiasporaProject $project, array $data): DiasporaUpdate
    {
        $data['id'] ??= (string) Str::uuid();
        $data['diaspora_project_id'] = $project->id;
        return $project->weeklyUpdates()->create($data);
    }
}
