<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('diaspora_projects', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('access_code', 5)->unique();
            $table->string('client_name');
            $table->string('client_email');
            $table->string('title');
            $table->string('location');
            $table->string('category')->default('Residential Villa');
            $table->decimal('total_cost', 15, 2)->default(0);
            $table->decimal('spent_amount', 15, 2)->default(0);
            $table->string('currency', 3)->default('USD');
            $table->date('agreed_completion')->nullable();
            $table->string('status')->default('Active')->index();
            $table->longText('plan_details')->nullable();
            $table->json('design_files')->nullable();
            $table->json('team_members')->nullable();
            $table->timestamps();
        });

        Schema::create('diaspora_updates', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('diaspora_project_id');
            $table->foreign('diaspora_project_id')->references('id')->on('diaspora_projects')->cascadeOnDelete();
            $table->string('week_title');
            $table->date('update_date')->useCurrent();
            $table->string('stage_name')->nullable();
            $table->unsignedTinyInteger('progress_percent')->default(0);
            $table->longText('summary');
            $table->decimal('spent_this_update', 15, 2)->nullable();
            $table->json('media_gallery')->nullable();
            $table->json('financial_docs')->nullable();
            $table->timestamps();
        });

        Schema::create('diaspora_comments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('diaspora_update_id');
            $table->foreign('diaspora_update_id')->references('id')->on('diaspora_updates')->cascadeOnDelete();
            $table->string('author_name');
            $table->string('author_role')->default('CLIENT');
            $table->text('content');
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('diaspora_comments');
        Schema::dropIfExists('diaspora_updates');
        Schema::dropIfExists('diaspora_projects');
    }
};
