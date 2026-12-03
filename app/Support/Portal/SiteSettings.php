<?php

namespace App\Support\Portal;

use App\Models\Media;
use App\Models\Setting;

/** Pengaturan situs dari CMS, dengan nilai bawaan bila belum diisi. */
class SiteSettings
{
    private const DEFAULTS = [
        'site' => [
            'name' => 'jalancagak.com',
            'tagline' => 'Berita Jawa Barat, Lebih Dekat',
            'description' => 'jalancagak.com adalah portal berita yang menyajikan informasi terkini seputar Jawa Barat, dengan cepat, akurat dan terpercaya.',
        ],
        'preferences' => ['comment_moderation' => true, 'newsletter_form' => true, 'maintenance' => false],
    ];

    /** @param  array<string, mixed>  $values */
    private function __construct(private readonly array $values) {}

    public static function load(): self
    {
        return new self(Setting::query()->get()
            ->mapWithKeys(fn (Setting $setting): array => [$setting->key => $setting->value])
            ->all());
    }

    public function text(string $path, string $default = ''): string
    {
        $value = data_get($this->values, $path);

        if (is_string($value) && trim($value) !== '') {
            return $value;
        }

        $fallback = data_get(self::DEFAULTS, $path);

        return is_string($fallback) ? $fallback : $default;
    }

    public function enabled(string $path): bool
    {
        return (bool) data_get($this->values, $path, data_get(self::DEFAULTS, $path, false));
    }

    /** @return list<mixed> */
    public function items(string $path): array
    {
        $value = data_get($this->values, $path);

        return is_array($value) ? array_values($value) : [];
    }

    /** @return list<string> */
    public function strings(string $path): array
    {
        return array_values(array_filter($this->items($path), fn (mixed $item): bool => is_string($item) && $item !== ''));
    }

    /** Alamat gambar yang dipilih di pengaturan, atau null bila belum ada. */
    public function imageUrl(string $path): ?string
    {
        $id = data_get($this->values, $path);

        return is_numeric($id) ? Media::query()->find((int) $id)?->url() : null;
    }
}
