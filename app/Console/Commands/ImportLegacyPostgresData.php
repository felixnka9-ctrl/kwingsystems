<?php

namespace App\Console\Commands;

use Carbon\Carbon;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use RuntimeException;

class ImportLegacyPostgresData extends Command
{
    protected $signature = 'kwings:import-legacy {file? : Path to the PostgreSQL export JSON}';

    protected $description = 'Import the legacy Kwings PostgreSQL export into MySQL';

    public function handle(): int
    {
        $file = $this->argument('file') ?: storage_path('app/private/legacy-postgres-export.json');

        if (! is_file($file)) {
            $this->error("Export file not found: {$file}");

            return self::FAILURE;
        }

        $payload = json_decode((string) file_get_contents($file), true, 512, JSON_THROW_ON_ERROR);
        $tables = $payload['tables'] ?? null;

        if (! is_array($tables)) {
            $this->error('The export does not contain a tables object.');

            return self::FAILURE;
        }

        foreach (['authors', 'tags', 'posts', 'users', 'job_posts', 'diaspora_projects'] as $table) {
            if (! Schema::hasTable($table)) {
                throw new RuntimeException("Required MySQL table is missing: {$table}");
            }
        }

        $counts = [];

        DB::transaction(function () use ($tables, &$counts): void {
            $counts['authors'] = $this->upsert('authors', $this->mapRows($tables['authors'] ?? [], [
                'id' => 'id',
                'name' => 'name',
                'avatar' => 'avatar',
                'bio' => 'bio',
            ]), ['id']);

            $counts['tags'] = $this->upsert('tags', $this->mapRows($tables['tags'] ?? [], [
                'id' => 'id',
                'name' => 'name',
            ]), ['id']);

            $counts['posts'] = $this->upsert('posts', $this->mapRows(
                $tables['posts'] ?? [],
                [
                    'id' => 'id',
                    'title' => 'title',
                    'slug' => 'slug',
                    'excerpt' => 'excerpt',
                    'status' => 'status',
                    'content' => 'content',
                    'cover_image' => 'coverImage',
                    'accent_color' => 'accentColor',
                    'reading_time' => 'readingTime',
                    'published_at' => 'publishedAt',
                    'created_at' => 'createdAt',
                    'updated_at' => 'updatedAt',
                    'author_id' => 'authorId',
                ],
                ['content'],
                ['published_at', 'created_at', 'updated_at'],
                [],
                ['content' => []],
            ), ['id']);

            $postTags = array_map(static fn (array $row): array => [
                'post_id' => (int) ($row['A'] ?? 0),
                'tag_id' => (int) ($row['B'] ?? 0),
            ], $tables['post_tag'] ?? []);
            $counts['post_tag'] = $postTags === [] ? 0 : DB::table('post_tag')->insertOrIgnore($postTags);

            $counts['projects'] = $this->upsert('projects', $this->mapRows(
                $tables['projects'] ?? [],
                [
                    'id' => 'id',
                    'title' => 'title',
                    'category' => 'category',
                    'location' => 'location',
                    'image' => 'image',
                    'gallery_images' => 'galleryImages',
                    'show_on_homepage' => 'showOnHomepage',
                    'sort_order' => 'sortOrder',
                    'description' => 'description',
                    'detailed_description' => 'detailedDescription',
                    'client' => 'client',
                    'year' => 'year',
                    'completion_date' => 'completionDate',
                    'size' => 'size',
                    'size_unit' => 'sizeUnit',
                    'status' => 'status',
                    'team' => 'team',
                    'created_at' => 'createdAt',
                    'updated_at' => 'updatedAt',
                ],
                ['gallery_images', 'team'],
                ['created_at', 'updated_at'],
                ['completion_date'],
                ['gallery_images' => []],
            ), ['id']);

            $counts['enquiries'] = $this->upsert('enquiries', $this->mapRows(
                $tables['enquiries'] ?? [],
                [
                    'id' => 'id',
                    'name' => 'name',
                    'email' => 'email',
                    'phone' => 'phone',
                    'project_type' => 'projectType',
                    'location' => 'location',
                    'budget' => 'budget',
                    'brief' => 'brief',
                    'country' => 'country',
                    'land_status' => 'landStatus',
                    'project_stage' => 'projectStage',
                    'preferred_contact' => 'preferredContact',
                    'best_time' => 'bestTime',
                    'read' => 'read',
                    'replied' => 'replied',
                    'custom_email' => 'customEmail',
                    'created_at' => 'createdAt',
                ],
                [],
                ['created_at'],
            ), ['id']);

            $counts['replies'] = $this->upsert('replies', $this->mapRows(
                $tables['replies'] ?? [],
                [
                    'id' => 'id',
                    'message' => 'message',
                    'sent_to' => 'sentTo',
                    'sent_from' => 'sentFrom',
                    'attachment_url' => 'attachmentUrl',
                    'attachment_name' => 'attachmentName',
                    'enquiry_id' => 'enquiryId',
                    'created_at' => 'createdAt',
                ],
                [],
                ['created_at'],
            ), ['id']);

            $counts['services'] = $this->upsert('services', $this->mapRows(
                $tables['services'] ?? [],
                [
                    'id' => 'id',
                    'title' => 'title',
                    'description' => 'description',
                    'image' => 'image',
                    'items' => 'items',
                    'sort_order' => 'sortOrder',
                    'created_at' => 'createdAt',
                ],
                ['items'],
                ['created_at'],
                [],
                ['items' => []],
            ), ['id']);

            $counts['teams'] = $this->upsert('teams', $this->mapRows(
                $tables['teams'] ?? [],
                [
                    'id' => 'id',
                    'name' => 'name',
                    'role' => 'role',
                    'image' => 'image',
                    'sort_order' => 'sortOrder',
                    'created_at' => 'createdAt',
                ],
                [],
                ['created_at'],
            ), ['id']);

            $counts['page_visits'] = $this->upsert('page_visits', $this->mapRows(
                $tables['page_visits'] ?? [],
                [
                    'id' => 'id',
                    'path' => 'path',
                    'created_at' => 'createdAt',
                ],
                [],
                ['created_at'],
            ), ['id']);

            $counts['testimonials'] = $this->upsert('testimonials', $this->mapRows(
                $tables['testimonials'] ?? [],
                [
                    'id' => 'id',
                    'name' => 'name',
                    'role' => 'role',
                    'content' => 'content',
                    'featured' => 'featured',
                    'created_at' => 'createdAt',
                    'updated_at' => 'updatedAt',
                ],
                [],
                ['created_at', 'updated_at'],
            ), ['id']);

            $counts['users'] = $this->upsert('users', $this->mapRows(
                $tables['users'] ?? [],
                [
                    'id' => 'id',
                    'name' => 'name',
                    'email' => 'email',
                    'password' => 'password',
                    'role' => 'role',
                    'created_at' => 'createdAt',
                    'updated_at' => 'updatedAt',
                ],
                [],
                ['created_at', 'updated_at'],
            ), ['id']);

            $counts['partners'] = $this->upsert('partners', $this->mapRows(
                $tables['partners'] ?? [],
                [
                    'id' => 'id',
                    'name' => 'name',
                    'logo_url' => 'logoUrl',
                    'sort_order' => 'order',
                    'created_at' => 'createdAt',
                    'updated_at' => 'updatedAt',
                ],
                [],
                ['created_at', 'updated_at'],
            ), ['id']);

            $counts['settings'] = $this->upsert('settings', $this->mapRows(
                $tables['settings'] ?? [],
                [
                    'id' => 'id',
                    'key' => 'key',
                    'value' => 'value',
                    'created_at' => 'createdAt',
                    'updated_at' => 'updatedAt',
                ],
                [],
                ['created_at', 'updated_at'],
            ), ['id']);

            $counts['job_posts'] = $this->upsert('job_posts', $this->mapRows(
                $tables['job_posts'] ?? [],
                [
                    'id' => 'id',
                    'public_id' => 'publicId',
                    'title' => 'title',
                    'department' => 'department',
                    'location' => 'location',
                    'employment_type' => 'employmentType',
                    'salary_range' => 'salaryRange',
                    'level' => 'level',
                    'education_requirements' => 'educationRequirements',
                    'experience_years' => 'experienceYears',
                    'summary' => 'summary',
                    'description' => 'description',
                    'requirements' => 'requirements',
                    'responsibilities' => 'responsibilities',
                    'questions' => 'questions',
                    'status' => 'status',
                    'published_at' => 'publishedAt',
                    'expires_at' => 'expiresAt',
                    'closed_at' => 'closedAt',
                    'created_at' => 'createdAt',
                    'updated_at' => 'updatedAt',
                ],
                ['education_requirements', 'requirements', 'responsibilities', 'questions'],
                ['published_at', 'expires_at', 'closed_at', 'created_at', 'updated_at'],
                [],
                [
                    'education_requirements' => [],
                    'requirements' => [],
                    'responsibilities' => [],
                    'questions' => [],
                ],
            ), ['id']);

            $counts['job_applications'] = $this->upsert('job_applications', $this->mapRows(
                $tables['job_applications'] ?? [],
                [
                    'id' => 'id',
                    'job_post_id' => 'jobPostId',
                    'name' => 'name',
                    'email' => 'email',
                    'phone' => 'phone',
                    'date_of_birth' => 'dateOfBirth',
                    'nationality' => 'nationality',
                    'address' => 'address',
                    'bio' => 'bio',
                    'education_background' => 'educationBackground',
                    'work_experience' => 'workExperience',
                    'years_experience' => 'yearsExperience',
                    'cover_letter' => 'coverLetter',
                    'consented_at' => 'consentedAt',
                    'answers' => 'answers',
                    'resume_url' => 'resumeUrl',
                    'resume_name' => 'resumeName',
                    'attachments' => 'attachments',
                    'status' => 'status',
                    'created_at' => 'createdAt',
                    'updated_at' => 'updatedAt',
                ],
                ['answers', 'attachments'],
                ['consented_at', 'created_at', 'updated_at'],
                [],
                ['answers' => []],
            ), ['id']);

            $counts['diaspora_projects'] = $this->upsert('diaspora_projects', $this->mapRows(
                $tables['diaspora_projects'] ?? [],
                [
                    'id' => 'id',
                    'access_code' => 'accessCode',
                    'client_name' => 'clientName',
                    'client_email' => 'clientEmail',
                    'title' => 'title',
                    'location' => 'location',
                    'category' => 'category',
                    'total_cost' => 'totalCost',
                    'spent_amount' => 'spentAmount',
                    'currency' => 'currency',
                    'agreed_completion' => 'agreedCompletion',
                    'status' => 'status',
                    'plan_details' => 'planDetails',
                    'design_files' => 'designFiles',
                    'team_members' => 'teamMembers',
                    'created_at' => 'createdAt',
                    'updated_at' => 'updatedAt',
                ],
                ['design_files', 'team_members'],
                ['created_at', 'updated_at'],
                ['agreed_completion'],
            ), ['id']);

            $counts['diaspora_updates'] = $this->upsert('diaspora_updates', $this->mapRows(
                $tables['diaspora_updates'] ?? [],
                [
                    'id' => 'id',
                    'diaspora_project_id' => 'diasporaProjectId',
                    'week_title' => 'weekTitle',
                    'update_date' => 'updateDate',
                    'stage_name' => 'stageName',
                    'progress_percent' => 'progressPercent',
                    'summary' => 'summary',
                    'spent_this_update' => 'spentThisUpdate',
                    'media_gallery' => 'mediaGallery',
                    'financial_docs' => 'financialDocs',
                    'created_at' => 'createdAt',
                    'updated_at' => 'updatedAt',
                ],
                ['media_gallery', 'financial_docs'],
                ['created_at', 'updated_at'],
                ['update_date'],
            ), ['id']);

            $counts['diaspora_comments'] = $this->upsert('diaspora_comments', $this->mapRows(
                $tables['diaspora_comments'] ?? [],
                [
                    'id' => 'id',
                    'diaspora_update_id' => 'diasporaUpdateId',
                    'author_name' => 'authorName',
                    'author_role' => 'authorRole',
                    'content' => 'content',
                    'created_at' => 'createdAt',
                ],
                [],
                ['created_at'],
            ), ['id']);
        });

        foreach (['authors', 'tags', 'posts'] as $table) {
            $this->syncAutoIncrement($table);
        }

        $this->info('Legacy PostgreSQL data imported into MySQL:');

        foreach ($counts as $table => $count) {
            $this->line(sprintf('  %-22s %d', $table, $count));
        }

        return self::SUCCESS;
    }

    private function mapRows(
        array $rows,
        array $mapping,
        array $jsonFields = [],
        array $dateTimeFields = [],
        array $dateFields = [],
        array $jsonDefaults = [],
    ): array {
        return array_map(function (array $source) use ($mapping, $jsonFields, $dateTimeFields, $dateFields, $jsonDefaults): array {
            $row = [];

            foreach ($mapping as $target => $sourceKey) {
                $row[$target] = $source[$sourceKey] ?? null;
            }

            foreach ($jsonFields as $field) {
                $row[$field] = $this->jsonValue($row[$field], $jsonDefaults[$field] ?? null);
            }

            foreach ($dateTimeFields as $field) {
                $row[$field] = $this->dateTimeValue($row[$field]);
            }

            foreach ($dateFields as $field) {
                $row[$field] = $this->dateValue($row[$field]);
            }

            return $row;
        }, $rows);
    }

    private function upsert(string $table, array $rows, array $uniqueBy): int
    {
        if ($rows === []) {
            return 0;
        }

        $columns = array_keys($rows[0]);
        $updateColumns = array_values(array_diff($columns, $uniqueBy));
        DB::table($table)->upsert($rows, $uniqueBy, $updateColumns);

        return count($rows);
    }

    private function jsonValue(mixed $value, mixed $default = null): ?string
    {
        if ($value === null) {
            $value = $default;

            if ($value === null) {
                return null;
            }
        }

        if (is_string($value)) {
            $decoded = json_decode($value, true);

            if (json_last_error() === JSON_ERROR_NONE) {
                $value = $decoded;
            }
        }

        return json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
    }

    private function dateTimeValue(mixed $value): ?string
    {
        return $value === null || $value === '' ? null : Carbon::parse($value)->format('Y-m-d H:i:s');
    }

    private function dateValue(mixed $value): ?string
    {
        return $value === null || $value === '' ? null : Carbon::parse($value)->format('Y-m-d');
    }

    private function syncAutoIncrement(string $table): void
    {
        $max = DB::table($table)->max('id');

        if ($max !== null) {
            DB::statement(sprintf('ALTER TABLE `%s` AUTO_INCREMENT = %d', $table, ((int) $max) + 1));
        }
    }
}
