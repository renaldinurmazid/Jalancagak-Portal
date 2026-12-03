<?php

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\Category;
use App\Models\Tag;
use App\Support\Portal\Ads;
use App\Support\Portal\Feed;
use App\Support\Portal\Present;
use App\Support\Portal\Query;
use App\Support\Portal\Visitor;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class NewsController extends Controller
{
    private const PER_PAGE = 5;

    private const TIMELINE_STEP = 7;

    public function latest(Request $request): Response
    {
        $category = Feed::category(Query::text($request, 'kategori'));
        $shown = Query::shown($request, self::TIMELINE_STEP);

        $articles = Feed::latestArticles()
            ->when($category, fn (Builder $query) => $query->whereIn('category_id', $category?->selfAndDescendantIds() ?? []))
            // Satu lebih banyak untuk tahu apakah masih ada sisanya.
            ->limit($shown + 1)
            ->get();

        return Inertia::render('portal/latest', [
            'category' => $category->slug ?? '',
            'categories' => array_values(Feed::menu()->map(fn (Category $item) => Present::category($item))->all()),
            'articles' => array_map(
                fn (array $card): array => [...$card, 'dayLabel' => Present::dayLabel((string) $card['dayKey'])],
                Present::articles($articles->take($shown)),
            ),
            'nextShown' => $articles->count() > $shown && $shown < Query::MAX_SHOWN ? $shown + self::TIMELINE_STEP : null,
            ...$this->sidebar($request),
        ]);
    }

    public function show(Request $request, string $slug): Response
    {
        $article = Feed::articles()->with(['author', 'tags', 'corrections'])->where('slug', $slug)->firstOrFail();

        Visitor::readArticle($request, $article);

        $tagIds = $article->tags->modelKeys();
        // Paling banyak berbagi tag, lalu serubrik, lalu terbaru.
        $related = Feed::articles()
            ->whereKeyNot($article->id)
            ->withCount(['tags as shared_tags' => fn (Builder $query) => $query->whereIn('tags.id', $tagIds)])
            ->orderByDesc('shared_tags')
            ->orderByRaw('case when category_id = ? then 0 else 1 end', [$article->category_id])
            ->orderByDesc('published_at')
            ->limit(3)
            ->get();

        return Inertia::render('portal/news-show', [
            'activeNav' => Present::section($article->category)?->slug,
            'article' => Present::articleDetail($article),
            'related' => Present::articles($related),
            'inArticleAd' => Ads::show('in_article', $request),
            ...$this->sidebar($request),
        ]);
    }

    public function category(Request $request, string $slug): Response
    {
        $category = Feed::category($slug) ?? abort(404);

        return $this->listing(
            $request,
            Feed::articles()->whereIn('category_id', $category->selfAndDescendantIds()),
            [
                'activeNav' => Present::section($category)?->slug,
                'breadcrumb' => $category->name,
                'heading' => $category->name,
                'description' => $category->description ?: "Kumpulan berita terbaru seputar {$category->name}.",
                'baseUrl' => route('news.category', $category->slug, false),
            ],
        );
    }

    public function tag(Request $request, string $slug): Response
    {
        $tag = Tag::query()->where('slug', $slug)->firstOrFail();

        return $this->listing(
            $request,
            Feed::articles()->whereHas('tags', fn (Builder $query) => $query->whereKey($tag->id)),
            [
                'activeTag' => $tag->slug,
                'breadcrumb' => "Tag: {$tag->name}",
                'heading' => "#{$tag->name}",
                'description' => $tag->description ?: "Kumpulan berita dengan tag {$tag->name} dari seluruh Jawa Barat.",
                'baseUrl' => route('news.tag', $tag->slug, false),
            ],
        );
    }

    public function search(Request $request): Response
    {
        $keyword = Str::limit(trim(Query::text($request, 'q')), 100, '');
        $term = '%'.addcslashes($keyword, '%_\\').'%';

        $articles = Feed::articles()->when($keyword !== '', fn (Builder $query) => $query->where(
            fn (Builder $query) => $query
                ->where('title', 'like', $term)
                ->orWhere('excerpt', 'like', $term)
                ->orWhereHas('tags', fn (Builder $query) => $query->where('name', 'like', $term))
                ->orWhereHas('category', fn (Builder $query) => $query->where('name', 'like', $term))
                ->orWhereHas('region', fn (Builder $query) => $query->where('name', 'like', $term)),
        ));

        return $this->listing($request, $articles, [
            'breadcrumb' => 'Pencarian',
            'heading' => $keyword === '' ? 'Pencarian Berita' : "Hasil: {$keyword}",
            'description' => $keyword === ''
                ? 'Ketik judul atau topik pada kolom pencarian.'
                : "Berita yang cocok dengan kata kunci “{$keyword}”.",
            'baseUrl' => route('news.search', [], false),
            'keyword' => $keyword,
        ]);
    }

    /**
     * Halaman daftar berita dengan urutan dan penomoran halaman.
     *
     * @param  Builder<Article>  $query
     * @param  array<string, string|null>  $props
     */
    private function listing(Request $request, Builder $query, array $props): Response
    {
        $sort = Query::text($request, 'urutkan') === 'terpopuler' ? 'terpopuler' : 'terbaru';
        $total = (clone $query)->count();
        $lastPage = max(1, (int) ceil($total / self::PER_PAGE));
        $page = min($lastPage, max(1, (int) Query::text($request, 'halaman')));

        $items = $query
            ->when($sort === 'terpopuler', fn (Builder $query) => $query->orderByDesc('views_count'))
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->forPage($page, self::PER_PAGE)
            ->get();

        return Inertia::render('portal/news-list', [
            ...$props,
            'sort' => $sort,
            'articles' => Present::articles($items),
            'pagination' => [
                'page' => $page,
                'lastPage' => $lastPage,
                'from' => $total === 0 ? 0 : ($page - 1) * self::PER_PAGE + 1,
                'to' => ($page - 1) * self::PER_PAGE + $items->count(),
                'total' => $total,
            ],
            ...$this->sidebar($request),
        ]);
    }

    /** @return array<string, mixed> */
    private function sidebar(Request $request): array
    {
        return [
            'trending' => Present::articles(Feed::trending()),
            'popularTags' => Feed::popularTags(),
            'sidebarAds' => [
                'top' => Ads::show('sidebar', $request),
                'bottom' => Ads::show('sidebar_bottom', $request),
            ],
        ];
    }
}
