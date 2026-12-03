<?php

namespace Tests\Feature;

use App\Models\Article;
use App\Models\Category;
use App\Models\Media;
use App\Support\Import\SqlDump;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/** Impor berita dari dump SQL situs lama. */
class ImportOldNewsTest extends TestCase
{
    use RefreshDatabase;

    private string $file;

    protected function setUp(): void
    {
        parent::setUp();

        $this->travelTo('2026-12-03 12:00:00');
        Storage::fake('public');
        $this->file = (string) tempnam(sys_get_temp_dir(), 'dump');
        file_put_contents($this->file, <<<'SQL'
            -- phpMyAdmin SQL Dump
            SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
            CREATE TABLE `berita` (`id` bigint(20) NOT NULL, `status` enum('draft','publish') DEFAULT 'publish');
            INSERT INTO `lain` (`a`) VALUES ('x');
            INSERT INTO `berita` (`id`, `slug`, `judul`, `kategori`, `ringkasan`, `isi`, `gambar`, `tanggal_publish`, `jumlah_view`, `meta_title`, `meta_description`, `meta_keywords`, `og_sumber`, `status`, `created_by`, `created_date`, `updated_date`) VALUES
            (1, 'berita-satu', 'Judul \'Satu\'; (uji)', 'motifasi', 'Ringkasan ''satu''.', '<p>Isi satu\r\n</p><p class="ai-caption">Ilustrasi AI; bukan foto kejadian.</p><p class="news-source"><a href="https://contoh.test/a?x=1&amp;y=2">Sumber</a></p><script>alert(1)</script>', 'https://lama.test/img/satu.png', '2026-12-01 07:30:00', 42, NULL, '', 'motifasi, Motifasi, Palestina', 'https://contoh.test/a?x=1&y=2', 'publish', 'Redaksi', '2026-12-01 07:00:00', '2026-12-01 08:00:00'),
            (2, 'berita-dua', 'Judul Dua', 'subang', NULL, '<p>Isi dua</p>', 'https://lama.test/img/hilang.png', '2026-12-02 10:00:00', 0, NULL, NULL, NULL, 'https://pks.id/content/dua', 'publish', 'pks', '2026-12-02 10:00:00', '2026-12-02 10:00:00');
            SQL);
    }

    protected function tearDown(): void
    {
        @unlink($this->file);

        parent::tearDown();
    }

    public function test_dump_values_are_read_like_mysql_reads_them(): void
    {
        $rows = SqlDump::rows((string) file_get_contents($this->file), 'berita');

        $this->assertCount(2, $rows);
        $this->assertSame("Judul 'Satu'; (uji)", $rows[0]['judul']);
        $this->assertSame("Ringkasan 'satu'.", $rows[0]['ringkasan']);
        $this->assertStringContainsString("Isi satu\r\n", (string) $rows[0]['isi']);
        $this->assertNull($rows[1]['ringkasan']);
        $this->assertSame('42', $rows[0]['jumlah_view']);
    }

    public function test_news_are_imported_once_and_missing_images_retried(): void
    {
        $image = UploadedFile::fake()->image('satu.png', 1600, 900)->getContent();
        Http::fake([
            'lama.test/img/satu.png' => Http::response($image),
            'lama.test/img/hilang.png' => Http::sequence()->push('', 404)->push('', 404)->push($image),
        ]);

        $this->artisan('berita:impor', ['berkas' => $this->file])->assertSuccessful();

        $first = Article::query()->where('slug', 'berita-satu')->firstOrFail();
        $this->assertSame("Judul 'Satu'; (uji)", $first->title);
        // 07.30 WIB tersimpan sebagai UTC.
        $this->assertSame('2026-12-01 00:30:00', $first->published_at?->toDateTimeString());
        $this->assertSame('2026-12-01 01:00:00', $first->updated_at?->toDateTimeString());
        $this->assertSame(42, $first->views_count);
        $this->assertSame('Ilustrasi AI; bukan foto kejadian.', $first->cover_caption);
        $this->assertStringNotContainsString('script', (string) $first->content);
        $this->assertStringNotContainsString('Ilustrasi AI', (string) $first->content);
        $this->assertSame(1, substr_count((string) $first->content, 'contoh.test'));
        $this->assertSame('Motivasi', $first->category?->name);
        $this->assertSame(['Motivasi', 'Palestina'], $first->tags()->orderBy('name')->pluck('name')->all());
        $this->assertSame(1280, $first->cover?->width);
        Storage::disk('public')->assertExists((string) $first->cover?->path);

        $second = Article::query()->where('slug', 'berita-dua')->firstOrFail();
        $this->assertNull($second->cover_media_id);
        $this->assertSame('PKS', $second->byline);
        $this->assertStringContainsString('href="https://pks.id/content/dua"', (string) $second->content);

        $first->update(['title' => 'Sudah disunting redaksi']);

        $this->artisan('berita:impor', ['berkas' => $this->file])->assertSuccessful();

        $this->assertSame(2, Article::query()->count());
        $this->assertSame(2, Category::query()->count());
        $this->assertSame(2, Media::query()->count());
        $this->assertSame('Sudah disunting redaksi', $first->refresh()->title);
        $this->assertNotNull($second->refresh()->cover_media_id);

        $this->get('/')->assertOk()->assertInertia(fn (Assert $page) => $page->where('headline.slug', 'berita-dua'));
        $this->get('/berita/berita-satu')->assertOk();
    }

    public function test_dummy_data_is_not_seeded_next_to_real_news(): void
    {
        Http::fake();
        $this->artisan('berita:impor', ['berkas' => $this->file, '--tanpa-gambar' => true])->assertSuccessful();

        $this->seed();

        $this->assertSame(2, Article::query()->count());
        $this->assertDatabaseCount('users', 0);
        Http::assertNothingSent();
    }

    public function test_a_file_without_news_is_refused(): void
    {
        file_put_contents($this->file, "INSERT INTO `lain` (`a`) VALUES ('x');");

        $this->artisan('berita:impor', ['berkas' => $this->file])->assertFailed();
    }
}
