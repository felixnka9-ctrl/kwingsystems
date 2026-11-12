<?php
namespace App\Services;
use App\Models\Enquiry;
use Illuminate\Support\Str;
class ContactSubmissionService
{
    public function __construct(private NotificationService $notifications) {}
    public function submit(array $data): Enquiry
    {
        $data['id'] ??= (string) Str::uuid();
        $enquiry = Enquiry::create($data);
        $this->notifications->enquiryReceived($enquiry);
        return $enquiry;
    }
}
