<?php
namespace App\Http\Controllers\Admin;
use App\Models\Service;
class AdminServiceController extends AdminResourceController { protected string $model=Service::class; protected string $title='Service'; protected string $resource='services'; protected array $rules=['title'=>'required|string|max:190','description'=>'required|string','image'=>'required|string|max:500','items'=>'array','sort_order'=>'integer']; }
