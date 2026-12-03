<?php

namespace App\Cms;

use Symfony\Component\HtmlSanitizer\HtmlSanitizer;
use Symfony\Component\HtmlSanitizer\HtmlSanitizerConfig;

/** Membersihkan HTML dari editor agar tidak bisa menyisipkan skrip. */
final class Html
{
    public const MAX_LENGTH = 200_000;

    public static function clean(mixed $html): ?string
    {
        if (! is_string($html) || trim($html) === '') {
            return null;
        }

        $config = (new HtmlSanitizerConfig)
            ->allowRelativeLinks()
            ->allowRelativeMedias()
            ->allowLinkSchemes(['http', 'https', 'mailto'])
            ->allowMediaSchemes(['http', 'https'])
            ->forceAttribute('a', 'rel', 'noopener noreferrer')
            // Bawaannya 20.000 karakter dan akan memotong berita panjang.
            ->withMaxInputLength(-1);

        foreach (['p', 'br', 'hr', 'h2', 'h3', 'h4', 'strong', 'b', 'em', 'i', 'u', 's', 'code', 'pre', 'blockquote', 'footer', 'ul', 'li'] as $element) {
            $config = $config->allowElement($element);
        }

        $config = $config
            ->allowElement('ol', ['start'])
            ->allowElement('a', ['href', 'title', 'target'])
            ->allowElement('img', ['src', 'alt', 'title']);

        return (new HtmlSanitizer($config))->sanitize($html);
    }

    /** True bila tidak ada teks maupun gambar. */
    public static function isBlank(string $html): bool
    {
        $text = html_entity_decode(strip_tags($html, ['img']));

        return preg_replace('/[\s\x{00A0}]+/u', '', $text) === '';
    }
}
