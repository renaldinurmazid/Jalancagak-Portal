<?php

namespace App\Console\Commands;

use App\Cms\CmsTime;
use App\Models\Article;
use App\Models\Media;
use App\Support\Import\ImageImporter;
use App\Support\Import\OldNewsImporter;
use App\Support\Import\SqlDump;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('berita:impor {berkas : Berkas .sql hasil ekspor tabel `berita` situs lama} {--tanpa-gambar : Jangan unduh gambar}')]
#[Description('Impor berita dari situs lama. Aman dijalankan ulang: berita yang sudah ada tidak diubah.')]
class ImportOldNews extends Command
{
    private const BATCH = 6;

    public function handle(OldNewsImporter $news, ImageImporter $images): int
    {
        $file = (string) $this->argument('berkas');

        if (! is_file($file)) {
            $this->error("Berkas tidak ditemukan: {$file}");

            return self::FAILURE;
        }

        $rows = SqlDump::rows((string) file_get_contents($file), 'berita');

        if ($rows === []) {
            $this->error('Tidak ada data tabel `berita` di berkas ini.');

            return self::FAILURE;
        }

        $missing = array_diff(['slug', 'judul', 'isi', 'kategori', 'tanggal_publish'], array_keys($rows[0]));

        if ($missing !== []) {
            $this->error('Kolom tidak lengkap: '.implode(', ', $missing));

            return self::FAILURE;
        }

        $created = $skipped = $downloaded = 0;
        $failed = [];
        $bar = $this->output->createProgressBar(count($rows));

        foreach (array_chunk($rows, self::BATCH) as $batch) {
            $existing = Article::withTrashed()->whereIn('slug', array_column($batch, 'slug'))->get()->keyBy('slug');
            $wanted = [];

            foreach ($batch as $row) {
                $article = $existing->get((string) $row['slug']);
                // Berita lama yang gambarnya dulu gagal diunduh dicoba lagi.
                $needsImage = $article === null || ($article->cover_media_id === null && ! $article->trashed());

                if (! $this->option('tanpa-gambar') && $needsImage && filled($row['gambar'] ?? null)) {
                    $wanted[(string) $row['slug']] = [
                        'url' => (string) $row['gambar'],
                        'alt' => (string) $row['judul'],
                        'createdAt' => CmsTime::parse($row['tanggal_publish']),
                    ];
                }
            }

            $media = $images->import($wanted);

            foreach ($batch as $row) {
                $slug = (string) $row['slug'];
                $cover = $media[$slug] ?? null;

                if (is_string($cover)) {
                    $failed[$slug] = $cover;
                }

                $coverId = $cover instanceof Media ? (int) $cover->id : null;
                $downloaded += $coverId === null ? 0 : 1;
                $article = $existing->get($slug);

                if ($article === null) {
                    $news->create($row, $coverId);
                    $created++;
                } else {
                    if ($coverId !== null) {
                        Article::query()->whereKey($article->id)->toBase()->update(['cover_media_id' => $coverId]);
                    }

                    $skipped++;
                }

                $bar->advance();
            }
        }

        $bar->finish();
        $this->newLine(2);
        $this->info("Berita baru: {$created} · sudah ada: {$skipped} · gambar terpasang: {$downloaded} · gambar gagal: ".count($failed));

        foreach ($failed as $slug => $reason) {
            $this->warn("  {$slug}: {$reason}");
        }

        if ($failed !== []) {
            $this->line('Jalankan perintah yang sama sekali lagi untuk mencoba gambar yang gagal.');
        }

        return self::SUCCESS;
    }
}
