<?php
namespace App\Http\Controllers\Admin;
use App\Models\Team;
class AdminTeamController extends AdminResourceController { protected string $model=Team::class; protected string $title='Team member'; protected string $resource='team'; protected array $rules=['name'=>'required|string|max:190','role'=>'required|string|max:190','image'=>'nullable|string|max:500','sort_order'=>'integer']; }
