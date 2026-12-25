<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('job_posts', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('public_id')->unique();
            $table->string('title');
            $table->string('department');
            $table->string('location');
            $table->string('employment_type');
            $table->string('salary_range')->nullable();
            $table->string('level')->default('MID_LEVEL');
            $table->json('education_requirements');
            $table->string('experience_years')->nullable();
            $table->text('summary');
            $table->longText('description');
            $table->json('requirements');
            $table->json('responsibilities');
            $table->json('questions');
            $table->string('status')->default('DRAFT');
            $table->timestamp('published_at')->nullable();
            $table->timestamp('expires_at');
            $table->timestamp('closed_at')->nullable();
            $table->timestamps();
            $table->index(['status', 'expires_at', 'closed_at']);
        });

        Schema::create('job_applications', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('job_post_id');
            $table->foreign('job_post_id')->references('id')->on('job_posts')->cascadeOnDelete();
            $table->string('name');
            $table->string('email');
            $table->string('phone');
            $table->string('date_of_birth')->nullable();
            $table->string('nationality')->nullable();
            $table->string('address')->nullable();
            $table->text('bio')->nullable();
            $table->text('education_background')->nullable();
            $table->text('work_experience')->nullable();
            $table->string('years_experience')->nullable();
            $table->longText('cover_letter');
            $table->timestamp('consented_at')->useCurrent();
            $table->json('answers');
            $table->string('resume_url');
            $table->string('resume_name');
            $table->json('attachments')->nullable();
            $table->string('status')->default('NEW')->index();
            $table->timestamps();
            $table->unique(['job_post_id', 'email']);
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('job_applications');
        Schema::dropIfExists('job_posts');
    }
};
