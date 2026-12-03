<?php

namespace App\Support\Import;

use App\Models\Media;
use Illuminate\Http\Client\Pool;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/** Mengunduh gambar situs lama, mengecilkannya, dan mencatatnya di pustaka media. */
class ImageImporter
{
    private const MAX_WIDTH = 1280;

    private const QUALITY = 80;

    private const MAX_BYTES = 20 * 1024 * 1024;

    private const MAX_PIXELS = 40_000_000;

    /**
     * @param  array<string, array{url: string, alt: string, createdAt: \DateTimeInterface|null}>  $wanted  kunci bebas
     * @return array<string, Media|string> media, atau alasan gagal
     */
    public function import(array $wanted): array
    {
        $results = [];
        $download = [];

        foreach ($wanted as $key => $image) {
            if (! str_starts_with($image['url'], 'https://')) {
                $results[$key] = 'alamat gambar bukan https';

                continue;
            }

            // Sudah pernah diunduh pada impor sebelumnya.
            $existing = Media::query()->where('disk', 'public')->where('path', $this->path($image['url']))->first();

            if ($existing !== null) {
                $results[$key] = $existing;
            } else {
                $download[$key] = $image;
            }
        }

        if ($download === []) {
            return $results;
        }

        $responses = Http::pool(fn (Pool $pool) => array_map(
            fn (string $key, array $image) => $pool->as($key)->timeout(90)->connectTimeout(20)
                ->retry(2, 1500, throw: false)->withUserAgent('image-import/1.0')->get($image['url']),
            array_keys($download),
            $download,
        ));

        foreach ($download as $key => $image) {
            $results[$key] = $this->store($responses[$key] ?? null, $image);
        }

        return $results;
    }

    /** Lokasi tetap per alamat sumber, agar impor ulang tidak menggandakan berkas. */
    private function path(string $url): string
    {
        $name = Str::limit(Str::slug(pathinfo((string) parse_url($url, PHP_URL_PATH), PATHINFO_FILENAME)), 120, '');

        return 'media/impor/'.($name === '' ? 'gambar' : $name).'-'.substr(sha1($url), 0, 8).'.webp';
    }

    /** @param  array{url: string, alt: string, createdAt: \DateTimeInterface|null}  $image */
    private function store(mixed $response, array $image): Media|string
    {
        if (! $response instanceof Response || ! $response->successful()) {
            return $response instanceof Response ? "HTTP {$response->status()}" : 'tidak bisa dihubungi';
        }

        $body = $response->body();
        $size = strlen($body) > self::MAX_BYTES ? false : @getimagesizefromstring($body);

        if ($size === false || $size[0] * $size[1] > self::MAX_PIXELS) {
            return 'bukan gambar yang didukung';
        }

        $source = @imagecreatefromstring($body);

        if ($source === false) {
            return 'gambar rusak';
        }

        imagepalettetotruecolor($source);
        $width = min(self::MAX_WIDTH, imagesx($source));
        $picture = $width < imagesx($source) ? imagescale($source, $width) : $source;

        if ($picture === false) {
            return 'gambar tidak bisa dikecilkan';
        }

        imagesavealpha($picture, true);
        ob_start();
        $saved = imagewebp($picture, null, self::QUALITY);
        $webp = (string) ob_get_clean();
        $path = $this->path($image['url']);

        if (! $saved || $webp === '' || ! Storage::disk('public')->put($path, $webp)) {
            return 'berkas tidak bisa disimpan';
        }

        $media = new Media([
            'disk' => 'public',
            'path' => $path,
            'file_name' => basename($path),
            'mime_type' => 'image/webp',
            'size' => strlen($webp),
            'width' => imagesx($picture),
            'height' => imagesy($picture),
            'alt' => Str::limit($image['alt'], 250),
        ]);

        if ($image['createdAt'] !== null) {
            $media->forceFill(['created_at' => $image['createdAt']]);
        }

        $media->save();

        return $media;
    }
}
