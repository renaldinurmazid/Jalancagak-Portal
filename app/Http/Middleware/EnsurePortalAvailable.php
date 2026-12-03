<?php

namespace App\Http\Middleware;

use App\Models\User;
use App\Support\Portal\PortalData;
use App\Support\Portal\SiteSettings;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

/** Menyiapkan halaman publik: bahasa, mode pemeliharaan, dan data header. */
class EnsurePortalAvailable
{
    public function handle(Request $request, Closure $next): Response
    {
        App::setLocale('id');

        $settings = SiteSettings::load();
        $user = $request->user();

        // Redaksi tetap bisa melihat situs saat pemeliharaan.
        if ($settings->enabled('preferences.maintenance') && ! ($user instanceof User && $user->canAccessCms())) {
            return Inertia::render('portal/maintenance', ['siteName' => $settings->text('site.name')])
                ->toResponse($request)
                ->setStatusCode(503);
        }

        Inertia::share('portal', fn () => PortalData::shared($request));

        return $next($request);
    }
}
