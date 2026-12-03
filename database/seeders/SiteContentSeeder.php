<?php

namespace Database\Seeders;

use Database\Seeders\Concerns\SavesRows;
use Database\Seeders\Dummy\DummyPages;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class SiteContentSeeder extends Seeder
{
    use SavesRows;

    public function run(): void
    {
        $this->pages();
        $this->team();
        $this->settings();
        $this->ticker();
        $this->advertisements();
    }

    private function pages(): void
    {
        $documents = [
            'pedoman-media-siber' => DummyPages::guidelines(),
            'disclaimer' => DummyPages::disclaimer(),
            'kebijakan-privasi' => DummyPages::privacy(),
        ];

        foreach ($documents as $slug => $document) {
            $content = '';

            foreach ($document['sections'] as $section) {
                $content .= '<h2>'.e($section['title']).'</h2>';

                foreach ($section['paragraphs'] as $paragraph) {
                    $content .= '<p>'.e($paragraph).'</p>';
                }

                if ($section['bullets'] !== []) {
                    $content .= '<ul>'.implode('', array_map(
                        fn (string $bullet): string => '<li>'.e($bullet).'</li>',
                        $section['bullets'],
                    )).'</ul>';
                }
            }

            $this->save('pages', ['slug' => $slug], [
                'title' => $document['title'],
                'description' => $document['description'],
                'notice' => $document['notice'],
                'content' => $content,
            ]);
        }

        $this->save('pages', ['slug' => 'kontak-kami'], [
            'title' => 'Kontak Kami',
            'description' => 'Hubungi redaksi untuk informasi liputan, hak jawab, koreksi, atau kerja sama.',
            'content' => '<p>Isi formulir pada halaman ini atau kirim email ke redaksi@jalancagak.com. Kami membalas pada hari kerja.</p>',
        ]);

        $this->save('pages', ['slug' => 'tentang-kami'], [
            'title' => 'Tentang Kami',
            'description' => 'Mengenal jalancagak.com: arah, karakter, dan nilai yang kami pegang.',
            'content' => '<h2>Siapa Kami</h2>'
                .'<p>jalancagak.com adalah portal berita yang menyajikan informasi terkini seputar Jawa Barat, dengan cepat, akurat dan terpercaya.</p>'
                .'<p>Setiap laporan melewati proses verifikasi dan penyuntingan. Ketika terjadi kekeliruan, kami memperbaikinya secara terbuka dan menyediakan ruang hak jawab.</p>',
        ]);
    }

    private function team(): void
    {
        $levels = ['leader' => 'leaders', 'editor' => 'editors', 'staff' => 'staff'];
        $team = DummyPages::editorialTeam();

        foreach ($levels as $level => $group) {
            foreach ($team[$group] as $index => $member) {
                $this->save('team_members', ['position' => $member['role']], [
                    'name' => $member['name'],
                    'level' => $level,
                    'email' => $member['email'],
                    'sort_order' => $index + 1,
                ]);
            }
        }
    }

    private function settings(): void
    {
        $settings = [
            'site' => [
                'name' => 'jalancagak.com',
                'tagline' => 'Berita Jawa Barat, Lebih Dekat',
                'description' => 'jalancagak.com adalah portal berita yang menyajikan informasi terkini seputar Jawa Barat, dengan cepat, akurat dan terpercaya.',
            ],
            'contact' => [
                'address' => 'Jl. Contoh Raya No. 10, Jalancagak, Subang, Jawa Barat',
                'emails' => ['redaksi@jalancagak.com', 'iklan@jalancagak.com'],
                'phone' => '(0260) 0000 1234',
                'hours' => 'Senin–Jumat, 09.00–17.00 WIB',
            ],
            'social' => ['facebook' => null, 'x' => null, 'instagram' => null, 'youtube' => null],
            'publisher' => ['name' => '[Nama badan hukum penerbit]'],
            'seo' => ['title' => 'jalancagak.com — Berita Jawa Barat', 'description' => 'Portal berita Jawa Barat yang cepat, akurat, dan terpercaya.'],
            'preferences' => ['comment_moderation' => true, 'newsletter_form' => true, 'maintenance' => false],
            'branding' => ['logo_light' => null, 'logo_dark' => null, 'favicon' => null],
            'newsletter' => ['sender_name' => 'Redaksi jalancagak.com', 'sender_email' => 'redaksi@jalancagak.com'],
            'about' => [
                'vision' => 'Menjadi rujukan berita Jawa Barat yang tepercaya dan dekat dengan pembacanya.',
                'missions' => [
                    'Menyajikan fakta yang terverifikasi dan berimbang.',
                    'Memberi ruang bagi cerita dari seluruh daerah Jawa Barat.',
                    'Membangun literasi digital pembaca.',
                ],
                'stats' => [
                    ['value' => '20XX', 'label' => 'Tahun berdiri'],
                    ['value' => '00', 'label' => 'Jurnalis dan editor'],
                    ['value' => '27', 'label' => 'Kabupaten/kota di Jawa Barat'],
                    ['value' => '00 rb', 'label' => 'Pembaca bulanan'],
                ],
            ],
        ];

        foreach ($settings as $key => $value) {
            DB::table('settings')->upsert([[
                'key' => $key,
                'value' => json_encode($value, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE),
                'created_at' => now(),
                'updated_at' => now(),
            ]], ['key'], ['value', 'updated_at']);
        }
    }

    private function ticker(): void
    {
        // [teks, slug berita, aktif]
        $tickers = [
            ['Jalur wisata Lembang diperkirakan ramai menjelang libur akhir tahun', 'jadwal-libur-akhir-tahun-dan-tips-wisata-lembang', true],
            ['Uji coba kereta Bandung Raya membuka pendaftaran', 'uji-coba-kereta-bandung-raya-dimulai', true],
            ['Perpustakaan daerah kini buka sampai malam', 'perpustakaan-daerah-di-sumedang-perpanjang-jam-layanan', true],
            ['Pendaftaran beasiswa vokasi segera ditutup', 'beasiswa-vokasi-dibuka', false],
        ];

        foreach ($tickers as $index => [$title, $slug, $active]) {
            $this->save('tickers', ['title' => $title], [
                'article_id' => DB::table('articles')->where('slug', $slug)->value('id'),
                'is_active' => $active,
                'sort_order' => $index + 1,
            ]);
        }
    }

    private function advertisements(): void
    {
        // Contoh lama tanpa materi diganti dengan contoh bergambar.
        DB::table('advertisements')->where('title', 'like', 'Ruang Iklan%')->whereNull('media_id')->delete();

        $media = DB::table('media')->pluck('id', 'file_name');

        // [slot, nama, gambar, tayang, klik, mulai (hari lalu), berakhir (hari lagi), aktif]
        $ads = [
            ['header', 'Banner Utama', 'kota-malam', 96400, 1542, 1, 30, true],
            ['sidebar', 'Promo Kuliner', 'kuliner', 52800, 898, 1, 14, true],
            ['in_article', 'Paket Wisata', 'pantai', 24600, 369, 11, 19, true],
            ['footer', 'Panel Surya', 'panel-surya', 10400, 138, 16, 14, true],
            ['sidebar_bottom', 'Pameran Buku', 'buku', 0, 0, 60, -40, false],
        ];

        foreach ($ads as $index => [$placement, $title, $image, $impressions, $clicks, $ago, $left, $active]) {
            $this->save('advertisements', ['placement' => $placement, 'title' => $title], [
                'media_id' => $media["{$image}.webp"] ?? null,
                'advertiser' => 'Nama Pengiklan',
                'alt_text' => $title,
                'target_url' => '/kontak-kami',
                'starts_at' => now()->subDays($ago)->startOfDay(),
                'ends_at' => now()->addDays($left)->endOfDay(),
                'is_active' => $active,
                'sort_order' => $index + 1,
                'impressions_count' => $impressions,
                'clicks_count' => $clicks,
            ]);
        }
    }
}
