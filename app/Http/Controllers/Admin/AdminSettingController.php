<?php
namespace App\Http\Controllers\Admin;
use App\Models\Setting;
class AdminSettingController extends AdminResourceController { protected string $model=Setting::class; protected string $title='Setting'; protected string $resource='settings'; protected array $rules=['key'=>'required|string|max:190','value'=>'required|string']; }
