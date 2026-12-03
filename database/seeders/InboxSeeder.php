<?php

namespace Database\Seeders;

use Database\Seeders\Concerns\SavesRows;
use Illuminate\Database\Seeder;

/** Pelanggan buletin dan pesan kontak contoh (alamat .test tidak bisa dikirimi). */
class InboxSeeder extends Seeder
{
    use SavesRows;

    public function run(): void
    {
        $subscribers = [
            'dimas.wibowo@example.test' => 'active',
            'lestari.maharani@example.test' => 'active',
            'bayu.pratama@example.test' => 'active',
            'sari.puspita@example.test' => 'pending',
            'agus.hidayat@example.test' => 'unsubscribed',
        ];

        $sources = ['beranda', 'footer', 'detail'];
        $index = 0;

        foreach ($subscribers as $email => $status) {
            $this->save('newsletter_subscribers', ['email' => $email], [
                'status' => $status,
                'source' => $sources[$index++ % 3],
                'token' => hash('sha256', "dummy|{$email}"),
                'verified_at' => $status === 'pending' ? null : now()->subDays(3),
                'unsubscribed_at' => $status === 'unsubscribed' ? now()->subDay() : null,
            ]);
        }

        $messages = [
            ['Rina Amelia', 'rina.amelia@example.test', 'Informasi liputan', 'new', 'Kami mengundang redaksi meliput kegiatan literasi di desa kami.'],
            ['Fajar Nugraha', 'fajar.nugraha@example.test', 'Hak jawab atau koreksi', 'read', 'Mohon pembaruan data jadwal pada berita transportasi.'],
            ['Wulan Sari', 'wulan.sari@example.test', 'Pemasangan iklan', 'new', 'Boleh minta daftar harga ruang iklan?'],
        ];

        foreach ($messages as [$name, $email, $subject, $status, $message]) {
            $this->save('contact_messages', ['email' => $email, 'subject' => $subject], [
                'name' => $name,
                'phone' => null,
                'message' => $message,
                'status' => $status,
                'consented_at' => now()->subDay(),
            ]);
        }
    }
}
