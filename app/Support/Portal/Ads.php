<?php

namespace App\Support\Portal;

use App\Models\Advertisement;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;

class Ads
{
    /** @return Builder<Advertisement> iklan bergambar yang sedang tayang */
    public static function running(): Builder
    {
        return Advertisement::query()
            ->whereNotNull('media_id')
            ->where('is_active', true)
            ->where(fn (Builder $query) => $query->whereNull('starts_at')->orWhere('starts_at', '<=', now()))
            ->where(fn (Builder $query) => $query->whereNull('ends_at')->orWhere('ends_at', '>=', now()));
    }

    /**
     * Satu iklan untuk sebuah slot; bergiliran acak bila lebih dari satu.
     * Tayangan dihitung bila permintaan pembacanya diberikan.
     *
     * @return array{title: string, image: string, alt: string, href: string}|null
     */
    public static function show(string $placement, ?Request $request = null): ?array
    {
        $ad = self::running()->with('media')->where('placement', $placement)->inRandomOrder()->first();

        if ($ad?->media === null) {
            return null;
        }

        if ($request !== null && ! Visitor::isBot($request)) {
            Advertisement::query()->whereKey($ad->id)->toBase()->increment('impressions_count');
        }

        return [
            'title' => $ad->title,
            'image' => $ad->media->url(),
            'alt' => $ad->alt_text ?: $ad->title,
            'href' => route('ads.click', $ad->id, false),
        ];
    }
}
