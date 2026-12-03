<?php

namespace App\Support\Portal;

class YouTube
{
    /** Id video dari tautan YouTube, atau null bila tidak dikenali. */
    public static function id(?string $url): ?string
    {
        $pattern = '~^https://(?:www\.|m\.)?(?:youtu\.be/|youtube\.com/(?:watch\?(?:[^#\s]*&)?v=|embed/|shorts/|live/))([A-Za-z0-9_-]{11})(?![A-Za-z0-9_-])~';

        return preg_match($pattern, (string) $url, $matches) === 1 ? $matches[1] : null;
    }
}
