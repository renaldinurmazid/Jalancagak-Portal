<?php

namespace Database\Seeders;

use App\Models\Article;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function (): void {
            // Data acuan: aman untuk semua lingkungan.
            $this->call(RegionSeeder::class);

            if (app()->isProduction()) {
                $this->command->warn('Data dummy dilewati pada lingkungan production.');

                return;
            }

            // Data contoh tidak boleh bercampur atau menimpa konten asli.
            if (Article::withTrashed()->whereNotIn('slug', ArticleSeeder::slugs())->exists()) {
                $this->command?->warn('Sudah ada berita asli, jadi data dummy dilewati.');

                return;
            }

            // Urutan mengikuti ketergantungan antar tabel.
            $this->call([
                UserSeeder::class,
                MediaSeeder::class,
                TaxonomySeeder::class,
                ArticleSeeder::class,
                GallerySeeder::class,
                SiteContentSeeder::class,
                InboxSeeder::class,
            ]);
        });
    }
}
