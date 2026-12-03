<?php

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Support\Portal\Ads;
use App\Support\Portal\Feed;
use App\Support\Portal\Present;
use App\Support\Portal\SiteSettings;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $settings = SiteSettings::load();

        // Berita utama pilihan redaksi; bila belum ada, yang terbaru.
        $headline = Feed::latestArticles()->where('is_headline', true)->first() ?? Feed::latestArticles()->first();
        $shown = $headline === null ? [] : [$headline->id];

        $highlights = Feed::latestArticles()->whereKeyNot($shown)->limit(4)->get();
        $shown = [...$shown, ...$highlights->modelKeys()];

        $popular = Feed::trending(7);
        $recommendations = Feed::latestArticles()->where('is_recommended', true)->limit(4)->get();

        return Inertia::render('portal/home', [
            'activeNav' => 'home',
            'seo' => [
                'title' => $settings->text('seo.title', $settings->text('site.tagline')),
                'description' => $settings->text('seo.description', $settings->text('site.description')),
            ],
            'headline' => $headline === null ? null : Present::article($headline),
            'highlights' => Present::articles($highlights),
            'popular' => Present::articles($popular),
            // Rekomendasi tampil di sebelahnya, jadi tidak diulang di sini.
            'regional' => $this->section('jawa-barat', 5, [...$shown, ...$recommendations->modelKeys()]),
            'recommendations' => Present::articles($recommendations),
            'spotlight' => $this->spotlight(),
            'videos' => Present::videos(Feed::videos()->orderByDesc('is_featured')->orderByDesc('published_at')->limit(4)->get()),
            'latest' => Present::articles(Feed::latestArticles()->whereKeyNot($shown)->limit(3)->get()),
            'trending' => Present::articles($popular->take(4)),
            'bannerAd' => Ads::show('footer', $request),
        ]);
    }

    /**
     * Carousel satu rubrik: Ekonomi bila ada isinya, kalau tidak rubrik menu
     * pertama selain Jawa Barat yang punya berita.
     *
     * @return array{name: string, slug: string, articles: list<array<string, mixed>>}|null
     */
    private function spotlight(): ?array
    {
        foreach (['ekonomi', ...Feed::menu()->pluck('slug')->all()] as $slug) {
            $section = $slug === 'jawa-barat' ? null : $this->section((string) $slug, 8);

            if ($section !== null) {
                return $section;
            }
        }

        return null;
    }

    /**
     * Blok berita satu rubrik beserta sub-rubriknya.
     *
     * @param  array<int, mixed>  $except
     * @return array{name: string, slug: string, articles: list<array<string, mixed>>}|null
     */
    private function section(string $slug, int $limit, array $except = []): ?array
    {
        $category = Feed::category($slug);

        if ($category === null) {
            return null;
        }

        /** @var Collection<int, Article> $articles */
        $articles = Feed::latestArticles()
            ->whereIn('category_id', $category->selfAndDescendantIds())
            ->whereKeyNot($except)
            ->limit($limit)
            ->get();

        return $articles->isEmpty() ? null : [
            'name' => $category->name,
            'slug' => $category->slug,
            'articles' => Present::articles($articles),
        ];
    }
}
