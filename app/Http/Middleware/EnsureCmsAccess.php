<?php

namespace App\Http\Middleware;

use App\Enums\UserRole;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Symfony\Component\HttpFoundation\Response;

/** Hanya akun aktif yang punya peran; bisa dibatasi, mis. "cms:admin". */
class EnsureCmsAccess
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();
        $allowed = $roles === []
            ? $user?->canAccessCms()
            : $user?->hasRole(...array_map(UserRole::from(...), array_values($roles)));

        abort_unless($allowed === true, 403, 'Akun Anda tidak punya akses ke bagian ini.');

        // Pesan validasi CMS berbahasa Indonesia.
        App::setLocale('id');

        return $next($request);
    }
}
