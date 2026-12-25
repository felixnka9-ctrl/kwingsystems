<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('stored_media', function (Blueprint $table): void {
            $table->text('backup_url')->nullable()->after('data');
        });
    }

    public function down(): void
    {
        Schema::table('stored_media', function (Blueprint $table): void {
            $table->dropColumn('backup_url');
        });
    }
};
