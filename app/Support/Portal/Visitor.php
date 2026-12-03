<?php

namespace App\Support\Portal;

use App\Cms\CmsTime;
use App\Models\Album;
use App\Models\Article;
use App\Models\Video;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/** Pencatatan kunjungan pembaca. */
class Visitor
{
    private const SESSION_KEY = 'portal.seen';

    public static function isBot(Request $request): bool
    {
        $agent = (string) $request->userAgent();

        return $agent === '' || preg_match('/bot|crawl|spider|slurp|facebookexternalhit|preview|curl|wget/i', $agent) === 1;
    }

    /** Satu kunjungan per sesi, termasuk rekap harian untuk Terpopuler. */
    public static function readArticle(Request $request, Article $article): void
    {
        if (! self::firstVisit($request, "berita:{$article->id}")) {
            return;
        }

        $mobile = preg_match('/mobile|android|iphone|ipod/i', (string) $request->userAgent()) === 1 ? 1 : 0;

        DB::transaction(function () use ($article, $mobile): void {
            // Lewat query dasar agar tanggal "diperbarui" di CMS tidak berubah.
            Article::query()->whereKey($article->id)->toBase()->increment('views_count');

            DB::table('article_daily_views')->upsert(
                [[
                    'article_id' => $article->id,
                    'date' => CmsTime::local(now())->toDateString(),
                    'views' => 1,
                    'mobile_views' => $mobile,
                ]],
                ['article_id', 'date'],
                [
                    'views' => DB::raw('article_daily_views.views + 1'),
                    'mobile_views' => DB::raw("article_daily_views.mobile_views + {$mobile}"),
                ],
            );
        });
    }

    public static function watch(Request $request, Video|Album $content): void
    {
        if (self::firstVisit($request, $content->getTable().":{$content->id}")) {
            $content->newQuery()->whereKey($content->id)->toBase()->increment('views_count');
        }
    }

    private static function firstVisit(Request $request, string $key): bool
    {
        if (self::isBot($request) || ! $request->hasSession()) {
            return false;
        }

        $seen = (array) $request->session()->get(self::SESSION_KEY, []);

        if (in_array($key, $seen, true)) {
            return false;
        }

        $request->session()->put(self::SESSION_KEY, array_slice([...$seen, $key], -200));

        return true;
    }
}
