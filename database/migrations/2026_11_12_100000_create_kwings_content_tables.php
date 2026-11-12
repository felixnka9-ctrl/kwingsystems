<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('authors', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->string('avatar')->nullable();
            $table->text('bio')->nullable();
        });

        Schema::create('tags', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
        });

        Schema::create('posts', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('excerpt')->nullable();
            $table->string('status')->default('DRAFT')->index();
            $table->json('content');
            $table->string('cover_image')->nullable();
            $table->string('accent_color', 20)->default('#B23A48');
            $table->unsignedInteger('reading_time')->default(1);
            $table->timestamp('published_at')->nullable()->index();
            $table->foreignId('author_id')->constrained('authors');
            $table->timestamps();
        });

        Schema::create('post_tag', function (Blueprint $table) {
            $table->foreignId('post_id')->constrained('posts')->cascadeOnDelete();
            $table->foreignId('tag_id')->constrained('tags')->cascadeOnDelete();
            $table->primary(['post_id', 'tag_id']);
        });

        Schema::create('projects', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('title');
            $table->string('category');
            $table->string('location');
            $table->string('image');
            $table->json('gallery_images');
            $table->boolean('show_on_homepage')->default(false)->index();
            $table->integer('sort_order')->default(0)->index();
            $table->text('description')->nullable();
            $table->longText('detailed_description')->nullable();
            $table->string('client')->nullable();
            $table->unsignedSmallInteger('year')->nullable();
            $table->date('completion_date')->nullable();
            $table->unsignedInteger('size')->nullable();
            $table->string('size_unit')->nullable();
            $table->string('status')->nullable();
            $table->json('team')->nullable();
            $table->timestamps();
        });

        Schema::create('enquiries', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name');
            $table->string('email')->index();
            $table->string('phone')->nullable();
            $table->string('project_type');
            $table->string('location')->nullable();
            $table->string('budget')->nullable();
            $table->longText('brief');
            $table->string('country')->nullable();
            $table->string('land_status')->nullable();
            $table->string('project_stage')->nullable();
            $table->string('preferred_contact')->nullable();
            $table->string('best_time')->nullable();
            $table->boolean('read')->default(false)->index();
            $table->boolean('replied')->default(false)->index();
            $table->string('custom_email')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('replies', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->longText('message');
            $table->string('sent_to');
            $table->string('sent_from');
            $table->string('attachment_url')->nullable();
            $table->string('attachment_name')->nullable();
            $table->uuid('enquiry_id');
            $table->foreign('enquiry_id')->references('id')->on('enquiries')->cascadeOnDelete();
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('services', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('title');
            $table->text('description');
            $table->string('image');
            $table->json('items');
            $table->integer('sort_order')->default(0)->index();
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('teams', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name');
            $table->string('role');
            $table->string('image')->nullable();
            $table->integer('sort_order')->default(0)->index();
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('page_visits', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('path')->index();
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('testimonials', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name');
            $table->string('role')->nullable();
            $table->text('content');
            $table->boolean('featured')->default(false)->index();
            $table->timestamps();
        });

        Schema::create('partners', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name');
            $table->string('logo_url')->nullable();
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('settings', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('key')->unique();
            $table->text('value');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('settings');
        Schema::dropIfExists('partners');
        Schema::dropIfExists('testimonials');
        Schema::dropIfExists('page_visits');
        Schema::dropIfExists('teams');
        Schema::dropIfExists('services');
        Schema::dropIfExists('replies');
        Schema::dropIfExists('enquiries');
        Schema::dropIfExists('projects');
        Schema::dropIfExists('post_tag');
        Schema::dropIfExists('posts');
        Schema::dropIfExists('tags');
        Schema::dropIfExists('authors');
    }
};
