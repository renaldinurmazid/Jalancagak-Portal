<?php

namespace App\Cms;

use Illuminate\Database\Query\Builder;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Exists;

final class MediaRules
{
    /** Id media yang berupa gambar (bukan video atau dokumen). */
    public static function image(): Exists
    {
        return Rule::exists('media', 'id')->where(fn (Builder $query) => $query->where('mime_type', 'like', 'image/%'));
    }
}
