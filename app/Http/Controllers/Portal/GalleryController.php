<?php

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use App\Models\AlbumPhoto;
use App\Models\Category;
use App\Support\Portal\Feed;
use App\Support\Portal\Present;
use App\Support\Portal\Query;
use App\Support\Portal\Visitor;
use App\Support\Portal\YouTube;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class GalleryController extends Controller
{
    private const ALBUM_STEP = 9;

    private const VIDEO_STEP = 8;

    public function photos(Request $request): Response
    {
        // Pilihan rubrik hanya yang memang punya album.
        $categories = Category::query()
            ->whereIn('id', Feed::albums()->toBase()->select('category_id'))
            ->orderBy('name')
            ->get();
        $category = $categories->firstWhere('slug', Query::text($request, 'kategori'));

        $featured = $category === null
            ? Feed::albums()->orderByDesc('is_featured')->orderByDesc('published_at')->first()
            : null;
        $shown = Query::shown($request, self::ALBUM_STEP);

        $albums = Feed::albums()
            ->when($category, fn (Builder $query) => $query->where('category_id', $category?->id))
            ->when($featured, fn (Builder $query) => $query->whereKeyNot($featured?->id))
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->limit($shown + 1)
            ->get();

        return Inertia::render('portal/photo-gallery', [
            'activeNav' => 'foto',
            'category' => $category->slug ?? '',
            'categories' => array_values($categories->map(fn (Category $item) => Present::category($item))->all()),
            'featured' => $featured === null ? null : Present::album($featured),
            'albums' => Present::albums($albums->take($shown)),
            'nextShown' => $albums->count() > $shown && $shown < Query::MAX_SHOWN ? $shown + self::ALBUM_STEP : null,
        ]);
    }

    public function album(Request $request, string $slug): Response
    {
        $album = Feed::albums()->with(['photos.media', 'tags', 'region'])->where('slug', $slug)->firstOrFail();

        Visitor::watch($request, $album);

        return Inertia::render('portal/album-show', [
            'activeNav' => 'foto',
            'album' => [
                ...Present::album($album),
                'region' => $album->region->name ?? null,
                'tags' => array_values($album->tags->map(Present::tag(...))->all()),
                'items' => array_values($album->photos
                    ->filter(fn (AlbumPhoto $photo): bool => $photo->media !== null)
                    ->map(fn (AlbumPhoto $photo): array => [
                        'id' => (int) $photo->id,
                        'url' => (string) $photo->media?->url(),
                        'alt' => $photo->media?->alt ?: $album->title,
                        'caption' => $photo->caption ?: ($photo->media->caption ?? ''),
                        'credit' => $photo->media->credit ?? '',
                    ])->all()),
            ],
            'related' => Present::albums(Feed::albums()->whereKeyNot($album->id)->orderByDesc('published_at')->limit(3)->get()),
        ]);
    }

    public function videos(Request $request): Response
    {
        $featuredFirst = Feed::videos()->orderByDesc('is_featured')->orderByDesc('published_at')->orderByDesc('id')->limit(6)->get();
        $shown = Query::shown($request, self::VIDEO_STEP);

        $videos = Feed::videos()
            ->whereKeyNot($featuredFirst->modelKeys())
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->limit($shown + 1)
            ->get();
        $featured = $featuredFirst->first();

        return Inertia::render('portal/video-gallery', [
            'activeNav' => 'video',
            'featured' => $featured === null ? null : Present::video($featured),
            'playlist' => Present::videos($featuredFirst->skip(1)),
            'videos' => Present::videos($videos->take($shown)),
            'nextShown' => $videos->count() > $shown && $shown < Query::MAX_SHOWN ? $shown + self::VIDEO_STEP : null,
        ]);
    }

    public function video(Request $request, string $slug): Response
    {
        $video = Feed::videos()->with(['tags', 'region'])->where('slug', $slug)->firstOrFail();

        Visitor::watch($request, $video);

        $related = Feed::videos()
            ->whereKeyNot($video->id)
            ->orderByRaw('case when category_id = ? then 0 else 1 end', [$video->category_id])
            ->orderByDesc('published_at')
            ->limit(4)
            ->get();

        return Inertia::render('portal/video-show', [
            'activeNav' => 'video',
            'video' => [
                ...Present::video($video),
                'region' => $video->region->name ?? null,
                'tags' => array_values($video->tags->map(Present::tag(...))->all()),
                'youtubeId' => YouTube::id($video->video_url),
            ],
            'related' => Present::videos($related),
        ]);
    }
}
