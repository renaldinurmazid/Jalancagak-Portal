<?php

namespace Tests\Feature;

use App\Models\Article;
use App\Models\Page;
use App\Models\Tag;
use App\Models\Video;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/** Halaman publik yang dibaca dari database, dengan data contoh dari seeder. */
class PortalTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Data contoh bertanggal sekitar 1 Desember 2026.
        $this->travelTo('2026-12-03 05:00:00');
        Storage::fake('public');
        $this->seed();
    }

    /**
     * @return array<string, array{string, string}>
     */
    public static function pages(): array
    {
        return [
            'beranda' => ['/', 'portal/home'],
            'berita terbaru' => ['/berita-terbaru', 'portal/latest'],
            'detail berita' => ['/berita/uji-coba-kereta-bandung-raya-dimulai', 'portal/news-show'],
            'kategori' => ['/kategori/jawa-barat', 'portal/news-list'],
            'tag' => ['/tag/transportasi', 'portal/news-list'],
            'pencarian' => ['/cari?q=kereta', 'portal/news-list'],
            'galeri foto' => ['/foto', 'portal/photo-gallery'],
            'album' => ['/foto/pagi-di-kaki-gunung', 'portal/album-show'],
            'galeri video' => ['/video', 'portal/video-gallery'],
            'video' => ['/video/fajar-pertama-priangan', 'portal/video-show'],
            'tentang kami' => ['/tentang-kami', 'portal/about'],
            'kontak kami' => ['/kontak-kami', 'portal/contact'],
            'redaksi' => ['/redaksi', 'portal/editorial'],
            'pedoman media siber' => ['/pedoman-media-siber', 'portal/document'],
            'disclaimer' => ['/disclaimer', 'portal/document'],
            'kebijakan privasi' => ['/kebijakan-privasi', 'portal/document'],
        ];
    }

    #[DataProvider('pages')]
    public function test_portal_page_can_be_opened_by_guests(string $url, string $component): void
    {
        $this->get($url)
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component($component)->has('portal.categories', 8));
    }

    public function test_only_published_articles_are_readable(): void
    {
        foreach (Article::query()->published()->pluck('slug') as $slug) {
            $this->get("/berita/{$slug}")->assertOk();
        }

        foreach (['contoh-berita-draf', 'contoh-berita-menunggu-review', 'contoh-berita-terjadwal'] as $slug) {
            $this->get("/berita/{$slug}")->assertNotFound();
        }

        $this->get('/cari?q=Contoh')
            ->assertInertia(fn (Assert $page) => $page->where('pagination.total', 0));
    }

    public function test_changes_in_the_database_show_on_the_portal(): void
    {
        $article = Article::query()->where('slug', 'contoh-berita-draf')->firstOrFail();
        $article->update(['title' => 'Jembatan Baru Diresmikan', 'status' => 'published', 'published_at' => now(), 'is_headline' => true]);
        Article::query()->whereKeyNot($article->id)->update(['is_headline' => false]);

        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('headline.title', 'Jembatan Baru Diresmikan'));
        $this->get('/berita-terbaru')->assertInertia(fn (Assert $page) => $page->where('articles.0.title', 'Jembatan Baru Diresmikan'));
        $this->get('/cari?q=jembatan')->assertInertia(fn (Assert $page) => $page->where('pagination.total', 1));

        $article->delete();

        $this->get("/berita/{$article->slug}")->assertNotFound();
        $this->get('/cari?q=jembatan')->assertInertia(fn (Assert $page) => $page->where('pagination.total', 0));
    }

    /**
     * @return array<string, array{string}>
     */
    public static function missingPages(): array
    {
        return [
            'alamat tidak dikenal' => ['/halaman-tidak-ada'],
            'berita tidak ada' => ['/berita/tidak-ada'],
            'tag tidak ada' => ['/tag/tidak-ada'],
            'kategori tidak ada' => ['/kategori/tidak-ada'],
            'video tidak ada' => ['/video/tidak-ada'],
            'album tidak ada' => ['/foto/tidak-ada'],
        ];
    }

    #[DataProvider('missingPages')]
    public function test_missing_page_shows_the_portal_404(string $url): void
    {
        $this->get($url)
            ->assertNotFound()
            ->assertInertia(fn (Assert $page) => $page->component('portal/not-found')->has('suggestions', 4)->has('portal.site'));
    }

    public function test_listing_is_sorted_and_paginated(): void
    {
        $total = Tag::query()->where('slug', 'transportasi')->firstOrFail()->articles()->count();
        $lastPage = (int) ceil($total / 5);

        $this->get('/tag/transportasi?halaman=2')
            ->assertInertia(fn (Assert $page) => $page
                ->where('pagination.page', 2)
                ->where('pagination.from', 6)
                ->where('pagination.total', $total));

        Article::query()->where('slug', 'kawasan-sekitar-stasiun-ditata-untuk-pejalan-kaki')->update(['views_count' => 999_999]);

        $this->get('/tag/transportasi?urutkan=terpopuler')
            ->assertInertia(fn (Assert $page) => $page->where('articles.0.slug', 'kawasan-sekitar-stasiun-ditata-untuk-pejalan-kaki'));

        $this->get('/tag/transportasi?halaman=999')
            ->assertInertia(fn (Assert $page) => $page->where('pagination.page', $lastPage));
    }

    public function test_unexpected_query_values_are_ignored(): void
    {
        $this->get('/cari?q[]=a&halaman[]=b&urutkan[]=c')->assertOk();
        $this->get('/berita-terbaru?kategori[]=a&tampil[]=1')->assertOk();
        $this->get('/foto?kategori[]=a&tampil=-5')->assertOk();
        $this->get('/video?tampil=999999999999999999999')->assertOk();
    }

    public function test_latest_news_can_be_filtered_and_extended(): void
    {
        $this->get('/berita-terbaru?kategori=olahraga')
            ->assertInertia(fn (Assert $page) => $page->where('category', 'olahraga')->has('articles', 3)->where('nextShown', null));

        $this->get('/berita-terbaru')->assertInertia(fn (Assert $page) => $page->has('articles', 7)->where('nextShown', 14));
        $this->get('/berita-terbaru?tampil=14')->assertInertia(fn (Assert $page) => $page->has('articles', 14));
    }

    public function test_home_does_not_repeat_recommendations_in_the_regional_block(): void
    {
        $this->get('/')->assertInertia(fn (Assert $page) => $page
            ->where('regional', function ($regional) use ($page): bool {
                $recommended = collect($page->toArray()['props']['recommendations'])->pluck('slug');

                return collect($regional['articles'])->pluck('slug')->intersect($recommended)->isEmpty();
            }));
    }

    public function test_draft_video_and_album_are_hidden(): void
    {
        Video::query()->where('slug', 'fajar-pertama-priangan')->update(['status' => 'draft']);

        $this->get('/video/fajar-pertama-priangan')->assertNotFound();
    }

    public function test_youtube_link_becomes_a_player(): void
    {
        $video = Video::query()->where('slug', 'fajar-pertama-priangan')->firstOrFail();

        $this->get("/video/{$video->slug}")->assertInertia(fn (Assert $page) => $page->where('video.youtubeId', null));

        foreach (['https://www.youtube.com/watch?v=abcDEF12345', 'https://youtu.be/abcDEF12345?t=3', 'https://www.youtube.com/shorts/abcDEF12345'] as $url) {
            $video->update(['video_url' => $url]);

            $this->get("/video/{$video->slug}")->assertInertia(fn (Assert $page) => $page->where('video.youtubeId', 'abcDEF12345'));
        }
    }

    public function test_pages_from_the_cms_are_published_and_cleaned(): void
    {
        $page = Page::query()->create([
            'title' => 'Info Iklan',
            'slug' => 'info-iklan',
            'content' => '<h2>Tarif</h2><p onclick="x()">Hubungi kami.</p><script>alert(1)</script><h2>2. Kontak</h2>',
            'is_published' => true,
            'show_in_footer' => true,
        ]);

        $this->get('/info-iklan')->assertOk()->assertInertia(fn (Assert $inertia) => $inertia
            ->component('portal/document')
            ->where('document.toc.0.title', '1. Tarif')
            ->where('document.toc.1.title', '2. Kontak')
            ->where('document.html', fn (string $html) => str_contains($html, '<h2 id="bagian-1">1. Tarif</h2>')
                && ! str_contains($html, 'script') && ! str_contains($html, 'onclick'))
            ->where('portal.pages', fn ($links) => collect($links)->contains('href', '/info-iklan')));

        $page->update(['is_published' => false]);

        $this->get('/info-iklan')->assertNotFound();
        $this->get('/')->assertInertia(fn (Assert $inertia) => $inertia
            ->where('portal.pages', fn ($links) => ! collect($links)->contains('href', '/info-iklan')));
    }

    public function test_portal_works_before_any_content_exists(): void
    {
        Article::query()->forceDelete();
        Video::query()->forceDelete();
        Page::query()->delete();

        foreach (['/', '/berita-terbaru', '/cari', '/foto', '/video', '/redaksi', '/tentang-kami', '/kontak-kami'] as $url) {
            $this->get($url)->assertOk();
        }

        $this->get('/disclaimer')->assertNotFound();
    }
}
