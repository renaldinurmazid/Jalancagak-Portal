<?php

namespace App\Support\Portal;

use App\Cms\CmsTime;
use App\Models\Album;
use App\Models\Article;
use App\Models\Category;
use App\Models\Tag;
use App\Models\Video;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

/** Query konten yang boleh dilihat pembaca: terbit dan waktunya sudah tiba. */
class Feed
{
    /** @return Builder<Article> */
    public static function articles(): Builder
    {
        return Article::query()->published()->with(['category.parent', 'region', 'cover']);
    }

    /** @return Builder<Article> */
    public static function latestArticles(): Builder
    {
        return self::articles()->orderByDesc('published_at')->orderByDesc('id');
    }

    /**
     * Paling banyak dibaca dalam 7 hari terakhir, lalu sepanjang waktu.
     *
     * @return Collection<int, Article>
     */
    public static function trending(int $limit = 5): Collection
    {
        $from = CmsTime::local(now())->subDays(6)->toDateString();

        return self::articles()
            ->withSum(['dailyViews as recent_views' => fn (Builder $query) => $query->whereDate('date', '>=', $from)], 'views')
            ->orderByDesc('recent_views')
            ->orderByDesc('views_count')
            ->orderByDesc('published_at')
            ->limit($limit)
            ->get();
    }

    /** @return Builder<Video> */
    public static function videos(): Builder
    {
        return Video::query()->published()->with(['category', 'thumbnail']);
    }

    /** @return Builder<Album> */
    public static function albums(): Builder
    {
        return Album::query()->published()->with(['category', 'cover'])->withCount('photos');
    }

    /** Rubrik aktif yang ditampilkan di menu, sesuai urutan di CMS. */
    /** @return Collection<int, Category> */
    public static function menu(): Collection
    {
        return Category::query()
            ->where('show_in_menu', true)
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();
    }

    public static function category(string $slug): ?Category
    {
        return $slug === '' ? null : Category::query()->where('slug', $slug)->where('is_active', true)->first();
    }

    /**
     * Tag yang paling banyak dipakai berita terbit.
     *
     * @return list<array{name: string, slug: string}>
     */
    public static function popularTags(int $limit = 10): array
    {
        $published = Article::query()->published()->select('id');

        return array_values(Tag::query()
            ->whereHas('articles', fn (Builder $query) => $query->whereIn('articles.id', $published))
            ->withCount(['articles' => fn (Builder $query) => $query->whereIn('articles.id', $published)])
            ->orderByDesc('articles_count')
            ->orderBy('name')
            ->limit($limit)
            ->get()
            ->map(Present::tag(...))
            ->all());
    }
}
