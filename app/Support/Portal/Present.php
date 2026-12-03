<?php

namespace App\Support\Portal;

use App\Cms\CmsTime;
use App\Cms\Html;
use App\Cms\Initials;
use App\Enums\CommentStatus;
use App\Models\Album;
use App\Models\Article;
use App\Models\ArticleCorrection;
use App\Models\Category;
use App\Models\Comment;
use App\Models\Tag;
use App\Models\Video;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;

/** Mengubah data CMS menjadi bentuk yang dipakai halaman portal. */
class Present
{
    public const PLACEHOLDER = '/assets/images/placeholder.svg';

    private const CORRECTIONS = ['koreksi' => 'Koreksi', 'ralat' => 'Ralat', 'hak_jawab' => 'Hak jawab'];

    /**
     * @return array{slug: string, title: string, excerpt: string, category: string, region: string, image: string, date: string, time: string, dayKey: string, comments: int}
     */
    public static function article(Article $article): array
    {
        // Pratinjau draf belum punya waktu terbit.
        $published = CmsTime::local($article->published_at ?? now());
        $category = $article->category->name ?? '';

        return [
            'slug' => $article->slug,
            'title' => $article->title,
            'excerpt' => $article->excerpt ?? '',
            'category' => $category,
            'region' => $article->region->name ?? $category,
            'image' => $article->cover?->url() ?? self::PLACEHOLDER,
            'date' => $published->translatedFormat('j M Y'),
            'time' => $published->format('H.i'),
            'dayKey' => $published->toDateString(),
            'comments' => (int) $article->comments_count,
        ];
    }

    /**
     * @param  iterable<int, Article>  $articles
     * @return list<array<string, mixed>>
     */
    public static function articles(iterable $articles): array
    {
        return array_values(Collection::make($articles)->map(self::article(...))->all());
    }

    /**
     * Isi lengkap halaman detail berita.
     *
     * @return array<string, mixed>
     */
    public static function articleDetail(Article $article, bool $withComments = true): array
    {
        $published = CmsTime::local($article->published_at ?? now());
        $author = $article->byline ?: ($article->author->name ?? 'Redaksi');
        $comments = $withComments ? self::comments($article) : [];

        return [
            ...self::article($article),
            'fullDate' => $published->translatedFormat('l, j M Y · H.i').' WIB',
            'author' => ['name' => $author, 'initials' => Initials::of($author)],
            'readingMinutes' => (int) $article->reading_minutes,
            'section' => self::category(self::section($article->category)),
            'categoryLink' => self::category($article->category),
            'tags' => array_values($article->tags->map(self::tag(...))->all()),
            'caption' => $article->cover_caption ?? '',
            // Dibersihkan lagi sebelum ditampilkan sebagai HTML.
            'body' => Html::clean($article->content) ?? '',
            'sponsored' => (bool) $article->is_sponsored,
            'allowComments' => (bool) $article->allow_comments,
            'metaTitle' => $article->meta_title ?: $article->title,
            'metaDescription' => $article->meta_description ?: ($article->excerpt ?? ''),
            'corrections' => array_values($article->corrections->map(fn (ArticleCorrection $correction): array => [
                'id' => (int) $correction->id,
                'type' => self::CORRECTIONS[$correction->type] ?? 'Koreksi',
                'date' => CmsTime::display($correction->corrected_at).' WIB',
                'note' => $correction->note,
            ])->all()),
            'commentList' => $comments,
            'commentTotal' => array_sum(array_map(fn (array $comment): int => 1 + count($comment['replies']), $comments)),
        ];
    }

    /** Rubrik utama (induk teratas) dari sebuah rubrik. */
    public static function section(?Category $category): ?Category
    {
        $seen = [];

        while ($category?->parent && ! in_array($category->id, $seen, true)) {
            $seen[] = $category->id;
            $category = $category->parent;
        }

        return $category;
    }

    /** @return array{name: string, slug: string}|null */
    public static function category(?Category $category): ?array
    {
        return $category === null ? null : ['name' => $category->name, 'slug' => $category->slug];
    }

    /** @return array{name: string, slug: string} */
    public static function tag(Tag $tag): array
    {
        return ['name' => $tag->name, 'slug' => $tag->slug];
    }

    /**
     * @return array{slug: string, title: string, category: string, image: string, duration: string, date: string, description: string}
     */
    public static function video(Video $video): array
    {
        $seconds = (int) $video->duration_seconds;

        return [
            'slug' => $video->slug,
            'title' => $video->title,
            'category' => $video->category->name ?? '',
            'image' => $video->thumbnail?->url() ?? self::PLACEHOLDER,
            'duration' => $seconds === 0 ? '' : sprintf('%02d:%02d', intdiv($seconds, 60), $seconds % 60),
            'date' => CmsTime::date($video->published_at),
            'description' => $video->description ?? '',
        ];
    }

    /**
     * @param  iterable<int, Video>  $videos
     * @return list<array<string, mixed>>
     */
    public static function videos(iterable $videos): array
    {
        return array_values(Collection::make($videos)->map(self::video(...))->all());
    }

    /**
     * Album harus dimuat dengan jumlah foto (photos_count).
     *
     * @return array{slug: string, title: string, category: string, image: string, photos: int, date: string, description: string}
     */
    public static function album(Album $album): array
    {
        return [
            'slug' => $album->slug,
            'title' => $album->title,
            'category' => $album->category->name ?? '',
            'image' => $album->cover?->url() ?? self::PLACEHOLDER,
            'photos' => (int) $album->getAttribute('photos_count'),
            'date' => CmsTime::date($album->published_at),
            'description' => $album->description ?? '',
        ];
    }

    /**
     * @param  iterable<int, Album>  $albums
     * @return list<array<string, mixed>>
     */
    public static function albums(iterable $albums): array
    {
        return array_values(Collection::make($albums)->map(self::album(...))->all());
    }

    /** "Hari ini · …", "Kemarin · …", atau tanggal lengkap menurut WIB. */
    public static function dayLabel(string $dayKey): string
    {
        $date = CarbonImmutable::parse($dayKey, CmsTime::ZONE)->settings(['locale' => 'id']);
        $label = $date->translatedFormat('l, j F Y');

        return match (true) {
            $date->isToday() => "Hari ini · {$label}",
            $date->isYesterday() => "Kemarin · {$label}",
            default => $label,
        };
    }

    /**
     * Komentar yang disetujui beserta balasannya. Email tidak ikut dikirim.
     *
     * @return list<array{id: int, name: string, initials: string, time: string, text: string, replies: list<array{id: int, name: string, initials: string, time: string, text: string}>}>
     */
    private static function comments(Article $article): array
    {
        $approved = $article->comments()->where('status', CommentStatus::Approved)->oldest()->oldest('id')->get();
        $replies = $approved->whereNotNull('parent_id')->groupBy('parent_id');

        return array_values($approved->whereNull('parent_id')->map(fn (Comment $comment): array => [
            ...self::comment($comment),
            'replies' => array_values($replies->get($comment->id, new Collection)->map(self::comment(...))->all()),
        ])->all());
    }

    /** @return array{id: int, name: string, initials: string, time: string, text: string} */
    private static function comment(Comment $comment): array
    {
        return [
            'id' => (int) $comment->id,
            'name' => $comment->name,
            'initials' => Initials::of($comment->name),
            'time' => CmsTime::ago($comment->created_at),
            'text' => $comment->body,
        ];
    }
}
