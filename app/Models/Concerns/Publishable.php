<?php

namespace App\Models\Concerns;

use App\Enums\ContentStatus;
use App\Models\Category;
use App\Models\Region;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Perilaku bersama untuk konten yang punya alur terbit: berita, video, album.
 */
trait Publishable
{
    /**
     * Konten yang sudah tampil untuk publik (bukan draf dan bukan terjadwal).
     *
     * @param  Builder<static>  $query
     */
    public function scopePublished(Builder $query): void
    {
        $query->where('status', ContentStatus::Published)->where('published_at', '<=', now());
    }

    /** @return BelongsTo<Category, $this> */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /** @return BelongsTo<Region, $this> */
    public function region(): BelongsTo
    {
        return $this->belongsTo(Region::class);
    }

    /** @return BelongsTo<User, $this> */
    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'author_id');
    }
}
