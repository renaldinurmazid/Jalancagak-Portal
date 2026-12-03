<?php

namespace App\Cms;

use Illuminate\Support\Str;

final class Initials
{
    /** Dua huruf awal untuk avatar. */
    public static function of(string $name): string
    {
        $words = preg_split('/\s+/', trim($name)) ?: [];
        $letters = count($words) > 1
            ? Str::substr($words[0], 0, 1).Str::substr($words[1], 0, 1)
            : Str::substr($words[0] ?? '', 0, 2);

        return Str::upper($letters);
    }
}
