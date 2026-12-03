<?php

namespace App\Cms;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

final class Slug
{
    /**
     * Slug yang belum dipakai, termasuk oleh data di tempat sampah.
     *
     * @param  class-string<Model>  $model
     */
    public static function unique(string $model, string $source, mixed $ignoreId = null): string
    {
        $base = Str::slug(Str::limit($source, 180, '')) ?: Str::lower(Str::random(8));
        $slug = $base;

        for ($suffix = 2; $model::query()
            ->withoutGlobalScopes()
            ->where('slug', $slug)
            ->when($ignoreId !== null, fn ($query) => $query->whereKeyNot($ignoreId))
            ->exists(); $suffix++) {
            $slug = "{$base}-{$suffix}";
        }

        return $slug;
    }
}
