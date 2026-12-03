<?php

namespace App\Models;

use App\Enums\CommentStatus;
use App\Enums\ContentStatus;
use App\Models\Concerns\Publishable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable(['category_id', 'region_id', 'author_id', 'cover_media_id', 'title', 'slug', 'excerpt', 'content', 'cover_caption', 'byline', 'status', 'published_at', 'is_headline', 'is_recommended', 'is_sponsored', 'allow_comments', 'reading_minutes', 'meta_title', 'meta_description'])]
class Article extends Model
{
    use Publishable, SoftDeletes;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => ContentStatus::class,
            'published_at' => 'datetime',
            'is_headline' => 'boolean',
            'is_recommended' => 'boolean',
            'is_sponsored' => 'boolean',
            'allow_comments' => 'boolean',
            'reading_minutes' => 'integer',
            'views_count' => 'integer',
            'comments_count' => 'integer',
        ];
    }

    /** @return BelongsTo<User, $this> */
    public function editor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'editor_id');
    }

    /** @return BelongsTo<Media, $this> */
    public function cover(): BelongsTo
    {
        return $this->belongsTo(Media::class, 'cover_media_id');
    }

    /** @return BelongsToMany<Tag, $this> */
    public function tags(): BelongsToMany
    {
        return $this->belongsToMany(Tag::class);
    }

    /** @return HasMany<Comment, $this> */
    public function comments(): HasMany
    {
        return $this->hasMany(Comment::class);
    }

    /** @return HasMany<ArticleCorrection, $this> */
    public function corrections(): HasMany
    {
        return $this->hasMany(ArticleCorrection::class)->orderBy('corrected_at');
    }

    /** @return HasMany<ArticleDailyView, $this> */
    public function dailyViews(): HasMany
    {
        return $this->hasMany(ArticleDailyView::class);
    }

    /** Hitung ulang jumlah komentar yang disetujui. */
    public function refreshCommentsCount(): void
    {
        $this->forceFill([
            'comments_count' => $this->comments()->where('status', CommentStatus::Approved)->count(),
        ])->saveQuietly();
    }
}
