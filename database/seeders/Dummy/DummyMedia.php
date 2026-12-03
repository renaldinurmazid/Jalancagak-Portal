<?php

namespace Database\Seeders\Dummy;

/**
 * Video dan album contoh untuk mengisi database (dipakai seeder saja).
 *
 * @phpstan-type Video array{slug: string, title: string, category: string, image: string, duration: string, date: string, description: string}
 * @phpstan-type Album array{slug: string, title: string, category: string, image: string, photos: int, date: string, description: string}
 */
class DummyMedia
{
    /**
     * @return list<Video>
     */
    public static function homeVideos(): array
    {
        return [
            self::video('cuplikan-laga-persahabatan', 'Cuplikan laga persahabatan antarklub Priangan', 'Olahraga', 'stadion', '04:12', '2026-12-01'),
            self::video('panen-raya-sawah-terasering', 'Melihat panen raya di sawah terasering', 'Subang', 'sawah', '06:45', '2026-12-01'),
            self::video('menyelam-bersama-peneliti', 'Menyelam bersama peneliti biota laut', 'Pangandaran', 'ubur-ubur', '08:03', '2026-12-01'),
            self::video('dapur-sunda-tiga-generasi', 'Dapur Sunda yang bertahan tiga generasi', 'Kuliner', 'kuliner', '05:27', '2026-12-01'),
        ];
    }

    /**
     * @return Video
     */
    public static function featuredVideo(): array
    {
        return self::video(
            'menjaga-air-tetap-mengalir',
            'Menjaga Air Tetap Mengalir: Cerita Petani Terasering Subang',
            'Liputan Khusus',
            'sawah',
            '12:48',
            '2026-12-01',
            'Tim jalancagak.com mengikuti kelompok tani merawat saluran irigasi warisan yang menghidupi ratusan keluarga.',
        );
    }

    /**
     * @return list<Video>
     */
    public static function playlist(): array
    {
        return [
            self::video('laga-persahabatan-dramatis', 'Cuplikan laga persahabatan yang berakhir dramatis', 'Olahraga', 'stadion', '04:12', '2026-12-01'),
            self::video('menyelam-biota-laut', 'Menyelam bersama peneliti biota laut', 'Sains', 'ubur-ubur', '08:03', '2026-12-01'),
            self::video('perjalanan-perdana-kereta', 'Perjalanan perdana kereta Bandung Raya', 'Transportasi', 'kereta', '03:36', '2026-12-01'),
            self::video('dapur-rumahan-tiga-generasi', 'Dapur rumahan yang bertahan tiga generasi', 'Kuliner', 'kuliner', '05:27', '2026-11-30'),
            self::video('memasang-panel-surya', 'Memasang panel surya di atap warung', 'Energi', 'panel-surya', '06:10', '2026-11-30'),
        ];
    }

    /**
     * @return list<Video>
     */
    public static function latestVideos(): array
    {
        return [
            self::video('fajar-pertama-priangan', 'Fajar pertama dari tepi situ di Priangan', 'Wisata', 'gunung', '07:21', '2026-12-01'),
            self::video('sehari-bersama-seniman-mural', 'Satu hari bersama seniman mural kampung', 'Budaya', 'mural', '05:58', '2026-12-01'),
            self::video('trik-memotret-produk', 'Trik memotret produk hanya dengan ponsel', 'Tips', 'ponsel', '03:49', '2026-12-01'),
            self::video('merawat-hutan-desa', 'Merawat hutan desa dari generasi ke generasi', 'Lingkungan', 'hutan', '09:14', '2026-12-01'),
            self::video('rute-perintis-wilayah-selatan', 'Rute perintis membuka akses wilayah selatan', 'Nasional', 'pesawat', '04:40', '2026-11-29'),
            self::video('perahu-pustaka', 'Perahu pustaka singgah di kampung nelayan', 'Literasi', 'buku', '06:02', '2026-11-28'),
            self::video('pasar-malam-cirebon', 'Geliat pasar malam di pusat Kota Cirebon', 'Kota', 'kota-malam', '02:57', '2026-11-27'),
            self::video('kelas-koding-remaja', 'Kelas koding gratis untuk remaja', 'Teknologi', 'laptop', '05:15', '2026-11-26'),
            self::video('persiapan-berkemah', 'Menyiapkan ransel untuk berkemah di musim hujan', 'Perjalanan', 'ransel', '04:05', '2026-11-25'),
            self::video('layanan-publik-baru', 'Menengok gedung layanan publik yang baru', 'Layanan', 'gedung', '03:12', '2026-11-24'),
            self::video('senja-di-pesisir', 'Senja di pesisir Pangandaran', 'Wisata', 'pantai', '06:30', '2026-11-23'),
            self::video('di-balik-ruang-redaksi', 'Di balik layar ruang redaksi', 'Redaksi', 'kantor', '07:00', '2026-11-22'),
        ];
    }

    /**
     * @return Album
     */
    public static function featuredAlbum(): array
    {
        return self::album(
            'festival-pesisir-pangandaran',
            'Festival Pesisir Pangandaran: Warna, Tari, dan Gotong Royong',
            'Budaya',
            'pantai',
            32,
            '2026-12-01',
            'Dokumentasi kegiatan tiga hari yang melibatkan seniman, pelajar, dan pelaku usaha setempat.',
        );
    }

    /**
     * @return list<Album>
     */
    public static function albums(): array
    {
        return [
            self::album('pagi-di-kaki-gunung', 'Pagi di Kaki Gunung Priangan', 'Alam', 'gunung', 18, '2026-12-01'),
            self::album('dinding-kota-bandung', 'Dinding Kota Bandung Bercerita', 'Budaya', 'mural', 24, '2026-11-30'),
            self::album('musim-panen-subang', 'Musim Panen di Sawah Subang', 'Alam', 'sawah', 15, '2026-11-29'),
            self::album('riuh-tribun-turnamen', 'Riuh Tribun Turnamen Antarkota', 'Olahraga', 'stadion', 40, '2026-11-28'),
            self::album('ragam-rasa-pasar-pagi', 'Ragam Rasa Pasar Pagi Bogor', 'Kuliner', 'kuliner', 12, '2026-11-26'),
            self::album('aksi-tanam-pohon', 'Aksi Tanam Pohon Bersama Warga', 'Kegiatan', 'hutan', 21, '2026-11-24'),
            self::album('lampu-kota-menjelang-malam', 'Lampu Kota Menjelang Malam', 'Kota', 'kota-malam', 16, '2026-11-22'),
            self::album('bawah-laut-pangandaran', 'Bawah Laut Pangandaran', 'Alam', 'ubur-ubur', 27, '2026-11-20'),
            self::album('peresmian-gedung-layanan', 'Peresmian Gedung Layanan Publik', 'Kegiatan', 'gedung', 9, '2026-11-18'),
            self::album('tangan-perajin-batik', 'Tangan Terampil Perajin Batik', 'Budaya', 'batik', 14, '2026-11-16'),
            self::album('jalur-kemah-ciwidey', 'Jalur Kemah di Ciwidey', 'Kegiatan', 'ransel', 11, '2026-11-14'),
            self::album('kesibukan-kantor-kota', 'Kesibukan Pagi Pekerja Kota', 'Kota', 'kantor', 8, '2026-11-12'),
        ];
    }

    /**
     * @return Video
     */
    private static function video(string $slug, string $title, string $category, string $image, string $duration, string $date, string $description = ''): array
    {
        return [
            'slug' => $slug,
            'title' => $title,
            'category' => $category,
            'image' => DummyNews::image($image),
            'duration' => $duration,
            'date' => DummyNews::date($date),
            'description' => $description,
        ];
    }

    /**
     * @return Album
     */
    private static function album(string $slug, string $title, string $category, string $image, int $photos, string $date, string $description = ''): array
    {
        return [
            'slug' => $slug,
            'title' => $title,
            'category' => $category,
            'image' => DummyNews::image($image),
            'photos' => $photos,
            'date' => DummyNews::date($date),
            'description' => $description,
        ];
    }
}
