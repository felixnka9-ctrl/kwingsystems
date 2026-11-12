<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $email = (string) env('DEMO_ADMIN_EMAIL', 'admin@kwings.test');
        $password = (string) env('DEMO_ADMIN_PASSWORD', 'KwingsLocalAdmin!2026');
        $role = UserRole::tryFrom((string) env('DEMO_ADMIN_ROLE', UserRole::SUPERADMIN->value)) ?? UserRole::SUPERADMIN;
        $admin = User::firstOrNew(['email' => $email]);

        $admin->id ??= (string) Str::uuid();
        $admin->name = (string) env('DEMO_ADMIN_NAME', 'Local Admin');
        $admin->role = $role;

        if (! $admin->exists || ! Hash::check($password, (string) $admin->password)) {
            $admin->password = $password;
        }

        $admin->save();
    }
}
