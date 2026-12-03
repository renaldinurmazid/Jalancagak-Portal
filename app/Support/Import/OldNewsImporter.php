<?php

namespace App\Support\Import;

use App\Cms\CmsTime;
use App\Cms\Html;
use App\Enums\ContentStatus;
use App\Models\Article;
use App\Models\Category;
use App\Models\Region;
use App\Models\Tag;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/** Memindahkan satu baris tabel `berita` situs lama ke tabel berita CMS. */
class OldNewsImporter
{
    /** Nama rubrik atau tag yang tidak bisa ditebak dari alamatnya. */
    private const NAMES = ['motifasi' => 'Motivasi'];

    /** Penulis yang tersimpan sebagai kode. */
    private const AUTHORS = ['pks' => 'PKS'];

    private const SOURCES = ['pks.id' => 'PKS'];

    private const COLORS = ['#1f3d2b', '#f57c00', '#3b82f6', '#8b5cf6', '#dc2626', '#4b5563'];

    /**
     * @param  array<string, string|null>  $row
     */
    public function create(array $row, ?int $coverId): Article
    {
        return DB::transaction(function () use ($row, $coverId): Article {
            $categorySlug = Str::slug((string) $row['kategori']) ?: 'lainnya';
            [$content, $caption] = $this->content($row);
            $words = str_word_count(strip_tags(str_replace('<', ' <', $content)));
            $publishedAt = CmsTime::parse($row['tanggal_publish'] ?? $row['created_date'] ?? null);
            $createdAt = CmsTime::parse($row['created_date'] ?? null) ?? $publishedAt ?? now();

            $article = new Article([
                'category_id' => $this->category($categorySlug)->id,
                'region_id' => $categorySlug === 'subang'
                    ? Region::query()->where('name', 'Subang')->orderByDesc('type')->value('id')
                    : null,
                'cover_media_id' => $coverId,
                'title' => Str::limit(trim((string) $row['judul']), 250),
                'slug' => (string) $row['slug'],
                'excerpt' => $this->text($row['ringkasan'] ?? null, 497),
                'content' => $content,
                'cover_caption' => $caption,
                'byline' => $this->text(self::AUTHORS[(string) ($row['created_by'] ?? '')] ?? $row['created_by'] ?? null, 97),
                'status' => ($row['status'] ?? null) === 'publish' ? ContentStatus::Published : ContentStatus::Draft,
                'published_at' => $publishedAt,
                'reading_minutes' => max(1, (int) ceil($words / 200)),
                'meta_title' => $this->text($row['meta_title'] ?? null, 252),
                'meta_description' => $this->text($row['meta_description'] ?? null, 297),
            ]);

            // Waktu dan jumlah pembaca mengikuti data lama.
            $article->timestamps = false;
            $article->forceFill([
                'views_count' => max(0, (int) ($row['jumlah_view'] ?? 0)),
                'created_at' => $createdAt,
                'updated_at' => CmsTime::parse($row['updated_date'] ?? null) ?? $createdAt,
            ])->save();

            $article->tags()->sync($this->tags((string) ($row['meta_keywords'] ?? '')));

            return $article;
        });
    }

    private function category(string $slug): Category
    {
        return Category::query()->where('slug', $slug)->first() ?? Category::query()->create([
            'slug' => $slug,
            'name' => $this->name($slug),
            'color' => self::COLORS[Category::query()->count() % count(self::COLORS)],
            'show_in_menu' => true,
            'is_active' => true,
            'sort_order' => (int) Category::query()->max('sort_order') + 1,
        ]);
    }

    /** @return list<int> */
    private function tags(string $keywords): array
    {
        $ids = [];

        foreach (explode(',', $keywords) as $keyword) {
            $keyword = trim($keyword);
            $slug = Str::slug($keyword);

            if ($slug === '') {
                continue;
            }

            $name = $keyword === $slug || isset(self::NAMES[$slug]) ? $this->name($slug) : $keyword;
            $ids[] = (int) Tag::query()->firstOrCreate(['slug' => $slug], ['name' => Str::limit($name, 97)])->id;
        }

        return array_values(array_unique($ids));
    }

    private function name(string $slug): string
    {
        return self::NAMES[$slug] ?? Str::headline($slug);
    }

    /**
     * Isi yang sudah dibersihkan, beserta keterangan gambar utama.
     *
     * @param  array<string, string|null>  $row
     * @return array{0: string, 1: string|null}
     */
    private function content(array $row): array
    {
        $html = (string) $row['isi'];
        $caption = null;

        // Keterangan ilustrasi dipindahkan ke bawah gambar utama.
        $html = (string) preg_replace_callback('~<p class="ai-caption">(.*?)</p>~s', function (array $match) use (&$caption): string {
            $caption ??= Str::limit(trim(html_entity_decode(strip_tags($match[1]), ENT_QUOTES | ENT_HTML5)), 250);

            return '';
        }, $html);

        $source = (string) ($row['og_sumber'] ?? '');

        // Setiap berita saduran harus tetap menyebut sumbernya.
        if (str_starts_with($source, 'https://') && ! str_contains(html_entity_decode($html), $source)) {
            $host = Str::after((string) parse_url($source, PHP_URL_HOST), 'www.');
            $html .= '<p><strong>Sumber:</strong> <a href="'.e($source).'" target="_blank">'.e(self::SOURCES[$host] ?? $host).'</a></p>';
        }

        return [Html::clean($html) ?? '', $caption];
    }

    private function text(?string $value, int $limit): ?string
    {
        $value = trim((string) $value);

        return $value === '' ? null : Str::limit($value, $limit);
    }
}
