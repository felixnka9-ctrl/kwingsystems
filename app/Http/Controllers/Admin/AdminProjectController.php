<?php
namespace App\Http\Controllers\Admin;
use App\Models\Project;
class AdminProjectController extends AdminResourceController { protected string $model=Project::class; protected string $title='Project'; protected string $resource='projects'; protected array $rules=['title'=>'required|string|max:190','category'=>'required|string|max:120','location'=>'required|string|max:190','image'=>'required|string|max:500','gallery_images'=>'array','show_on_homepage'=>'boolean','sort_order'=>'integer','description'=>'nullable|string','detailed_description'=>'nullable|string','client'=>'nullable|string|max:190','year'=>'nullable|integer','completion_date'=>'nullable|date','size'=>'nullable|integer','size_unit'=>'nullable|string|max:30','status'=>'nullable|string|max:80','team'=>'array']; }
