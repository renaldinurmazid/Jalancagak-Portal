<?php

namespace Database\Seeders\Dummy;

/**
 * Isi halaman informasi contoh untuk mengisi database. Naskah hukum di sini hanya contoh
 * dan harus diganti dengan naskah resmi sebelum situs tayang.
 *
 * @phpstan-type Section array{title: string, paragraphs: list<string>, bullets: list<string>}
 * @phpstan-type Document array{title: string, description: string, notice: string, updatedAt: string, sections: list<Section>}
 * @phpstan-type Member array{initials: string, name: string, role: string, email: string}
 */
class DummyPages
{
    private const UPDATED_AT = '1 Desember 2026';

    /**
     * @return Document
     */
    public static function guidelines(): array
    {
        return [
            'title' => 'Pedoman Media Siber',
            'description' => 'Pedoman pemberitaan yang menjadi acuan redaksi dalam mengelola media siber.',
            'notice' => 'Ringkasan untuk keperluan desain. Sebelum tayang, ganti dengan naskah resmi Pedoman Pemberitaan Media Siber dari Dewan Pers.',
            'updatedAt' => self::UPDATED_AT,
            'sections' => [
                self::section('Ruang Lingkup', [
                    'Media siber adalah segala bentuk media yang menggunakan internet, menjalankan kegiatan jurnalistik, serta memenuhi Undang-Undang Pers dan standar perusahaan pers.',
                    'Isi buatan pengguna mencakup segala isi yang dibuat atau dipublikasikan pengguna, seperti artikel, gambar, komentar, suara, dan video.',
                ]),
                self::section('Verifikasi dan Keberimbangan Berita', [
                    'Pada prinsipnya setiap berita harus melalui verifikasi. Berita yang dapat merugikan pihak lain memerlukan verifikasi pada berita yang sama.',
                ], [
                    'Pengecualian hanya untuk berita yang mendesak bagi kepentingan publik dengan sumber yang jelas dan kredibel.',
                    'Redaksi wajib menjelaskan bahwa verifikasi lanjutan masih diupayakan, lalu memperbarui berita.',
                ]),
                self::section('Isi Buatan Pengguna', [
                    'Media siber mencantumkan syarat dan ketentuan yang jelas serta mewajibkan registrasi bagi pengguna yang ingin mempublikasikan isi.',
                ], [
                    'Dilarang memuat kebohongan, fitnah, sadisme, dan pornografi.',
                    'Dilarang memuat prasangka dan kebencian terkait suku, agama, ras, dan antargolongan.',
                    'Tersedia mekanisme pengaduan atas isi yang melanggar ketentuan.',
                ]),
                self::section('Ralat, Koreksi, dan Hak Jawab', [
                    'Ralat, koreksi, dan hak jawab mengacu pada Undang-Undang Pers, Kode Etik Jurnalistik, dan pedoman Hak Jawab. Perbaikan ditautkan pada berita yang diralat beserta waktu pemuatannya.',
                ]),
                self::section('Pencabutan Berita', [
                    'Berita yang sudah dipublikasikan tidak dapat dicabut karena penyensoran dari pihak luar redaksi, kecuali terkait SARA, kesusilaan, masa depan anak, pengalaman traumatik korban, atau pertimbangan khusus lain dari Dewan Pers.',
                ]),
                self::section('Iklan', [
                    'Media siber wajib membedakan dengan tegas antara produk berita dan iklan. Konten berbayar diberi keterangan seperti “advertorial”, “iklan”, atau “sponsor”.',
                ]),
                self::section('Hak Cipta', [
                    'Media siber wajib menghormati hak cipta sesuai peraturan perundang-undangan yang berlaku.',
                ]),
                self::section('Pencantuman Pedoman', [
                    'Media siber wajib mencantumkan Pedoman Pemberitaan Media Siber secara terang dan jelas di medianya.',
                ]),
                self::section('Sengketa', [
                    'Penilaian akhir atas sengketa mengenai pelaksanaan pedoman ini diselesaikan oleh Dewan Pers.',
                ]),
            ],
        ];
    }

    /**
     * @return Document
     */
    public static function disclaimer(): array
    {
        return [
            'title' => 'Disclaimer',
            'description' => 'Ketentuan dan batasan penggunaan informasi yang dimuat di jalancagak.com.',
            'notice' => 'Naskah contoh untuk desain. Mintakan peninjauan penasihat hukum sebelum dipublikasikan.',
            'updatedAt' => self::UPDATED_AT,
            'sections' => [
                self::section('Informasi Umum', [
                    'Seluruh informasi di jalancagak.com disediakan untuk tujuan pemberitaan dan pengetahuan umum. Kami berupaya menjaga ketepatannya, tetapi tidak menjamin informasi selalu lengkap atau mutakhir.',
                ]),
                self::section('Batasan Tanggung Jawab', [
                    'jalancagak.com tidak bertanggung jawab atas kerugian yang timbul dari keputusan yang diambil hanya berdasarkan isi situs ini.',
                ], [
                    'Berita kesehatan bukan pengganti konsultasi tenaga medis.',
                    'Berita ekonomi dan keuangan bukan anjuran investasi.',
                    'Prakiraan dan jadwal dapat berubah sewaktu-waktu.',
                ]),
                self::section('Tautan Pihak Ketiga', [
                    'Situs ini dapat memuat tautan ke situs lain. Isi dan kebijakan situs tersebut berada di luar kendali kami.',
                ]),
                self::section('Komentar Pembaca', [
                    'Komentar sepenuhnya menjadi tanggung jawab penulisnya. Redaksi berhak menyunting atau menghapus komentar yang melanggar ketentuan.',
                ]),
                self::section('Hak Kekayaan Intelektual', [
                    'Teks, foto, video, dan logo di situs ini dilindungi hak cipta. Pengutipan wajib mencantumkan sumber dan tautan ke artikel asli.',
                ]),
                self::section('Perubahan Ketentuan', [
                    'Ketentuan ini dapat diperbarui. Versi terbaru selalu tersedia pada halaman ini.',
                ]),
            ],
        ];
    }

    /**
     * @return Document
     */
    public static function privacy(): array
    {
        return [
            'title' => 'Kebijakan Privasi',
            'description' => 'Cara kami mengumpulkan, memakai, dan melindungi data pengunjung.',
            'notice' => 'Naskah contoh untuk desain. Sesuaikan dengan praktik pengelolaan data yang sebenarnya dan tinjauan hukum.',
            'updatedAt' => self::UPDATED_AT,
            'sections' => [
                self::section('Data yang Kami Kumpulkan', [
                    'Kami mengumpulkan data yang Anda berikan secara langsung serta data teknis saat Anda mengunjungi situs.',
                ], [
                    'Nama dan alamat email saat berlangganan buletin atau mengisi formulir.',
                    'Alamat IP, jenis perangkat, peramban, dan halaman yang dibuka.',
                ]),
                self::section('Penggunaan Data', [
                    'Data dipakai untuk menjalankan layanan, mengirim buletin, menanggapi pesan, menjaga keamanan, dan memahami kebutuhan pembaca.',
                ]),
                self::section('Cookie dan Teknologi Serupa', [
                    'Cookie membantu mengingat preferensi dan mengukur kunjungan. Anda dapat menonaktifkannya melalui pengaturan peramban.',
                ]),
                self::section('Berbagi Data', [
                    'Kami tidak menjual data pribadi. Data hanya dibagikan kepada penyedia layanan yang membantu operasional atau bila diwajibkan hukum.',
                ]),
                self::section('Penyimpanan dan Keamanan', [
                    'Data disimpan selama diperlukan untuk tujuan pengumpulan dan dilindungi dengan pengendalian akses yang wajar.',
                ]),
                self::section('Hak Anda', [
                    'Sesuai peraturan pelindungan data pribadi yang berlaku, Anda dapat mengajukan permintaan berikut.',
                ], [
                    'Mengakses dan memperbaiki data pribadi.',
                    'Menarik persetujuan atau berhenti berlangganan.',
                    'Meminta penghapusan data.',
                ]),
                self::section('Hubungi Kami', [
                    'Pertanyaan mengenai privasi dapat dikirim ke privasi@jalancagak.com.',
                ]),
            ],
        ];
    }

    /**
     * Struktur redaksi: pimpinan (berurutan), redaktur, lalu tim pendukung.
     *
     * @return array{leaders: list<Member>, editors: list<Member>, staff: list<Member>}
     */
    public static function editorialTeam(): array
    {
        return [
            'leaders' => [
                self::member('PU', 'Pemimpin Umum'),
                self::member('PR', 'Pemimpin Redaksi'),
                self::member('RP', 'Redaktur Pelaksana'),
            ],
            'editors' => [
                self::member('JB', 'Redaktur Jawa Barat'),
                self::member('EK', 'Redaktur Ekonomi'),
                self::member('OR', 'Redaktur Olahraga'),
                self::member('FV', 'Redaktur Foto & Video'),
            ],
            'staff' => [
                self::member('BR', 'Reporter Bandung Raya'),
                self::member('PT', 'Reporter Priangan Timur'),
                self::member('PN', 'Reporter Pantura'),
                self::member('BS', 'Reporter Bogor–Sukabumi'),
                self::member('EB', 'Editor Bahasa'),
                self::member('DG', 'Desainer Grafis'),
                self::member('MS', 'Media Sosial'),
                self::member('TI', 'Teknologi Informasi'),
            ],
        ];
    }

    /**
     * @param  list<string>  $paragraphs
     * @param  list<string>  $bullets
     * @return Section
     */
    private static function section(string $title, array $paragraphs, array $bullets = []): array
    {
        return ['title' => $title, 'paragraphs' => $paragraphs, 'bullets' => $bullets];
    }

    /**
     * @return Member
     */
    private static function member(string $initials, string $role): array
    {
        return ['initials' => $initials, 'name' => 'Nama Lengkap', 'role' => $role, 'email' => 'email@jalancagak.com'];
    }
}
