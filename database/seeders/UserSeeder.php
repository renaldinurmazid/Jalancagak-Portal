<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use RuntimeException;

/** Akun CMS untuk pengembangan. Kata sandinya diketahui umum. */
class UserSeeder extends Seeder
{
    public const ACCOUNTS = [
        'admin' => ['Admin Redaksi', 'admin@jalancagak.test'],
        'editor' => ['Redaktur', 'redaktur@jalancagak.test'],
        'reporter' => ['Reporter', 'reporter@jalancagak.test'],
        'contributor' => ['Kontributor', 'kontributor@jalancagak.test'],
    ];

    public function run(): void
    {
        if (app()->isProduction()) {
            throw new RuntimeException('Akun dummy tidak boleh dibuat di production.');
        }

        foreach (self::ACCOUNTS as $role => [$name, $email]) {
            // Kata sandi hanya diisi saat akun dibuat, tidak ditimpa.
            DB::table('users')->updateOrInsert(['email' => $email], fn (bool $exists): array => [
                'name' => $name,
                'role' => $role,
                'is_active' => true,
                'updated_at' => now(),
                ...($exists ? [] : [
                    'password' => Hash::make('password'),
                    'email_verified_at' => now(),
                    'created_at' => now(),
                ]),
            ]);
        }
    }
}
