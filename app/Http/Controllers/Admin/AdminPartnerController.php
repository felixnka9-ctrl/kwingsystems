<?php
namespace App\Http\Controllers\Admin;
use App\Models\Partner;
class AdminPartnerController extends AdminResourceController { protected string $model=Partner::class; protected string $title='Partner'; protected string $resource='partners'; protected array $rules=['name'=>'required|string|max:190','logo_url'=>'nullable|string|max:500','sort_order'=>'integer']; }
