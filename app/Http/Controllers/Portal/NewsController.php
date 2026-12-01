<?php

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use App\Support\Portal\DummyNews;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

/**
 * @phpstan-import-type Article from DummyNews
 */
class NewsController extends Controller
{
    private const PER_PAGE = 5;

    public function latest(Request $request): Response
    {
        $category = $this->queryString($request, 'kategori');
        $category = array_key_exists($category, DummyNews::SECTIONS) ? $category : '';

        $articles = DummyNews::all()
            ->when($category !== '', fn (Collection $articles) => $articles->filter(
                fn (array $article): bool => collect($article['sections'])->contains($category),
            ));

        return Inertia::render('portal/latest', [
            'category' => $category,
            'categories' => collect(DummyNews::SECTIONS)
                ->except('wisata')
                ->map(fn (string $name, string $slug): array => ['name' => $name, 'slug' => $slug])
                ->values(),
            'articles' => array_map(
                fn (array $card): array => [...$card, 'dayLabel' => $this->dayLabel($card['dayKey'])],
                DummyNews::cards($articles->values()),
            ),
            ...$this->sidebar(),
        ]);
    }

    public function show(string $slug): Response
    {
        $article = DummyNews::find($slug) ?? abort(404);

        $related = DummyNews::all()
            ->where('slug', '!=', $slug)
            ->sortByDesc(fn (array $other): int => count(array_intersect($article['tags'], $other['tags'])) * 2
                + count(array_intersect($article['sections'], $other['sections'])))
            ->take(3)
            ->values();

        return Inertia::render('portal/news-show', [
            'activeNav' => $article['sections'][0],
            'article' => DummyNews::detail($article),
            'related' => DummyNews::cards($related),
            ...$this->sidebar(),
        ]);
    }

    public function category(Request $request, string $slug): Response
    {
        $name = DummyNews::SECTIONS[$slug] ?? abort(404);

        return $this->listing(
            $request,
            DummyNews::all()->filter(fn (array $article): bool => collect($article['sections'])->contains($slug)),
            [
                'activeNav' => $slug,
                'breadcrumb' => $name,
                'heading' => $name,
                'description' => "Kumpulan berita terbaru seputar {$name}.",
                'baseUrl' => route('news.category', $slug, false),
            ],
        );
    }

    public function tag(Request $request, string $slug): Response
    {
        $name = DummyNews::tagName($slug) ?? abort(404);

        return $this->listing(
            $request,
            DummyNews::all()->filter(fn (array $article): bool => collect($article['tags'])->contains($name)),
            [
                'activeTag' => $slug,
                'breadcrumb' => "Tag: {$name}",
                'heading' => "#{$name}",
                'description' => $name === 'Transportasi'
                    ? 'Kumpulan berita transportasi Jawa Barat: angkutan umum, jalur baru, tiket terpadu, dan layanan perjalanan.'
                    : "Kumpulan berita dengan tag {$name} dari seluruh Jawa Barat.",
                'baseUrl' => route('news.tag', $slug, false),
            ],
        );
    }

    public function search(Request $request): Response
    {
        $keyword = Str::limit(trim($this->queryString($request, 'q')), 100, '');

        $articles = $keyword === ''
            ? DummyNews::all()
            : DummyNews::all()->filter(fn (array $article): bool => Str::contains(
                implode(' ', [$article['title'], $article['excerpt'], $article['category'], ...$article['tags']]),
                $keyword,
                ignoreCase: true,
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
     * @param  Collection<int, Article>  $articles
     * @param  array<string, string>  $props
     */
    private function listing(Request $request, Collection $articles, array $props): Response
    {
        $sort = $this->queryString($request, 'urutkan') === 'terpopuler' ? 'terpopuler' : 'terbaru';

        if ($sort === 'terpopuler') {
            $articles = $articles->sortByDesc('comments');
        }

        $total = $articles->count();
        $lastPage = max(1, (int) ceil($total / self::PER_PAGE));
        $page = min($lastPage, max(1, (int) $this->queryString($request, 'halaman')));
        $items = $articles->values()->forPage($page, self::PER_PAGE)->values();

        return Inertia::render('portal/news-list', [
            ...$props,
            'sort' => $sort,
            'articles' => DummyNews::cards($items),
            'pagination' => [
                'page' => $page,
                'lastPage' => $lastPage,
                'from' => $total === 0 ? 0 : ($page - 1) * self::PER_PAGE + 1,
                'to' => ($page - 1) * self::PER_PAGE + $items->count(),
                'total' => $total,
            ],
            ...$this->sidebar(),
        ]);
    }

    /**
     * @return array{trending: list<array<string, mixed>>, popularTags: list<array{name: string, slug: string}>}
     */
    private function sidebar(): array
    {
        return [
            'trending' => DummyNews::trending(),
            'popularTags' => DummyNews::popularTags(),
        ];
    }

    /** Parameter query berupa teks; nilai lain (mis. array) diabaikan. */
    private function queryString(Request $request, string $key): string
    {
        $value = $request->query($key);

        return is_string($value) ? $value : '';
    }

    private function dayLabel(string $dayKey): string
    {
        $date = Carbon::parse($dayKey, 'Asia/Jakarta');
        $label = DummyNews::date($dayKey, 'l, j F Y');

        return match (true) {
            $date->isToday() => "Hari ini · {$label}",
            $date->isYesterday() => "Kemarin · {$label}",
            default => $label,
        };
    }
}
