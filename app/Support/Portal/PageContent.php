<?php

namespace App\Support\Portal;

use App\Cms\Html;

class PageContent
{
    /**
     * HTML halaman yang sudah dibersihkan, dengan Daftar Isi dari judul h2.
     *
     * @return array{html: string, toc: list<array{id: string, title: string}>}
     */
    public static function parse(?string $content): array
    {
        $html = Html::clean($content) ?? '';
        $toc = [];

        $numbered = preg_replace_callback('~<h2>(.*?)</h2>~s', function (array $matches) use (&$toc): string {
            $position = count($toc) + 1;
            $title = trim(html_entity_decode(strip_tags($matches[1]), ENT_QUOTES | ENT_HTML5));
            // Judul yang sudah bernomor tidak dinomori lagi.
            $number = preg_match('/^\d+[.)]/', $title) === 1 ? '' : "{$position}. ";
            $toc[] = ['id' => "bagian-{$position}", 'title' => $number.$title];

            return "<h2 id=\"bagian-{$position}\">{$number}{$matches[1]}</h2>";
        }, $html);

        return ['html' => $numbered ?? $html, 'toc' => $toc];
    }
}
