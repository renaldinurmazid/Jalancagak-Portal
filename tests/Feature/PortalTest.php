<?php

namespace Tests\Feature;

use App\Support\Portal\DummyNews;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class PortalTest extends TestCase
{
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
            'galeri video' => ['/video', 'portal/video-gallery'],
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
            ->assertInertia(fn (Assert $page) => $page->component($component)->has('portal.ticker'));
    }

    public function test_every_dummy_article_and_tag_has_a_page(): void
    {
        foreach (DummyNews::all() as $article) {
            $this->get(route('news.show', $article['slug']))->assertOk();
        }

        foreach (DummyNews::popularTags() as $tag) {
            $this->get(route('news.tag', $tag['slug']))
                ->assertInertia(fn (Assert $page) => $page->where('pagination.total', fn (int $total) => $total > 0));
        }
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
        ];
    }

    #[DataProvider('missingPages')]
    public function test_missing_page_shows_the_portal_404(string $url): void
    {
        $this->get($url)
            ->assertNotFound()
            ->assertInertia(fn (Assert $page) => $page->component('portal/not-found')->has('suggestions', 4)->has('portal.ticker'));
    }

    public function test_listing_is_sorted_and_paginated(): void
    {
        $this->get('/tag/transportasi?halaman=2')
            ->assertInertia(fn (Assert $page) => $page
                ->where('pagination.page', 2)
                ->where('pagination.from', 6));

        $this->get('/tag/transportasi?urutkan=terpopuler&halaman=999')
            ->assertInertia(fn (Assert $page) => $page
                ->where('sort', 'terpopuler')
                ->where('pagination.page', fn (int $page) => $page === 2));
    }

    public function test_unexpected_query_values_are_ignored(): void
    {
        $this->get('/cari?q[]=a&halaman[]=b&urutkan[]=c')->assertOk();
        $this->get('/berita-terbaru?kategori[]=a')->assertOk();
    }

    public function test_latest_news_can_be_filtered_by_category(): void
    {
        $this->get('/berita-terbaru?kategori=olahraga')
            ->assertInertia(fn (Assert $page) => $page
                ->where('category', 'olahraga')
                ->has('articles', 3));
    }
}
