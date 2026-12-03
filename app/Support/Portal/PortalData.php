<?php

namespace App\Support\Portal;

use App\Cms\CmsTime;
use App\Models\Article;
use App\Models\Category;
use App\Models\Page;
use App\Models\Ticker;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;

class PortalData
{
    /** Urutan tautan halaman bawaan di footer. */
    private const PAGE_ORDER = ['tentang-kami', 'redaksi', 'kontak-kami', 'pedoman-media-siber', 'disclaimer', 'kebijakan-privasi'];

    private const NETWORKS = ['facebook', 'x', 'instagram', 'youtube'];

    /**
     * Data header dan footer yang dipakai semua halaman portal.
     *
     * @return array<string, mixed>
     */
    public static function shared(Request $request, bool $countAds = true): array
    {
        $settings = SiteSettings::load();
        $now = CmsTime::local(now());
        $socials = [];

        foreach (self::NETWORKS as $network) {
            $url = $settings->text("social.{$network}");

            if (str_starts_with($url, 'https://')) {
                $socials[] = ['network' => $network, 'url' => $url];
            }
        }

        return [
            'today' => $now->translatedFormat('l, j M Y'),
            'year' => $now->year,
            'site' => [
                'name' => $settings->text('site.name'),
                'tagline' => $settings->text('site.tagline'),
                'description' => $settings->text('site.description'),
            ],
            'logo' => [
                // "Terang" untuk latar putih, "gelap" untuk latar hijau.
                'light' => $settings->imageUrl('branding.logo_light') ?? '/assets/images/jalancagak-logo.svg',
                'dark' => $settings->imageUrl('branding.logo_dark') ?? '/assets/images/jalancagak-logo-white.svg',
            ],
            'categories' => array_values(Feed::menu()->map(fn (Category $category): array => ['name' => $category->name, 'slug' => $category->slug])->all()),
            'pages' => self::pageLinks(),
            'socials' => $socials,
            'tickers' => self::tickers(),
            'newsletterForm' => $settings->enabled('preferences.newsletter_form'),
            'headerAd' => Ads::show('header', $countAds ? $request : null),
        ];
    }

    /**
     * @return array{suggestions: list<array<string, mixed>>}
     */
    public static function notFound(): array
    {
        return ['suggestions' => Present::articles(Feed::trending(4))];
    }

    /** @return list<array{label: string, href: string}> */
    private static function pageLinks(): array
    {
        $pages = Page::query()->orderBy('id')->get()->keyBy('slug');
        $links = [];

        foreach (self::PAGE_ORDER as $slug) {
            $page = $pages->pull($slug);

            // Redaksi, Tentang Kami, dan Kontak tetap ada walau belum punya naskah.
            $label = match ($slug) {
                'redaksi' => 'Redaksi',
                'tentang-kami' => 'Tentang Kami',
                'kontak-kami' => 'Kontak Kami',
                default => null,
            };

            if ($page !== null) {
                if (! $page->is_published || ! $page->show_in_footer) {
                    continue;
                }

                $label = $page->title;
            }

            if ($label !== null) {
                $links[] = ['label' => $label, 'href' => "/{$slug}"];
            }
        }

        foreach ($pages->where('is_published', true)->where('show_in_footer', true) as $page) {
            $links[] = ['label' => $page->title, 'href' => "/{$page->slug}"];
        }

        return $links;
    }

    /** @return list<array{id: int, title: string, href: string|null}> */
    private static function tickers(): array
    {
        return array_values(Ticker::query()
            ->with('article')
            ->where('is_active', true)
            ->where(fn (Builder $query) => $query->whereNull('starts_at')->orWhere('starts_at', '<=', now()))
            ->where(fn (Builder $query) => $query->whereNull('ends_at')->orWhere('ends_at', '>=', now()))
            // Teks yang menaut ke berita belum tayang disembunyikan agar judulnya tidak bocor.
            ->where(fn (Builder $query) => $query->whereNull('article_id')->orWhereIn('article_id', Article::query()->published()->select('id')))
            ->orderBy('sort_order')
            ->orderByDesc('id')
            ->get()
            ->map(fn (Ticker $ticker): array => [
                'id' => (int) $ticker->id,
                'title' => $ticker->title,
                'href' => $ticker->article ? route('news.show', $ticker->article->slug, false) : ($ticker->url ?: null),
            ])
            ->all());
    }
}
