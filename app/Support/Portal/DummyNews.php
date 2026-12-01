<?php

namespace App\Support\Portal;

use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

/**
 * Data berita sementara. Ganti kelas ini dengan query database
 * setelah admin CMS tersedia.
 *
 * @phpstan-type Article array{slug: string, title: string, excerpt: string, category: string, region: string, sections: list<string>, tags: list<string>, image: string, publishedAt: string, comments: int}
 * @phpstan-type Card array{slug: string, title: string, excerpt: string, category: string, region: string, image: string, date: string, time: string, dayKey: string, comments: int}
 */
class DummyNews
{
    /** Kategori yang punya halaman sendiri. */
    public const SECTIONS = [
        'jawa-barat' => 'Jawa Barat',
        'nasional' => 'Nasional',
        'ekonomi' => 'Ekonomi',
        'olahraga' => 'Olahraga',
        'teknologi' => 'Teknologi',
        'wisata' => 'Wisata',
        'pendidikan' => 'Pendidikan',
        'lingkungan' => 'Lingkungan',
    ];

    private const POPULAR_TAGS = [
        'JawaBarat', 'Transportasi', 'Bandung', 'Subang', 'UMKM',
        'Wisata', 'Pendidikan', 'Lingkungan', 'Olahraga', 'Kuliner',
    ];

    private const TRENDING = [
        'jadwal-libur-akhir-tahun-dan-tips-wisata-lembang',
        'cara-memilah-sampah-rumah-tangga',
        'lima-kebiasaan-digital-agar-data-pribadi-aman',
        'harga-bahan-pokok-di-pasar-tradisional-stabil',
        'beasiswa-vokasi-dibuka',
    ];

    public static function image(string $name): string
    {
        return "/assets/images/dummy/{$name}.webp";
    }

    /**
     * Semua berita, dari yang paling baru.
     *
     * @return Collection<int, Article>
     */
    public static function all(): Collection
    {
        return collect(self::rows())
            ->map(self::article(...))
            ->sortByDesc('publishedAt')
            ->values();
    }

    /** Tanggal dengan nama hari dan bulan berbahasa Indonesia. */
    public static function date(string $date, string $format = 'j M Y'): string
    {
        return Carbon::parse($date)->settings(['locale' => 'id'])->translatedFormat($format);
    }

    /**
     * @return Article|null
     */
    public static function find(string $slug): ?array
    {
        return self::all()->firstWhere('slug', $slug);
    }

    /**
     * @param  Article  $article
     * @return Card
     */
    public static function card(array $article): array
    {
        $publishedAt = Carbon::parse($article['publishedAt']);

        return [
            'slug' => $article['slug'],
            'title' => $article['title'],
            'excerpt' => $article['excerpt'],
            'category' => $article['category'],
            'region' => $article['region'],
            'image' => $article['image'],
            'date' => self::date($article['publishedAt']),
            'time' => $publishedAt->format('H.i'),
            'dayKey' => $publishedAt->format('Y-m-d'),
            'comments' => $article['comments'],
        ];
    }

    /**
     * @param  Collection<int, Article>  $articles
     * @return list<Card>
     */
    public static function cards(Collection $articles): array
    {
        return array_values($articles->map(self::card(...))->all());
    }

    /**
     * Ambil kartu berita sesuai urutan slug.
     *
     * @param  list<string>  $slugs
     * @return list<Card>
     */
    public static function pick(array $slugs): array
    {
        $articles = self::all()->keyBy('slug');

        return array_map(
            fn (string $slug): array => self::card($articles->get($slug) ?? abort(500, "Berita dummy [{$slug}] tidak ada.")),
            $slugs,
        );
    }

    /**
     * @return list<Card>
     */
    public static function trending(): array
    {
        return self::pick(self::TRENDING);
    }

    /**
     * @return list<array{name: string, slug: string}>
     */
    public static function popularTags(): array
    {
        return array_map(self::tag(...), self::POPULAR_TAGS);
    }

    /**
     * @return array{name: string, slug: string}
     */
    public static function tag(string $name): array
    {
        return ['name' => $name, 'slug' => Str::slug($name)];
    }

    public static function tagName(string $slug): ?string
    {
        return self::all()
            ->flatMap(fn (array $article): array => $article['tags'])
            ->first(fn (string $name): bool => Str::slug($name) === $slug);
    }

    /**
     * Isi lengkap untuk halaman detail.
     *
     * @param  Article  $article
     * @return array<string, mixed>
     */
    public static function detail(array $article): array
    {
        $isTrain = $article['slug'] === 'uji-coba-kereta-bandung-raya-dimulai';
        $section = $article['sections'][0];

        return [
            ...self::card($article),
            'fullDate' => self::date($article['publishedAt'], 'l, j M Y · H.i').' WIB',
            'author' => ['name' => 'Tim Redaksi', 'initials' => 'TR'],
            'readingMinutes' => 4,
            'section' => ['name' => self::SECTIONS[$section], 'slug' => $section],
            'tags' => array_map(self::tag(...), $article['tags']),
            'caption' => $isTrain
                ? 'Rangkaian kereta saat uji lintas di jalur perkotaan. (Ilustrasi: jalancagak.com)'
                : 'Ilustrasi: jalancagak.com',
            'body' => $isTrain ? self::trainBody() : self::genericBody($article),
            'commentList' => array_slice(self::commentPool(), 0, $article['comments']),
        ];
    }

    /**
     * @param  array{0: string, 1: string, 2: string, 3: list<string>, 4: list<string>, 5: string, 6: string, 7: int, 8: string, 9?: string}  $row
     * @return Article
     */
    private static function article(array $row): array
    {
        return [
            'slug' => $row[0],
            'title' => $row[1],
            'category' => $row[2],
            'sections' => $row[3],
            'tags' => $row[4],
            'image' => self::image($row[5]),
            'publishedAt' => $row[6],
            'comments' => $row[7],
            'excerpt' => $row[8],
            'region' => $row[9] ?? $row[2],
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    private static function trainBody(): array
    {
        return [
            ['type' => 'paragraph', 'text' => 'BANDUNG, jalancagak.com — Uji coba layanan kereta perkotaan di Bandung Raya dimulai pada Selasa pagi. Selama masa percobaan, warga dapat naik tanpa biaya setelah mendaftar melalui laman operator dan memilih jadwal keberangkatan yang masih tersedia.'],
            ['type' => 'paragraph', 'text' => 'Operator menyebut masa uji coba dipakai untuk menilai ketepatan waktu, kenyamanan stasiun, serta kemudahan perpindahan ke moda angkutan lain. Masukan penumpang akan dihimpun lewat formulir singkat di setiap stasiun.'],
            ['type' => 'quote', 'text' => 'Kami ingin layanan ini diuji langsung oleh penggunanya sebelum beroperasi penuh.', 'source' => 'Juru bicara operator'],
            ['type' => 'heading', 'text' => 'Jadwal dan cara mendaftar'],
            ['type' => 'paragraph', 'text' => 'Perjalanan uji coba tersedia setiap hari pukul 07.00 sampai 17.00 WIB dengan jarak antarkereta sekitar 20 menit. Satu akun dapat memesan maksimal empat tiket untuk satu keberangkatan.'],
            ['type' => 'list', 'items' => [
                'Buka laman pendaftaran dan buat akun menggunakan alamat email aktif.',
                'Pilih stasiun asal, stasiun tujuan, serta jam keberangkatan.',
                'Tunjukkan kode tiket kepada petugas di gerbang masuk.',
            ]],
            ['type' => 'paragraph', 'text' => 'Hasil evaluasi uji coba dijadwalkan diumumkan bulan depan bersama rencana tarif dan jam operasional resmi.'],
        ];
    }

    /**
     * @param  Article  $article
     * @return list<array<string, mixed>>
     */
    private static function genericBody(array $article): array
    {
        return [
            ['type' => 'paragraph', 'text' => 'JAWA BARAT, jalancagak.com — '.$article['excerpt']],
            ['type' => 'paragraph', 'text' => 'Paragraf ini adalah teks contoh untuk menggambarkan isi berita. Naskah asli akan muncul di sini setelah redaksi menerbitkannya melalui admin CMS.'],
            ['type' => 'heading', 'text' => 'Informasi lanjutan'],
            ['type' => 'paragraph', 'text' => 'Redaksi akan memperbarui laporan ini ketika ada keterangan tambahan dari narasumber terkait.'],
        ];
    }

    /**
     * @return list<array{name: string, initials: string, time: string, text: string}>
     */
    private static function commentPool(): array
    {
        return [
            ['name' => 'Dimas Wibowo', 'initials' => 'DW', 'time' => '2 jam lalu', 'text' => 'Semoga jadwal paginya ditambah, banyak pelajar yang berangkat sebelum pukul tujuh.'],
            ['name' => 'Lestari Maharani', 'initials' => 'LM', 'time' => '1 jam lalu', 'text' => 'Sudah daftar untuk akhir pekan. Prosesnya cepat dan jelas.'],
            ['name' => 'Bayu Pratama', 'initials' => 'BP', 'time' => '35 menit lalu', 'text' => 'Mohon info apakah sepeda lipat boleh dibawa masuk ke gerbong.'],
            ['name' => 'Sari Puspita', 'initials' => 'SP', 'time' => '30 menit lalu', 'text' => 'Informasinya bermanfaat, terima kasih redaksi.'],
            ['name' => 'Agus Hidayat', 'initials' => 'AH', 'time' => '24 menit lalu', 'text' => 'Ditunggu kabar lanjutannya.'],
            ['name' => 'Rina Amelia', 'initials' => 'RA', 'time' => '18 menit lalu', 'text' => 'Semoga bisa segera dirasakan warga di daerah lain.'],
            ['name' => 'Fajar Nugraha', 'initials' => 'FN', 'time' => '9 menit lalu', 'text' => 'Liputan yang jelas dan mudah dipahami.'],
            ['name' => 'Wulan Sari', 'initials' => 'WS', 'time' => '2 menit lalu', 'text' => 'Boleh dibahas lebih dalam di edisi berikutnya.'],
        ];
    }

    /**
     * Kolom: slug, judul, label, kategori, tag, gambar, terbit, komentar, ringkasan, wilayah.
     *
     * @return list<array{0: string, 1: string, 2: string, 3: list<string>, 4: list<string>, 5: string, 6: string, 7: int, 8: string, 9?: string}>
     */
    private static function rows(): array
    {
        return [
            ['jalur-pendakian-gunung-dibuka-kembali', 'Jalur Pendakian Gunung di Jawa Barat Dibuka Kembali dengan Kuota Harian', 'Wisata', ['wisata', 'jawa-barat'], ['Wisata', 'JawaBarat'], 'gunung', '2026-12-01 06:30', 8, 'Pengelola kawasan membatasi jumlah pendaki serta mewajibkan pemesanan daring demi menjaga kelestarian alam dan keselamatan pengunjung selama musim liburan.'],
            ['mural-warga-hidupkan-sudut-kota-lama-bandung', 'Mural Warga Hidupkan Sudut Kota Lama Bandung', 'Budaya', ['jawa-barat'], ['Bandung', 'JawaBarat'], 'mural', '2026-12-01 06:00', 4, 'Seniman kampung dan warga mengecat ulang dinding gang dengan cerita tentang lingkungan mereka.'],
            ['foto-ponsel-bantu-umkm-subang', 'Foto Ponsel Bantu UMKM Subang Perluas Pasar', 'Ekonomi', ['ekonomi'], ['UMKM', 'Subang'], 'ponsel', '2026-12-01 05:45', 2, 'Pelatihan memotret produk membantu pelaku usaha tampil lebih meyakinkan di lokapasar.'],
            ['perlengkapan-wajib-sebelum-berkemah-di-ciwidey', 'Perlengkapan Wajib Sebelum Berkemah di Ciwidey', 'Perjalanan', ['wisata'], ['Wisata', 'Bandung'], 'ransel', '2026-11-30 16:20', 3, 'Cuaca dingin dan hujan menjadi pertimbangan utama saat menyiapkan barang bawaan.'],
            ['sajian-khas-sunda-kian-diminati-wisatawan', 'Sajian Khas Sunda Kian Diminati Wisatawan', 'Kuliner', ['wisata', 'jawa-barat'], ['Kuliner', 'Wisata'], 'kuliner', '2026-11-30 13:05', 1, 'Rumah makan keluarga mencatat kenaikan kunjungan menjelang libur panjang.'],

            ['pemandu-muda-menjaga-cagar-budaya-di-cirebon', 'Pemandu Muda Menjaga Cagar Budaya di Cirebon', 'Budaya', ['jawa-barat'], ['JawaBarat', 'Wisata'], 'pemandu', '2026-12-01 05:20', 2, 'Komunitas pemuda mendampingi pengunjung sambil mendokumentasikan cerita bangunan bersejarah.'],
            ['anak-muda-tasikmalaya-belajar-membuat-aplikasi', 'Anak Muda Tasikmalaya Belajar Membuat Aplikasi', 'Teknologi', ['teknologi'], ['Pendidikan'], 'laptop', '2026-12-01 05:10', 5, 'Kelas akhir pekan mengajarkan dasar pemrograman lewat proyek yang dekat dengan kebutuhan warga.'],
            ['peneliti-petakan-biota-laut-di-pesisir-pangandaran', 'Peneliti Petakan Biota Laut di Pesisir Pangandaran', 'Lingkungan', ['lingkungan'], ['Lingkungan'], 'ubur-ubur', '2026-12-01 04:50', 1, 'Pendataan dilakukan bersama nelayan untuk memahami perubahan perairan.'],
            ['perajin-batik-garut-merangkul-generasi-baru', 'Perajin Batik Garut Merangkul Generasi Baru', 'Budaya', ['jawa-barat', 'ekonomi'], ['UMKM'], 'batik', '2026-12-01 04:30', 0, 'Bengkel batik membuka kelas singkat agar keterampilan membatik tetap diteruskan.'],
            ['cerita-guru-mengajar-di-pelosok-sukabumi', 'Cerita Guru Mengajar di Pelosok Sukabumi', 'Pendidikan', ['pendidikan', 'nasional'], ['Pendidikan'], 'guru', '2026-12-01 04:10', 6, 'Perjalanan panjang menuju sekolah tidak menyurutkan semangat belajar mengajar.'],

            ['pemerintah-siapkan-kereta-listrik-untuk-rute-sekolah', 'Pemerintah Daerah Siapkan Kereta Listrik untuk Rute Sekolah', 'Transportasi', ['jawa-barat'], ['Transportasi', 'JawaBarat'], 'kereta', '2026-12-01 03:50', 8, 'Rute baru dirancang agar pelajar dapat berangkat lebih aman dan tepat waktu.', 'Jawa Barat'],
            ['penerbangan-perintis-tambah-rute-ke-wilayah-selatan', 'Penerbangan Perintis Tambah Rute ke Wilayah Selatan', 'Transportasi', ['jawa-barat', 'nasional'], ['Transportasi'], 'pesawat', '2026-11-30 10:00', 5, 'Jadwal baru diharapkan memperpendek waktu tempuh warga serta memperlancar pengiriman kebutuhan pokok.', 'Majalengka'],
            ['sekolah-mulai-terapkan-jadwal-membaca-setiap-pagi', 'Sekolah Mulai Terapkan Jadwal Membaca Setiap Pagi', 'Pendidikan', ['jawa-barat', 'pendidikan'], ['Pendidikan', 'Bandung'], 'gedung', '2026-12-01 03:30', 2, 'Siswa membaca lima belas menit sebelum pelajaran pertama dimulai.', 'Bandung'],
            ['relawan-tanam-ribuan-bibit-di-daerah-tangkapan-air', 'Relawan Tanam Ribuan Bibit di Daerah Tangkapan Air', 'Lingkungan', ['jawa-barat', 'lingkungan'], ['Lingkungan'], 'hutan', '2026-11-30 15:40', 4, 'Kegiatan melibatkan pelajar, komunitas pencinta alam, dan warga sekitar.', 'Bogor'],
            ['pusat-usaha-malam-dorong-perputaran-uang-warga', 'Pusat Usaha Malam Dorong Perputaran Uang Warga', 'Ekonomi', ['jawa-barat', 'ekonomi'], ['UMKM', 'JawaBarat'], 'kota-malam', '2026-11-30 19:10', 3, 'Pedagang mencatat kenaikan pengunjung sejak penataan kawasan rampung.', 'Cirebon'],

            ['padu-padan-busana-kerja-dari-kain-khas-sunda', 'Padu Padan Busana Kerja dari Kain Khas Sunda', 'Gaya Hidup', ['jawa-barat'], ['UMKM'], 'busana', '2026-12-01 03:10', 0, 'Kain lokal makin sering dipakai untuk pakaian harian di kantor.'],
            ['tiga-pantai-tenang-untuk-menutup-akhir-tahun', 'Tiga Pantai Tenang untuk Menutup Akhir Tahun', 'Wisata', ['wisata'], ['Wisata'], 'pantai', '2026-12-01 02:50', 7, 'Pilihan pantai yang lebih lengang bagi keluarga yang ingin beristirahat.', 'Pangandaran'],
            ['taman-bacaan-keliling-hadir-di-kampung-nelayan', 'Taman Bacaan Keliling Hadir di Kampung Nelayan', 'Pendidikan', ['pendidikan', 'jawa-barat'], ['Pendidikan'], 'buku', '2026-11-30 07:30', 2, 'Anak-anak dapat meminjam buku tanpa harus pergi ke pusat kota.', 'Indramayu'],
            ['resep-hangat-khas-priangan-saat-musim-hujan', 'Resep Hangat Khas Priangan Saat Musim Hujan', 'Kuliner', ['wisata'], ['Kuliner'], 'kuliner', '2026-11-29 18:00', 1, 'Tiga hidangan berkuah yang mudah disiapkan di dapur rumah.'],

            ['usaha-rumahan-mulai-kelola-pesanan-secara-digital', 'Usaha Rumahan Mulai Kelola Pesanan Secara Digital', 'UMKM', ['ekonomi', 'teknologi'], ['UMKM'], 'laptop', '2026-12-01 02:30', 3, 'Pencatatan digital membantu pelaku usaha memantau stok dan pesanan.'],
            ['panel-surya-atap-makin-diminati-usaha-kecil-di-karawang', 'Panel Surya Atap Makin Diminati Usaha Kecil di Karawang', 'Energi', ['teknologi', 'ekonomi'], ['UMKM', 'Lingkungan'], 'panel-surya', '2026-12-01 11:20', 5, 'Biaya pemasangan yang kian terjangkau mendorong adopsi energi bersih di tingkat usaha rumahan.'],
            ['petani-subang-gabungkan-panen-dengan-wisata-edukasi', 'Petani Subang Gabungkan Panen dengan Wisata Edukasi', 'Pertanian', ['ekonomi', 'jawa-barat', 'wisata'], ['Subang', 'Wisata'], 'sawah', '2026-12-01 01:50', 5, 'Pengunjung diajak mengenal sistem pengairan tradisional sekaligus membeli hasil panen langsung dari kelompok tani.'],
            ['promosi-lewat-ponsel-dongkrak-penjualan-produk-lokal', 'Promosi Lewat Ponsel Dongkrak Penjualan Produk Lokal', 'UMKM', ['ekonomi'], ['UMKM'], 'ponsel', '2026-11-29 09:00', 2, 'Video pendek menjadi cara murah memperkenalkan produk kepada pembeli baru.'],

            ['uji-coba-kereta-bandung-raya-dimulai', 'Uji Coba Kereta Bandung Raya Dimulai, Warga Bisa Mendaftar Gratis', 'Transportasi', ['jawa-barat'], ['Transportasi', 'BandungRaya', 'LayananPublik'], 'kereta', '2026-12-01 09:30', 3, 'Operator membuka pendaftaran penumpang uji coba untuk mengumpulkan masukan sebelum layanan resmi beroperasi tahun depan.'],
            ['tim-muda-priangan-lolos-ke-final-turnamen-antarkota', 'Tim Muda Priangan Lolos ke Final Turnamen Antarkota', 'Olahraga', ['olahraga'], ['Olahraga'], 'stadion', '2026-12-01 10:05', 6, 'Gol pada menit akhir memastikan kemenangan setelah laga berjalan imbang sejak babak pertama.'],
            ['pasar-pagi-tematik-di-bogor-hadirkan-sajian-daerah', 'Pasar Pagi Tematik di Bogor Hadirkan Sajian Daerah', 'Kuliner', ['ekonomi', 'jawa-barat'], ['Kuliner', 'UMKM'], 'kuliner', '2026-12-01 07:45', 2, 'Pelaku usaha rumahan mendapat lapak gratis pada pekan pertama penyelenggaraan.'],
            ['perpustakaan-daerah-di-sumedang-perpanjang-jam-layanan', 'Perpustakaan Daerah di Sumedang Perpanjang Jam Layanan', 'Pendidikan', ['jawa-barat', 'pendidikan'], ['Pendidikan'], 'buku', '2026-11-30 08:15', 5, 'Ruang belajar tambahan disiapkan menyusul meningkatnya jumlah pelajar yang berkunjung menjelang ujian.'],

            ['jalur-sepeda-pusat-kota-bogor-terhubung-dengan-halte', 'Jalur Sepeda Pusat Kota Bogor Terhubung dengan Halte Bus', 'Kota', ['jawa-barat'], ['Transportasi'], 'kota-malam', '2026-11-29 14:00', 5, 'Penambahan marka dan tempat parkir sepeda dilakukan bertahap di sepanjang koridor utama.'],
            ['loket-tiket-terpadu-dibuka-di-bekasi', 'Loket Tiket Terpadu Dibuka di Gedung Layanan Publik Bekasi', 'Layanan', ['jawa-barat'], ['Transportasi', 'LayananPublik'], 'gedung', '2026-11-27 10:30', 5, 'Satu kartu dapat dipakai untuk bus, kereta, dan kapal penyeberangan di wilayah yang sama.'],
            ['dermaga-wisata-pangandaran-ditata-sebelum-musim-liburan', 'Dermaga Wisata Pangandaran Ditata Sebelum Musim Liburan', 'Maritim', ['wisata'], ['Transportasi', 'Wisata'], 'ubur-ubur', '2026-11-25 09:15', 5, 'Ruang tunggu diperluas dan akses bagi penyandang disabilitas diperbaiki.'],
            ['kawasan-sekitar-stasiun-ditata-untuk-pejalan-kaki', 'Kawasan Sekitar Stasiun Ditata untuk Pejalan Kaki', 'Kota', ['jawa-barat'], ['Transportasi', 'Bandung'], 'kota-malam', '2026-12-01 01:30', 2, 'Trotoar diperlebar agar perpindahan antarmoda terasa lebih nyaman.'],
            ['integrasi-jadwal-antarmoda-disiapkan-akhir-tahun', 'Integrasi Jadwal Antarmoda Disiapkan Akhir Tahun', 'Nasional', ['nasional'], ['Transportasi'], 'pesawat', '2026-11-30 06:00', 3, 'Operator menyelaraskan jam keberangkatan untuk memangkas waktu tunggu.'],
            ['depo-kereta-mulai-memakai-listrik-tenaga-surya', 'Depo Kereta Mulai Memakai Listrik Tenaga Surya', 'Energi', ['teknologi', 'lingkungan'], ['Transportasi', 'Lingkungan'], 'panel-surya', '2026-11-28 08:00', 1, 'Panel di atap depo memasok sebagian kebutuhan listrik harian.'],

            ['jadwal-libur-akhir-tahun-dan-tips-wisata-lembang', 'Jadwal Libur Akhir Tahun dan Tips Wisata ke Lembang', 'Wisata', ['wisata'], ['Wisata', 'Bandung'], 'gunung', '2026-12-01 08:00', 8, 'Jalur wisata Lembang diperkirakan ramai, wisatawan disarankan berangkat lebih pagi.'],
            ['cara-memilah-sampah-rumah-tangga', 'Cara Memilah Sampah Rumah Tangga di Lingkungan Perkotaan', 'Lingkungan', ['lingkungan'], ['Lingkungan'], 'hutan', '2026-11-30 11:00', 7, 'Pemilahan sederhana dari dapur memudahkan proses daur ulang.'],
            ['lima-kebiasaan-digital-agar-data-pribadi-aman', 'Lima Kebiasaan Digital agar Data Pribadi Tetap Aman', 'Teknologi', ['teknologi', 'nasional'], ['Pendidikan'], 'laptop', '2026-11-30 09:30', 6, 'Kata sandi unik dan verifikasi dua langkah menjadi perlindungan dasar.'],
            ['harga-bahan-pokok-di-pasar-tradisional-stabil', 'Harga Bahan Pokok di Pasar Tradisional Terpantau Stabil', 'Ekonomi', ['ekonomi', 'nasional'], ['JawaBarat'], 'kuliner', '2026-11-29 07:00', 5, 'Pasokan dinilai cukup untuk memenuhi permintaan menjelang akhir tahun.'],
            ['beasiswa-vokasi-dibuka', 'Beasiswa Vokasi Dibuka, Simak Syarat Pendaftarannya', 'Pendidikan', ['pendidikan', 'nasional'], ['Pendidikan'], 'buku', '2026-11-28 12:00', 4, 'Pendaftaran terbuka bagi lulusan sekolah menengah dari seluruh daerah.'],

            ['pelari-pelajar-garut-matangkan-latihan', 'Pelari Pelajar Garut Matangkan Latihan Jelang Kejuaraan', 'Olahraga', ['olahraga', 'jawa-barat'], ['Olahraga'], 'stadion', '2026-11-28 16:00', 2, 'Latihan rutin difokuskan pada daya tahan dan teknik pernapasan.'],
            ['komunitas-sepeda-gunung-buka-rute-ramah-pemula', 'Komunitas Sepeda Gunung Buka Rute Ramah Pemula', 'Olahraga', ['olahraga', 'wisata'], ['Olahraga', 'Wisata'], 'ransel', '2026-11-26 07:30', 3, 'Rute pendek di perbukitan disiapkan bagi pesepeda yang baru mencoba.'],
        ];
    }
}
