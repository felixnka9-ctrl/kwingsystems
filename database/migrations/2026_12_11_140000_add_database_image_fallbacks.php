<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('stored_media', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('folder', 120)->nullable()->index();
            $table->string('original_name')->nullable();
            $table->string('mime_type', 120);
            $table->unsignedBigInteger('size')->default(0);
            $table->binary('data');
            $table->timestamps();
        });

        $this->upgradeToLongBlob('stored_media', 'data', false);

        Schema::table('projects', function (Blueprint $table) {
            $table->string('image')->nullable()->change();
            $table->binary('image_data')->nullable()->after('image');
            $table->string('image_mime', 120)->nullable()->after('image_data');
        });
        $this->upgradeToLongBlob('projects', 'image_data', true);

        Schema::table('services', function (Blueprint $table) {
            $table->string('image')->nullable()->change();
            $table->binary('image_data')->nullable()->after('image');
            $table->string('image_mime', 120)->nullable()->after('image_data');
        });
        $this->upgradeToLongBlob('services', 'image_data', true);

        Schema::table('teams', function (Blueprint $table) {
            $table->binary('image_data')->nullable()->after('image');
            $table->string('image_mime', 120)->nullable()->after('image_data');
        });
        $this->upgradeToLongBlob('teams', 'image_data', true);

        Schema::table('partners', function (Blueprint $table) {
            $table->binary('logo_data')->nullable()->after('logo_url');
            $table->string('logo_mime', 120)->nullable()->after('logo_data');
        });
        $this->upgradeToLongBlob('partners', 'logo_data', true);

        Schema::table('posts', function (Blueprint $table) {
            $table->binary('cover_image_data')->nullable()->after('cover_image');
            $table->string('cover_image_mime', 120)->nullable()->after('cover_image_data');
        });
        $this->upgradeToLongBlob('posts', 'cover_image_data', true);

        Schema::table('authors', function (Blueprint $table) {
            $table->binary('avatar_data')->nullable()->after('avatar');
            $table->string('avatar_mime', 120)->nullable()->after('avatar_data');
        });
        $this->upgradeToLongBlob('authors', 'avatar_data', true);
    }

    public function down(): void
    {
        Schema::table('authors', function (Blueprint $table) {
            $table->dropColumn(['avatar_data', 'avatar_mime']);
        });

        Schema::table('posts', function (Blueprint $table) {
            $table->dropColumn(['cover_image_data', 'cover_image_mime']);
        });

        Schema::table('partners', function (Blueprint $table) {
            $table->dropColumn(['logo_data', 'logo_mime']);
        });

        Schema::table('teams', function (Blueprint $table) {
            $table->dropColumn(['image_data', 'image_mime']);
        });

        Schema::table('services', function (Blueprint $table) {
            $table->dropColumn(['image_data', 'image_mime']);
        });

        Schema::table('projects', function (Blueprint $table) {
            $table->dropColumn(['image_data', 'image_mime']);
        });

        Schema::dropIfExists('stored_media');
    }

    private function upgradeToLongBlob(string $table, string $column, bool $nullable): void
    {
        if (DB::getDriverName() !== 'mysql') {
            return;
        }

        $nullSql = $nullable ? 'NULL' : 'NOT NULL';
        DB::statement("ALTER TABLE `{$table}` MODIFY `{$column}` LONGBLOB {$nullSql}");
    }
};
