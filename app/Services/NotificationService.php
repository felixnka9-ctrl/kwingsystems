<?php
namespace App\Services;
use App\Models\Enquiry;
use App\Models\JobApplication;
use App\Models\Setting;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
class NotificationService
{
    public function enquiryReceived(Enquiry $enquiry): void
    {
        $to = $this->notificationRecipient();
        if (! $to) return;
        $this->send($to, 'New Kwing Systems enquiry', "New enquiry from {$enquiry->name} ({$enquiry->email})\n\n{$enquiry->brief}");
    }
    public function enquiryReply(Enquiry $enquiry, string $message, string $from): void
    {
        $recipient = $enquiry->custom_email ?: $enquiry->email;
        if (filter_var($recipient, FILTER_VALIDATE_EMAIL)) {
            $this->send($recipient, 'Reply from Kwing Systems', $message, $from);
        }
    }
    public function applicationReceived(JobApplication $application): void
    {
        $to = $this->notificationRecipient();
        if (! $to) return;
        $this->send($to, 'New career application', "New career application from {$application->name} for {$application->jobPost?->title}");
    }
    private function send(string $to, string $subject, string $body, ?string $from = null): void
    {
        $from ??= config('mail.from.address');
        $key = env('RESEND_API_KEY');
        if ($key) {
            try {
                $response = Http::withToken($key)->post('https://api.resend.com/emails', ['from'=>$from, 'to'=>[$to], 'subject'=>$subject, 'text'=>$body]);
                if ($response->successful()) return;
            } catch (\Throwable) { }
        }
        Mail::raw($body, fn ($m) => $m->to($to)->from($from)->subject($subject));
    }

    private function notificationRecipient(): string
    {
        return (string) (Setting::query()->where('key', 'notificationEmail')->value('value') ?: config('mail.from.address', ''));
    }
}
