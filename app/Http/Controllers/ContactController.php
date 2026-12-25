<?php
namespace App\Http\Controllers;
use App\Http\Requests\ContactRequest; use App\Services\ContactSubmissionService; use Inertia\Inertia;
class ContactController extends Controller
{
    public function create() { return Inertia::render('Contact'); }
    public function store(ContactRequest $request, ContactSubmissionService $service) { $data = $request->validated(); $data['name'] = trim((string) ($data['name'] ?? '')) ?: 'Website enquiry'; $data['email'] = filled($data['email'] ?? null) ? trim($data['email']) : null; $service->submit($data); return back()->with('success','Thank you. Your enquiry has been received.'); }
}
