<?php

namespace App\Services;

use App\Models\Enquiry;
use App\Models\Lead;
use Illuminate\Database\QueryException;
use Illuminate\Support\Str;

class LeadResolver
{
    public function forEnquiry(array $data, string $source = 'website'): ?Lead
    {
        $email = trim((string) ($data['email'] ?? ''));
        $emailNormalized = $email !== '' ? Str::lower($email) : null;
        $phone = trim((string) ($data['phone'] ?? ''));
        $phoneNormalized = $this->normalizePhone($phone);

        $name = trim((string) ($data['name'] ?? ''));
        if (! $emailNormalized && ! $phoneNormalized && $name === '') {
            return null;
        }

        $lead = $emailNormalized
            ? Lead::query()->where('email_normalized', $emailNormalized)->first()
            : null;

        if (! $lead && $phoneNormalized) {
            $lead = Lead::query()->where('phone_normalized', $phoneNormalized)->first();
        }

        if (! $lead) {
            try {
                return Lead::query()->create([
                    'name' => $name ?: null,
                    'email' => $email ?: null,
                    'email_normalized' => $emailNormalized,
                    'phone' => $phone ?: null,
                    'phone_normalized' => $phoneNormalized,
                    'status' => 'NEW',
                    'source' => $source,
                ]);
            } catch (QueryException $exception) {
                $lead = $emailNormalized
                    ? Lead::query()->where('email_normalized', $emailNormalized)->first()
                    : null;
                if (! $lead && $phoneNormalized) {
                    $lead = Lead::query()->where('phone_normalized', $phoneNormalized)->first();
                }

                if (! $lead) {
                    throw $exception;
                }

                return $lead;
            }
        }

        $updates = [];
        foreach (['name', 'email', 'phone'] as $field) {
            $value = trim((string) ($data[$field] ?? ''));
            if (empty($lead->{$field}) && $value !== '') {
                $updates[$field] = $value;
            }
        }
        if (! $lead->email_normalized && $emailNormalized) {
            $updates['email_normalized'] = $emailNormalized;
        }
        if (! $lead->phone_normalized && $phoneNormalized) {
            $updates['phone_normalized'] = $phoneNormalized;
        }

        if ($updates) {
            try {
                $lead->update($updates);
            } catch (QueryException $exception) {
                $emailLead = $emailNormalized
                    ? Lead::query()->where('email_normalized', $emailNormalized)->first()
                    : null;
                $emailLead ??= $phoneNormalized
                    ? Lead::query()->where('phone_normalized', $phoneNormalized)->first()
                    : null;

                if (! $emailLead) {
                    throw $exception;
                }

                return $emailLead;
            }
        }

        return $lead;
    }

    public function forLegacyEnquiry(Enquiry $enquiry): ?Lead
    {
        if ($enquiry->lead) {
            return $enquiry->lead;
        }

        $lead = $this->forEnquiry($enquiry->only(['name', 'email', 'phone']), $enquiry->project_type ?: 'website');

        if ($lead) {
            $enquiry->forceFill(['lead_id' => $lead->id])->save();
        }

        return $lead;
    }

    private function normalizePhone(string $phone): ?string
    {
        $digits = preg_replace('/\D+/', '', $phone) ?? '';

        return $digits !== '' ? $digits : null;
    }
}
