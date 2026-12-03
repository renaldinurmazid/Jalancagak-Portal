<?php

namespace Tests\Feature;

use Database\Seeders\Dummy\DummyNews;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class DatabaseSeederTest extends TestCase
{
    use RefreshDatabase;

    private const TABLES = [
        'users', 'media', 'regions', 'categories', 'tags', 'articles', 'article_tag',
        'article_corrections', 'article_daily_views', 'comments', 'videos', 'albums',
        'album_photos', 'pages', 'team_members', 'settings', 'tickers',
        'advertisements', 'newsletter_subscribers', 'contact_messages',
    ];

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('public');
    }

    public function test_every_table_is_filled_and_reseeding_adds_nothing(): void
    {
        $this->seed();
        $first = $this->counts();

        $this->seed();

        $this->assertSame($first, $this->counts());
        $this->assertNotContains(0, $first);
        $this->assertSame(27, $first['regions']);
        // Semua berita dummy ditambah tiga contoh yang belum tayang.
        $this->assertSame(DummyNews::all()->count() + 3, $first['articles']);
    }

    public function test_seeded_counters_and_files_are_consistent(): void
    {
        $this->seed();

        foreach (DB::table('articles')->get() as $article) {
            $this->assertEquals(
                DB::table('comments')->where('article_id', $article->id)->where('status', 'approved')->count(),
                $article->comments_count,
            );
            $this->assertEquals(
                DB::table('article_daily_views')->where('article_id', $article->id)->sum('views'),
                $article->views_count,
            );
        }

        foreach (DB::table('media')->pluck('path') as $path) {
            Storage::disk('public')->assertExists($path);
        }
    }

    public function test_dummy_data_is_skipped_in_production(): void
    {
        $this->app['env'] = 'production';

        $this->artisan('db:seed', ['--force' => true])->assertSuccessful();

        $this->assertDatabaseCount('regions', 27);
        $this->assertDatabaseCount('users', 0);
        $this->assertDatabaseCount('articles', 0);
    }

    /**
     * @return array<string, int>
     */
    private function counts(): array
    {
        return collect(self::TABLES)
            ->mapWithKeys(fn (string $table): array => [$table => DB::table($table)->count()])
            ->all();
    }
}
