<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('leads', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name')->nullable();
            $table->string('email')->nullable();
            $table->string('email_normalized')->nullable()->index();
            $table->string('phone')->nullable();
            $table->string('phone_normalized')->nullable()->index();
            $table->string('status', 30)->default('NEW')->index();
            $table->string('source', 120)->default('website')->index();
            $table->timestamps();
        });

        Schema::table('enquiries', function (Blueprint $table) {
            $table->uuid('lead_id')->nullable()->index();
            $table->foreign('lead_id')->references('id')->on('leads')->nullOnDelete();
        });

        Schema::create('lead_responses', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('lead_id')->index();
            $table->uuid('enquiry_id')->nullable()->index();
            $table->uuid('reply_id')->nullable()->unique();
            $table->longText('message');
            $table->string('sent_to');
            $table->string('sent_from');
            $table->string('attachment_url')->nullable();
            $table->string('attachment_name')->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->foreign('lead_id')->references('id')->on('leads')->cascadeOnDelete();
            $table->foreign('enquiry_id')->references('id')->on('enquiries')->nullOnDelete();
            $table->foreign('reply_id')->references('id')->on('replies')->nullOnDelete();
        });

        $this->backfillLeadsAndResponses();
    }

    private function backfillLeadsAndResponses(): void
    {
        DB::table('enquiries')->orderBy('created_at')->orderBy('id')->chunk(250, function ($enquiries): void {
            foreach ($enquiries as $enquiry) {
                $email = trim((string) ($enquiry->email ?? ''));
                $emailNormalized = $email !== '' ? Str::lower($email) : null;
                $phone = trim((string) ($enquiry->phone ?? ''));
                $phoneNormalized = preg_replace('/\D+/', '', $phone) ?: null;
                $name = trim((string) ($enquiry->name ?? ''));

                if (! $emailNormalized && ! $phoneNormalized && $name === '') {
                    continue;
                }

                $leadQuery = DB::table('leads');
                if ($emailNormalized) {
                    $leadQuery->where('email_normalized', $emailNormalized);
                } else {
                    $leadQuery->where('phone_normalized', $phoneNormalized);
                }
                $lead = $leadQuery->first();

                if (! $lead && $phoneNormalized) {
                    $lead = DB::table('leads')->where('phone_normalized', $phoneNormalized)->first();
                }

                $now = now();
                if (! $lead) {
                    $leadId = (string) Str::uuid();
                    DB::table('leads')->insert([
                        'id' => $leadId,
                        'name' => $name ?: null,
                        'email' => $email ?: null,
                        'email_normalized' => $emailNormalized,
                        'phone' => $phone ?: null,
                        'phone_normalized' => $phoneNormalized,
                        'status' => 'NEW',
                        'source' => $enquiry->project_type ?: 'website',
                        'created_at' => $enquiry->created_at ?? $now,
                        'updated_at' => $now,
                    ]);
                } else {
                    $leadId = $lead->id;
                    DB::table('leads')->where('id', $leadId)->update([
                        'name' => $lead->name ?: ($name ?: null),
                        'email' => $lead->email ?: ($email ?: null),
                        'email_normalized' => $lead->email_normalized ?: $emailNormalized,
                        'phone' => $lead->phone ?: ($phone ?: null),
                        'phone_normalized' => $lead->phone_normalized ?: $phoneNormalized,
                        'updated_at' => $now,
                    ]);
                }

                DB::table('enquiries')->where('id', $enquiry->id)->update(['lead_id' => $leadId]);
            }
        });

        DB::table('replies')->orderBy('created_at')->orderBy('id')->chunk(250, function ($replies): void {
            foreach ($replies as $reply) {
                $enquiry = DB::table('enquiries')->where('id', $reply->enquiry_id)->first();
                if (! $enquiry?->lead_id) {
                    continue;
                }

                DB::table('lead_responses')->insert([
                    'id' => (string) Str::uuid(),
                    'lead_id' => $enquiry->lead_id,
                    'enquiry_id' => $enquiry->id,
                    'reply_id' => $reply->id,
                    'message' => $reply->message,
                    'sent_to' => $reply->sent_to,
                    'sent_from' => $reply->sent_from,
                    'attachment_url' => $reply->attachment_url,
                    'attachment_name' => $reply->attachment_name,
                    'created_at' => $reply->created_at ?? now(),
                ]);
            }
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lead_responses');
        Schema::table('enquiries', function (Blueprint $table) {
            $table->dropForeign(['lead_id']);
            $table->dropIndex(['lead_id']);
            $table->dropColumn('lead_id');
        });
        Schema::dropIfExists('leads');
    }
};
