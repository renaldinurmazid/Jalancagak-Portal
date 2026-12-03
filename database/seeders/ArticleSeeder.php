<?php

namespace Database\Seeders;

use Database\Seeders\Concerns\SavesRows;
use Database\Seeders\Dummy\DummyNews;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use RuntimeException;

/**
 * @phpstan-import-type Article from DummyNews
 */
class ArticleSeeder extends Seeder
{
    use SavesRows;

    private const HEADLINE = 'jalur-pendakian-gunung-dibuka-kembali';

    private const RECOMMENDED = [
        'padu-padan-busana-kerja-dari-kain-khas-sunda',
        'tiga-pantai-tenang-untuk-menutup-akhir-tahun',
        'taman-bacaan-keliling-hadir-di-kampung-nelayan',
        'resep-hangat-khas-priangan-saat-musim-hujan',
    ];

    private const MODERATION_SAMPLE = 'uji-coba-kereta-bandung-raya-dimulai';

    private const CORRECTION_SAMPLE = 'penerbangan-perintis-tambah-rute-ke-wilayah-selatan';

    /** Contoh yang belum tayang: [judul, status, gambar]. Yang "published" dijadwalkan. */
    private const UNPUBLISHED = [
        'contoh-berita-draf' => ['Contoh Draf: Liputan Pasar Tradisional', 'draft', 'kuliner'],
        'contoh-berita-menunggu-review' => ['Contoh Review: Persiapan Libur Sekolah', 'review', 'buku'],
        'contoh-berita-terjadwal' => ['Contoh Terjadwal: Agenda Awal Tahun', 'published', 'kantor'],
    ];

    /** @var array<string, int> */
    private array $categories = [];

    /** @var array<string, int> */
    private array $users = [];

    /** @return list<string> alamat semua berita contoh */
    public static function slugs(): array
    {
        return [...array_values(DummyNews::all()->pluck('slug')->all()), ...array_keys(self::UNPUBLISHED)];
    }

    public function run(): void
    {
        $this->categories = $this->idsBySlug('categories');
        $tags = $this->idsBySlug('tags');

        foreach (UserSeeder::ACCOUNTS as $role => [, $email]) {
            $id = DB::table('users')->where('email', $email)->value('id');
            $this->users[$role] = is_numeric($id) ? (int) $id : throw new RuntimeException('Jalankan UserSeeder lebih dulu.');
        }

        $articles = DummyNews::all();
        $trending = DummyNews::TRENDING;
        $latestDate = Carbon::parse($articles->max('publishedAt') ?? 'today')->startOfDay();

        foreach ($articles as $article) {
            $detail = DummyNews::detail($article);
            $rank = array_search($article['slug'], $trending, true);
            // Angka tayang tetap sama setiap kali seeder dijalankan.
            $views = $rank === false
                ? 300 + crc32($article['slug']) % 1500
                : 9000 - $rank * 1000;

            $id = $this->article($article, [
                'content' => $this->html($detail['body']),
                'cover_caption' => $detail['caption'],
                'reading_minutes' => $detail['readingMinutes'],
                'status' => 'published',
                'published_at' => $this->fromWib($article['publishedAt']),
                'is_headline' => $article['slug'] === self::HEADLINE,
                'is_recommended' => in_array($article['slug'], self::RECOMMENDED, true),
                'views_count' => $views,
            ]);

            foreach ($article['tags'] as $tag) {
                DB::table('article_tag')->insertOrIgnore(['article_id' => $id, 'tag_id' => $tags[Str::slug($tag)]]);
            }

            $this->dailyViews($id, $views, $latestDate);
            $this->comments($id, $article, $detail['commentList']);

            if ($article['slug'] === self::CORRECTION_SAMPLE) {
                $this->save('article_corrections', ['article_id' => $id, 'type' => 'koreksi'], [
                    'user_id' => $this->users['editor'],
                    'note' => 'Contoh koreksi: jadwal keberangkatan telah diperbarui sesuai keterangan operator.',
                    'corrected_at' => $this->fromWib($article['publishedAt'])->addHours(2),
                ]);
            }
        }

        $this->unpublishedSamples();
    }

    /**
     * @param  Article  $article
     * @param  array<string, mixed>  $values
     */
    private function article(array $article, array $values): int
    {
        $categorySlug = Str::slug($article['category']);

        return $this->save('articles', ['slug' => $article['slug']], [
            'category_id' => $this->categories[$categorySlug]
                ?? throw new RuntimeException("Rubrik [{$categorySlug}] belum ada."),
            'region_id' => $this->regionId($article),
            'author_id' => $this->users['reporter'],
            'editor_id' => $this->users['editor'],
            'cover_media_id' => DB::table('media')
                ->where('path', 'media/dummy/'.basename($article['image']))
                ->value('id'),
            'title' => $article['title'],
            'excerpt' => $article['excerpt'],
            'byline' => 'Tim Redaksi',
            'meta_description' => $article['excerpt'],
            ...$values,
        ]);
    }

    /**
     * Wilayah dari label berita, atau dari nama daerah di judul.
     * Bila ada kota dan kabupaten bernama sama, kota yang dipilih.
     *
     * @param  Article  $article
     */
    private function regionId(array $article): ?int
    {
        $names = DB::table('regions')->pluck('name')->unique()
            ->sortByDesc(fn (mixed $name): int => strlen((string) $name));

        $name = $names->contains($article['region'])
            ? $article['region']
            : $names->first(fn (mixed $name): bool => str_contains($article['title'], (string) $name));

        if ($name === null) {
            return null;
        }

        $id = DB::table('regions')->where('name', $name)->orderByDesc('type')->value('id');

        return is_numeric($id) ? (int) $id : null;
    }

    /**
     * @param  list<array<string, mixed>>  $blocks
     */
    private function html(array $blocks): string
    {
        return implode("\n", array_map(fn (array $block): string => match ($block['type']) {
            'heading' => '<h2>'.e($block['text']).'</h2>',
            'quote' => '<blockquote><p>'.e($block['text']).'</p><footer>'.e($block['source']).'</footer></blockquote>',
            'list' => '<ol>'.implode('', array_map(
                fn (string $item): string => '<li>'.e($item).'</li>',
                $block['items'],
            )).'</ol>',
            default => '<p>'.e($block['text']).'</p>',
        }, $blocks));
    }

    /** Sebar total tayang ke 30 hari terakhir; hari yang lebih baru lebih ramai. */
    private function dailyViews(int $articleId, int $total, Carbon $to): void
    {
        $weights = array_map(
            fn (int $ago): int => 20 + crc32("{$articleId}-{$ago}") % 25 + max(0, 30 - $ago),
            range(0, 29),
        );
        $sum = array_sum($weights);
        $views = array_map(fn (int $weight): int => intdiv($total * $weight, $sum), $weights);
        // Sisa pembulatan masuk ke hari terakhir.
        $views[0] += $total - array_sum($views);

        $rows = array_map(fn (int $ago): array => [
            'article_id' => $articleId,
            'date' => $to->copy()->subDays($ago)->toDateString(),
            'views' => $views[$ago],
            // Sekitar 64–76% pembaca memakai ponsel.
            'mobile_views' => intdiv($views[$ago] * (64 + crc32("{$ago}-{$articleId}") % 13), 100),
        ], range(0, 29));

        DB::table('article_daily_views')->upsert($rows, ['article_id', 'date'], ['views', 'mobile_views']);
    }

    /**
     * @param  Article  $article
     * @param  list<array{name: string, initials: string, time: string, text: string}>  $comments
     */
    private function comments(int $articleId, array $article, array $comments): void
    {
        $publishedAt = $this->fromWib($article['publishedAt']);
        $firstId = null;

        foreach ($comments as $index => $comment) {
            $id = $this->comment($articleId, $comment['name'], $comment['text'], [
                'status' => 'approved',
                'moderated_by' => $this->users['editor'],
                'moderated_at' => $publishedAt->copy()->addMinutes(($index + 1) * 5 + 1),
                'created_at' => $publishedAt->copy()->addMinutes(($index + 1) * 5),
            ]);
            $firstId ??= $id;
        }

        // Contoh antrean moderasi untuk CMS.
        if ($article['slug'] === self::MODERATION_SAMPLE) {
            $this->comment($articleId, 'Nadia Putri', 'Setuju, jadwal pagi perlu ditambah.', [
                'parent_id' => $firstId,
                'status' => 'pending',
            ]);
            $this->comment($articleId, 'Akun Promo', 'Contoh komentar spam berisi promosi.', ['status' => 'spam']);
        }

        DB::table('articles')->where('id', $articleId)->update([
            'comments_count' => DB::table('comments')
                ->where('article_id', $articleId)
                ->where('status', 'approved')
                ->count(),
        ]);
    }

    /**
     * @param  array<string, mixed>  $values
     */
    private function comment(int $articleId, string $name, string $body, array $values): int
    {
        return $this->save('comments', ['article_id' => $articleId, 'name' => $name, 'body' => $body], [
            'email' => Str::slug($name, '.').'@example.test',
            ...$values,
        ]);
    }

    /** Berita yang belum tayang, untuk mencoba alur redaksi di CMS. */
    private function unpublishedSamples(): void
    {
        foreach (self::UNPUBLISHED as $slug => [$title, $status, $image]) {
            $publishedAt = $status === 'published' ? now()->addMonth() : null;

            $this->save('articles', ['slug' => $slug], [
                'category_id' => $this->categories['jawa-barat'],
                'author_id' => $this->users['reporter'],
                'cover_media_id' => DB::table('media')->where('path', "media/dummy/{$image}.webp")->value('id'),
                'title' => $title,
                'excerpt' => 'Berita contoh yang belum tayang.',
                'content' => '<p>Isi berita contoh.</p>',
                'status' => $status,
                'published_at' => $publishedAt,
            ]);
        }
    }
}
