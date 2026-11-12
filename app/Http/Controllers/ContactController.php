<?php
namespace App\Http\Controllers;
use App\Http\Requests\ContactRequest; use App\Services\ContactSubmissionService; use Inertia\Inertia;
class ContactController extends Controller
{
    public function create() { return Inertia::render('Contact'); }
    public function store(ContactRequest $request, ContactSubmissionService $service) { $service->submit($request->validated()); return back()->with('success','Thank you. Your enquiry has been received.'); }
}
