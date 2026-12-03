<?php

namespace App\Providers;

use App\Models\User;
use App\Support\Portal\PortalData;
use Carbon\CarbonImmutable;
use Illuminate\Auth\Events\Login;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;
use Inertia\ExceptionResponse;
use Inertia\Inertia;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->configureErrorPages();
        $this->configureRateLimits();

        // "Terakhir masuk" pada daftar pengguna.
        Event::listen(function (Login $event): void {
            if ($event->user instanceof User) {
                $event->user->forceFill(['last_login_at' => now()])->saveQuietly();
            }
        });
    }

    /**
     * Tampilkan halaman 404 portal untuk alamat yang tidak ditemukan.
     */
    protected function configureErrorPages(): void
    {
        Inertia::handleExceptionsUsing(function (ExceptionResponse $response) {
            if ($response->statusCode() !== 404 || $response->request->expectsJson() || $response->request->is('api/*', 'admin/*')) {
                return null;
            }

            return $response->render('portal/not-found', [
                ...PortalData::notFound(),
                'portal' => PortalData::shared($response->request, countAds: false),
            ])->withSharedData();
        });
    }

    /** Membatasi kiriman formulir publik per alamat IP. */
    protected function configureRateLimits(): void
    {
        RateLimiter::for('portal-forms', fn (Request $request) => Limit::perMinute(5)
            ->by($request->ip().'|'.$request->route()?->getName())
            ->response(fn () => back()->withErrors(['form' => 'Terlalu banyak kiriman. Coba lagi dalam satu menit.'])));
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
