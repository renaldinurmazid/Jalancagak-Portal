<?php

namespace Database\Seeders;

use Database\Seeders\Concerns\SavesRows;
use Database\Seeders\Dummy\DummyNews;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class TaxonomySeeder extends Seeder
{
    use SavesRows;

    /** Sub-rubrik dan induknya. */
    private const CHILDREN = [
        'jawa-barat' => ['Transportasi', 'Budaya', 'Gaya Hidup', 'Kota', 'Layanan'],
        'ekonomi' => ['UMKM', 'Pertanian'],
        'teknologi' => ['Energi'],
        'wisata' => ['Perjalanan', 'Kuliner', 'Maritim'],
    ];

    /** Rubrik di luar menu, dipakai video dan album foto. */
    private const STANDALONE = ['Alam', 'Kegiatan', 'Sains', 'Tips', 'Literasi', 'Liputan Khusus', 'Redaksi'];

    /** Warna label tiap rubrik utama. */
    private const COLORS = [
        'jawa-barat' => '#1f3d2b',
        'nasional' => '#3b82f6',
        'ekonomi' => '#f57c00',
        'olahraga' => '#dc2626',
        'teknologi' => '#8b5cf6',
        'wisata' => '#1f3d2b',
        'pendidikan' => '#3b82f6',
        'lingkungan' => '#4b5563',
    ];

    public function run(): void
    {
        $this->contributors();
        $order = 0;

        foreach (DummyNews::SECTIONS as $slug => $name) {
            $parent = $this->save('categories', ['slug' => $slug], [
                'name' => $name,
                'description' => "Kumpulan berita terbaru seputar {$name}.",
                'show_in_menu' => true,
                'color' => self::COLORS[$slug],
                'sort_order' => ++$order,
            ]);

            foreach (self::CHILDREN[$slug] ?? [] as $index => $child) {
                $this->save('categories', ['slug' => Str::slug($child)], [
                    'name' => $child,
                    'parent_id' => $parent,
                    'color' => self::COLORS[$slug],
                    'sort_order' => $index + 1,
                ]);
            }
        }

        foreach (self::STANDALONE as $index => $name) {
            $this->save('categories', ['slug' => Str::slug($name)], [
                'name' => $name,
                // Setelah rubrik menu.
                'sort_order' => 100 + $index,
            ]);
        }

        $tags = DummyNews::all()->flatMap(fn (array $article): array => $article['tags'])->unique();

        foreach ($tags as $name) {
            $this->save('tags', ['slug' => Str::slug($name)], [
                'name' => $name,
                'description' => $name === 'Transportasi'
                    ? 'Kumpulan berita transportasi Jawa Barat: angkutan umum, jalur baru, tiket terpadu, dan layanan perjalanan.'
                    : "Kumpulan berita dengan tag {$name} dari seluruh Jawa Barat.",
            ]);
        }
    }

    /** Kontributor penanggung jawab beberapa wilayah. */
    private function contributors(): void
    {
        $users = DB::table('users')->pluck('id', 'email');

        foreach (['Subang' => 'reporter', 'Bandung' => 'contributor', 'Bogor' => 'contributor'] as $region => $role) {
            DB::table('regions')->where('name', $region)->update([
                'contributor_id' => $users[UserSeeder::ACCOUNTS[$role][1]] ?? null,
            ]);
        }
    }
}
