<?php

namespace App\Support\Portal;

use Illuminate\Support\Carbon;

class PortalData
{
    /**
     * Data header yang dipakai semua halaman portal.
     *
     * @return array{today: string, year: int, ticker: array{title: string, slug: string}}
     */
    public static function shared(): array
    {
        $now = Carbon::now('Asia/Jakarta');

        return [
            'today' => DummyNews::date($now->toDateString(), 'l, j M Y'),
            'year' => $now->year,
            'ticker' => [
                'title' => 'Jalur wisata Lembang diperkirakan ramai menjelang libur akhir tahun',
                'slug' => 'jadwal-libur-akhir-tahun-dan-tips-wisata-lembang',
            ],
        ];
    }

    /**
     * @return array{suggestions: list<array<string, mixed>>}
     */
    public static function notFound(): array
    {
        return [
            'suggestions' => DummyNews::pick([
                'jalur-pendakian-gunung-dibuka-kembali',
                'uji-coba-kereta-bandung-raya-dimulai',
                'panel-surya-atap-makin-diminati-usaha-kecil-di-karawang',
                'perpustakaan-daerah-di-sumedang-perpanjang-jam-layanan',
            ]),
        ];
    }
}
