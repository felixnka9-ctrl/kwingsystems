<?php

namespace App\Notifications;

use App\Models\User;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class AdminAccountInvitation extends Notification
{
    public function __construct(private readonly string $setupUrl) {}

    /** @return array<int, string> */
    public function via(User $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(User $notifiable): MailMessage
    {
        $expiryMinutes = (int) config('auth.passwords.'.config('auth.defaults.passwords').'.expire', 60);

        return (new MailMessage)
            ->subject('Set up your Kwing Systems admin account')
            ->greeting('Hello '.$notifiable->name.',')
            ->line('An administrator created a Kwing Systems admin account for you.')
            ->line('Sign-in email: '.$notifiable->email)
            ->line('Your assigned role: '.($notifiable->role?->value ?? $notifiable->role))
            ->line('Use the secure link below to choose your password. This link expires in '.$expiryMinutes.' minutes.')
            ->action('Set your password', $this->setupUrl)
            ->line('After setting your password, sign in at '.route('login').'.')
            ->line('If you were not expecting this account, you can ignore this email.');
    }
}
