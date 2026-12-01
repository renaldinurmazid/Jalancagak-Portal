<?php

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use App\Support\Portal\DummyMedia;
use App\Support\Portal\DummyNews;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(): Response
    {
        return Inertia::render('portal/home', [
            'activeNav' => 'home',
            'headline' => DummyNews::pick(['jalur-pendakian-gunung-dibuka-kembali'])[0],
            'highlights' => DummyNews::pick([
                'mural-warga-hidupkan-sudut-kota-lama-bandung',
                'foto-ponsel-bantu-umkm-subang',
                'perlengkapan-wajib-sebelum-berkemah-di-ciwidey',
                'sajian-khas-sunda-kian-diminati-wisatawan',
            ]),
            'popular' => DummyNews::pick([
                'pemandu-muda-menjaga-cagar-budaya-di-cirebon',
                'anak-muda-tasikmalaya-belajar-membuat-aplikasi',
                'peneliti-petakan-biota-laut-di-pesisir-pangandaran',
                'perajin-batik-garut-merangkul-generasi-baru',
                'cerita-guru-mengajar-di-pelosok-sukabumi',
                'tiga-pantai-tenang-untuk-menutup-akhir-tahun',
                'tim-muda-priangan-lolos-ke-final-turnamen-antarkota',
            ]),
            'regional' => DummyNews::pick([
                'pemerintah-siapkan-kereta-listrik-untuk-rute-sekolah',
                'penerbangan-perintis-tambah-rute-ke-wilayah-selatan',
                'sekolah-mulai-terapkan-jadwal-membaca-setiap-pagi',
                'relawan-tanam-ribuan-bibit-di-daerah-tangkapan-air',
                'pusat-usaha-malam-dorong-perputaran-uang-warga',
            ]),
            'recommendations' => DummyNews::pick([
                'padu-padan-busana-kerja-dari-kain-khas-sunda',
                'tiga-pantai-tenang-untuk-menutup-akhir-tahun',
                'taman-bacaan-keliling-hadir-di-kampung-nelayan',
                'resep-hangat-khas-priangan-saat-musim-hujan',
            ]),
            'economy' => DummyNews::pick([
                'usaha-rumahan-mulai-kelola-pesanan-secara-digital',
                'panel-surya-atap-makin-diminati-usaha-kecil-di-karawang',
                'petani-subang-gabungkan-panen-dengan-wisata-edukasi',
                'promosi-lewat-ponsel-dongkrak-penjualan-produk-lokal',
                'harga-bahan-pokok-di-pasar-tradisional-stabil',
                'foto-ponsel-bantu-umkm-subang',
            ]),
            'videos' => DummyMedia::homeVideos(),
            'latest' => DummyNews::pick([
                'uji-coba-kereta-bandung-raya-dimulai',
                'petani-subang-gabungkan-panen-dengan-wisata-edukasi',
                'perpustakaan-daerah-di-sumedang-perpanjang-jam-layanan',
            ]),
            'trending' => array_slice(DummyNews::trending(), 0, 4),
        ]);
    }
}
