<?php
namespace App\Services;
use App\Models\Enquiry;
use App\Models\JobApplication;
use App\Models\Setting;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Mail;
class NotificationService
{
    public function enquiryReceived(Enquiry $enquiry): void
    {
        $recipients = $this->notificationRecipients();
        if (! $recipients) return;

        $isDiaspora = Str::startsWith(Str::lower((string) $enquiry->project_type), 'diaspora');
        $type = $isDiaspora
            ? 'Diaspora — '.Str::headline(Str::replace('-', ' ', Str::after($enquiry->project_type, 'diaspora-')))
            : Str::headline(Str::replace(['-', '_'], ' ', (string) $enquiry->project_type));

        $details = [
            'New website enquiry received',
            '',
            'Enquiry type: '.$type,
            'Diaspora enquiry: '.($isDiaspora ? 'Yes' : 'No'),
            'Reference: '.$enquiry->id,
            'Submitted: '.$enquiry->created_at?->toDateTimeString(),
            '',
            'Contact details',
            'Name: '.($enquiry->name ?: 'Not provided'),
            'Email: '.($enquiry->email ?: 'Not provided'),
            'Phone: '.($enquiry->phone ?: 'Not provided'),
            '',
            'Project details',
            'Project type: '.($enquiry->project_type ?: 'Not provided'),
            'Location: '.($enquiry->location ?: 'Not provided'),
            'Country: '.($enquiry->country ?: 'Not provided'),
            'Budget: '.($enquiry->budget ?: 'Not provided'),
            'Land status: '.($enquiry->land_status ?: 'Not provided'),
            'Project stage: '.($enquiry->project_stage ?: 'Not provided'),
            'Preferred contact: '.($enquiry->preferred_contact ?: 'Not provided'),
            'Best time to contact: '.($enquiry->best_time ?: 'Not provided'),
            '',
            'Enquiry details',
            $enquiry->brief ?: 'No enquiry details were provided.',
        ];

        $subject = $isDiaspora ? 'New diaspora enquiry' : 'New website enquiry';
        $this->send($recipients, $subject, implode("\n", $details));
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
        $recipients = $this->notificationRecipients();
        if (! $recipients) return;
        $this->send($recipients, 'New career application', "New career application from {$application->name} for {$application->jobPost?->title}");
    }
    private function send(string|array $to, string $subject, string $body, ?string $from = null): void
    {
        $from ??= config('mail.from.address');
        $recipients = is_array($to) ? array_values($to) : [$to];
        $primaryRecipient = array_shift($recipients);

        Mail::raw($body, function ($message) use ($primaryRecipient, $recipients, $from, $subject): void {
            $message->to($primaryRecipient)->from($from)->subject($subject);
            if ($recipients) {
                $message->bcc($recipients);
            }
        });
    }

    private function notificationRecipients(): array
    {
        $saved = Setting::query()->where('key', 'notificationEmail')->value('value');
        $configured = $saved ?: env('ADMIN_NOTIFICATION_EMAIL', config('mail.from.address', ''));
        $recipients = preg_split('/[,;\s]+/', (string) $configured, -1, PREG_SPLIT_NO_EMPTY) ?: [];

        return array_values(array_unique(array_filter(
            array_map(static fn (string $email): string => Str::lower(trim($email)), $recipients),
            static fn (string $email): bool => (bool) filter_var($email, FILTER_VALIDATE_EMAIL),
        )));
    }
}
