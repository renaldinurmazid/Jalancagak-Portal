<?php

namespace App\Support\Portal;

use Illuminate\Http\Request;

/** Pembacaan parameter alamat halaman publik. */
class Query
{
    /** Batas "Muat Lebih Banyak" agar satu halaman tidak terlalu berat. */
    public const MAX_SHOWN = 200;

    /** Parameter berupa teks; nilai lain (mis. array) diabaikan. */
    public static function text(Request $request, string $key): string
    {
        $value = $request->query($key);

        return is_string($value) ? $value : '';
    }

    /** Jumlah item yang diminta lewat ?tampil=, paling sedikit satu langkah. */
    public static function shown(Request $request, int $step): int
    {
        return min(self::MAX_SHOWN, max($step, (int) self::text($request, 'tampil')));
    }
}
