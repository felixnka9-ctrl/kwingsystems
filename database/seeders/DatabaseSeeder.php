<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        \App\Models\User::firstOrCreate(
            ['email' => 'admin@kwingsystems.com'],
            ['id' => (string) \Illuminate\Support\Str::uuid(), 'name' => 'Kwing Administrator', 'password' => \Illuminate\Support\Facades\Hash::make('change-this-password'), 'role' => \App\Enums\UserRole::SUPERADMIN],
        );

        User::factory()->create([
            'name' => 'Test User',
            'email' => 'test@example.com',
        ]);
    }
}
