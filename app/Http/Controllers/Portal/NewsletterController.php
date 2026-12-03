<?php

namespace App\Http\Controllers\Portal;

use App\Cms\Resources\SubscriberResource;
use App\Http\Controllers\Controller;
use App\Models\NewsletterSubscriber;
use App\Support\Portal\SiteSettings;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Mail\Message;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

/** Langganan buletin dengan konfirmasi lewat email. */
class NewsletterController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $settings = SiteSettings::load();
        abort_unless($settings->enabled('preferences.newsletter_form'), 404);

        $data = $request->validate([
            'email' => ['required', 'email', 'max:255'],
            'source' => ['nullable', Rule::in(array_keys(SubscriberResource::SOURCES))],
        ], [], ['email' => 'alamat email']);

        // Isian jebakan hanya terisi oleh robot; jawab seolah berhasil.
        if (! $request->filled('website')) {
            $email = Str::lower($data['email']);
            $subscriber = NewsletterSubscriber::query()->firstOrNew(['email' => $email]);

            // Jawaban sama untuk alamat yang sudah aktif agar daftar pelanggan tidak bisa ditebak.
            if ($subscriber->status !== 'active' && ! $this->recentlyMailed($email)) {
                $subscriber->fill([
                    'status' => 'pending',
                    'token' => $subscriber->token ?: Str::random(64),
                    'source' => $subscriber->source ?: ($data['source'] ?? null),
                    'unsubscribed_at' => null,
                    'ip_address' => $request->ip(),
                ])->save();

                if (! $this->sendConfirmation($subscriber, $settings)) {
                    return back()->withErrors(['email' => 'Email konfirmasi gagal dikirim. Coba lagi nanti.']);
                }
            }
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => $this->mailIsOnlyLogged() && ! app()->isProduction()
            ? 'Pendaftaran tercatat. Email belum dikonfigurasi, jadi tautan konfirmasi hanya ada di log.'
            : 'Hampir selesai. Buka email Anda untuk mengonfirmasi langganan.']);

        return back();
    }

    public function confirmation(string $token): Response
    {
        return $this->page('confirm', $this->subscriber($token));
    }

    public function confirm(string $token): RedirectResponse
    {
        $subscriber = $this->subscriber($token);

        // Tautan lama tidak mengaktifkan lagi alamat yang sudah berhenti.
        if ($subscriber->status === 'pending') {
            $subscriber->fill(['status' => 'active', 'verified_at' => now()])->save();
        }

        return to_route('newsletter.confirm', $token);
    }

    public function unsubscription(string $token): Response
    {
        return $this->page('unsubscribe', $this->subscriber($token));
    }

    public function unsubscribe(string $token): RedirectResponse
    {
        $subscriber = $this->subscriber($token);

        if ($subscriber->status !== 'unsubscribed') {
            $subscriber->fill(['status' => 'unsubscribed', 'unsubscribed_at' => now()])->save();
        }

        return to_route('newsletter.unsubscribe', $token);
    }

    private function subscriber(string $token): NewsletterSubscriber
    {
        return NewsletterSubscriber::query()->where('token', $token)->firstOrFail();
    }

    /** Halaman berisi tombol, agar pemindai tautan email tidak ikut menjalankan aksi. */
    private function page(string $action, NewsletterSubscriber $subscriber): Response
    {
        return Inertia::render('portal/newsletter', [
            'action' => $action,
            'email' => $subscriber->email,
            'status' => $subscriber->status,
            'submitUrl' => route("newsletter.{$action}.store", $subscriber->token, false),
        ]);
    }

    /** Membatasi email ke satu alamat agar formulir tidak dipakai membanjiri orang lain. */
    private function recentlyMailed(string $email): bool
    {
        return ! RateLimiter::attempt('newsletter:'.sha1($email), 3, fn (): bool => true, 3600);
    }

    private function sendConfirmation(NewsletterSubscriber $subscriber, SiteSettings $settings): bool
    {
        $name = $settings->text('site.name');
        $text = "Halo,\n\nAlamat ini didaftarkan untuk buletin {$name}.\n"
            .'Konfirmasi langganan: '.$this->link('newsletter.confirm', $subscriber)."\n\n"
            ."Abaikan email ini bila Anda tidak mendaftar.\n"
            .'Berhenti berlangganan: '.$this->link('newsletter.unsubscribe', $subscriber)."\n";

        try {
            Mail::raw($text, function (Message $mail) use ($subscriber, $settings, $name): void {
                $mail->to($subscriber->email)->subject("Konfirmasi langganan {$name}");

                $from = $settings->text('newsletter.sender_email');

                if ($from !== '') {
                    $mail->from($from, $settings->text('newsletter.sender_name', $name));
                }
            });
        } catch (Throwable $error) {
            report($error);

            return false;
        }

        return true;
    }

    private function link(string $route, NewsletterSubscriber $subscriber): string
    {
        $path = route($route, $subscriber->token, false);

        // Di production alamat diambil dari APP_URL, bukan dari header permintaan.
        return app()->isProduction() ? rtrim((string) config('app.url'), '/').$path : url($path);
    }

    private function mailIsOnlyLogged(): bool
    {
        return in_array(config('mail.default'), ['log', 'array'], true);
    }
}
