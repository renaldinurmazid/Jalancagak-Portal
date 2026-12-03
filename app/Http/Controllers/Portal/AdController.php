<?php

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use App\Models\Advertisement;
use App\Support\Portal\Ads;
use App\Support\Portal\Visitor;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class AdController extends Controller
{
    /** Catat klik lalu teruskan ke alamat tujuan yang diisi admin. */
    public function click(Request $request, int $ad): RedirectResponse
    {
        $record = Ads::running()->findOrFail($ad);

        if (! Visitor::isBot($request)) {
            Advertisement::query()->whereKey($record->id)->toBase()->increment('clicks_count');
        }

        return redirect()->away($record->target_url ?: '/');
    }
}
