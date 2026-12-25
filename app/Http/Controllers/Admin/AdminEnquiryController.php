<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Enquiry;
use App\Models\Lead;
use App\Models\LeadResponse;
use App\Services\FileUploadService;
use App\Services\LeadResolver;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class AdminEnquiryController extends Controller
{
    public function index(Request $request): Response
    {
        $filter = $request->string('filter')->toString();
        $messages = Enquiry::with(['replies', 'lead'])
            ->when($filter === 'unread', fn ($query) => $query->where('read', false))
            ->when($filter === 'unreplied', fn ($query) => $query->where('replied', false))
            ->when($filter === 'replied', fn ($query) => $query->where('replied', true))
            ->latest('created_at')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('Admin/Messages/Index', ['messages' => $messages, 'filter' => $filter]);
    }

    public function show(Enquiry $enquiry, LeadResolver $leads)
    {
        $lead = $leads->forLegacyEnquiry($enquiry);
        $enquiry->update(['read' => true]);

        return Inertia::render('Admin/Messages/Show', [
            'message' => $enquiry->load(['replies', 'lead']),
            'lead' => $lead,
        ]);
    }

    public function update(Request $request, Enquiry $enquiry)
    {
        $enquiry->update($request->validate([
            'read' => 'boolean',
            'replied' => 'boolean',
            'custom_email' => 'nullable|email',
        ]));

        return back()->with('success', 'Message updated.');
    }

    public function reply(Request $request, Enquiry $enquiry, NotificationService $notifications, FileUploadService $uploads, LeadResolver $leads)
    {
        $data = $request->validate([
            'message' => 'required|string|max:10000',
            'sent_from' => 'required|email',
            'attachment' => 'nullable|file|max:10240',
        ]);
        $attachment = $request->hasFile('attachment')
            ? $uploads->store($request->file('attachment'), 'messages/attachments')
            : [];
        $sentTo = $enquiry->custom_email ?: ($enquiry->email ?: $enquiry->phone ?: '');

        $lead = DB::transaction(function () use ($data, $attachment, $enquiry, $leads, $sentTo): ?Lead {
            $lead = $leads->forLegacyEnquiry($enquiry);
            $sentAt = now();
            $reply = $enquiry->replies()->create([
                'message' => $data['message'],
                'sent_to' => $sentTo,
                'sent_from' => $data['sent_from'],
                'attachment_url' => $attachment['url'] ?? null,
                'attachment_name' => $attachment['name'] ?? null,
                'created_at' => $sentAt,
            ]);

            if ($lead) {
                LeadResponse::query()->create([
                    'lead_id' => $lead->id,
                    'enquiry_id' => $enquiry->id,
                    'reply_id' => $reply->id,
                    'message' => $reply->message,
                    'sent_to' => $reply->sent_to,
                    'sent_from' => $reply->sent_from,
                    'attachment_url' => $reply->attachment_url,
                    'attachment_name' => $reply->attachment_name,
                    'created_at' => $sentAt,
                ]);
            }

            $enquiry->update(['read' => true, 'replied' => true]);

            return $lead;
        });

        $notifications->enquiryReply($enquiry, $data['message'], $data['sent_from']);

        $message = filter_var($sentTo, FILTER_VALIDATE_EMAIL)
            ? 'Reply sent and added to the lead history.'
            : 'Reply recorded in the lead history. Contact the lead by phone using your usual channel.';

        return back()->with('success', $message);
    }

    public function destroy(Enquiry $enquiry)
    {
        $enquiry->delete();

        return redirect()->route('admin.messages.index')->with('success', 'Message deleted.');
    }
}
