<?php
namespace App\Services;
use App\Models\Enquiry;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
class ContactSubmissionService
{
    public function __construct(private NotificationService $notifications) {}
    public function submit(array $data, string $source = 'website'): Enquiry
    {
        $data['id'] ??= (string) Str::uuid();
        $enquiry = DB::transaction(function () use ($data, $source): Enquiry {
            $lead = app(LeadResolver::class)->forEnquiry($data, $source);
            $data['lead_id'] = $lead?->id;

            return Enquiry::create($data);
        });

        $this->notifications->enquiryReceived($enquiry);
        return $enquiry;
    }
}
