<?php

namespace Tests\Feature;

use App\Models\Advertisement;
use App\Models\Article;
use App\Models\Comment;
use App\Models\ContactMessage;
use App\Models\NewsletterSubscriber;
use App\Models\Setting;
use App\Models\Ticker;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Testing\TestResponse;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/** Kiriman pembaca, pencatatan kunjungan, iklan, dan pengaturan situs. */
class PortalInteractionTest extends TestCase
{
    use RefreshDatabase;

    private const SLUG = 'jalur-pendakian-gunung-dibuka-kembali';

    protected function setUp(): void
    {
        parent::setUp();

        $this->travelTo('2026-12-03 05:00:00');
        Storage::fake('public');
        $this->seed();
    }

    public function test_a_visit_is_counted_once_per_session(): void
    {
        $article = $this->article();
        $views = $article->views_count;
        $today = fn (string $column): int => (int) $article->dailyViews()->whereDate('date', '2026-12-03')->sum($column);

        $this->get('/berita/'.self::SLUG, ['User-Agent' => 'Mozilla/5.0 (iPhone) Mobile'])->assertOk();
        $this->get('/berita/'.self::SLUG)->assertOk();

        $this->assertSame($views + 1, $this->article()->views_count);
        $this->assertSame(1, $today('views'));
        $this->assertSame(1, $today('mobile_views'));
        // Membaca tidak mengubah tanggal "diperbarui" di CMS.
        $this->assertEquals($article->updated_at, $this->article()->updated_at);

        $this->flushSession();
        $this->get('/berita/'.self::SLUG, ['User-Agent' => 'Mozilla/5.0 (Macintosh)'])->assertOk();
        $this->flushSession();
        $this->get('/berita/'.self::SLUG, ['User-Agent' => 'Googlebot/2.1'])->assertOk();

        $this->assertSame($views + 2, $this->article()->views_count);
        $this->assertSame(2, $today('views'));
        $this->assertSame(1, $today('mobile_views'));
    }

    public function test_comment_waits_for_moderation(): void
    {
        $count = $this->article()->comments_count;

        $this->comment()->assertSessionHasNoErrors()->assertRedirect();

        $comment = Comment::query()->where('email', 'tono@example.test')->firstOrFail();
        $this->assertSame('pending', $comment->status->value);
        $this->assertSame($count, $this->article()->comments_count);
        $this->get('/berita/'.self::SLUG)->assertDontSee('Komentar percobaan');

        $comment->update(['status' => 'approved']);

        $this->get('/berita/'.self::SLUG)
            ->assertDontSee('tono@example.test')
            ->assertInertia(fn (Assert $page) => $page->where('article.commentTotal', $count + 1));
    }

    public function test_comment_and_reply_show_at_once_without_moderation(): void
    {
        $this->preferences(['comment_moderation' => false]);
        $this->comment()->assertSessionHasNoErrors();
        $parent = Comment::query()->where('email', 'tono@example.test')->firstOrFail();

        $this->comment(['message' => 'Balasan percobaan', 'parent_id' => $parent->id])->assertSessionHasNoErrors();

        $this->get('/berita/'.self::SLUG)->assertInertia(fn (Assert $page) => $page
            ->where('article.commentList', fn ($list) => collect($list)->firstWhere('id', $parent->id)['replies'][0]['text'] === 'Balasan percobaan'));
    }

    public function test_invalid_comments_are_refused(): void
    {
        $foreign = Comment::query()->where('article_id', '!=', $this->article()->id)->where('status', 'approved')->firstOrFail();
        $before = Comment::query()->count();

        $this->comment(['email' => 'bukan-email', 'message' => ''])->assertSessionHasErrors(['email', 'message']);
        $this->comment(['parent_id' => $foreign->id])->assertSessionHasErrors('parent_id');
        // Robot yang mengisi jebakan dijawab biasa tetapi tidak disimpan.
        $this->comment(['website' => 'http://spam.test'])->assertSessionHasNoErrors();

        $this->article()->update(['allow_comments' => false]);
        $this->comment()->assertForbidden();
        $this->post('/berita/contoh-berita-draf/komentar', [])->assertNotFound();

        $this->assertSame($before, Comment::query()->count());
    }

    public function test_forms_are_rate_limited(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->comment(['message' => "Komentar {$i}"])->assertSessionHasNoErrors();
        }

        $this->comment()->assertSessionHasErrors('form');
    }

    public function test_contact_message_reaches_the_inbox(): void
    {
        $data = ['name' => 'Tono', 'email' => 'tono@example.test', 'phone' => '0812 0000', 'subject' => 'Kerja sama', 'message' => 'Halo redaksi'];

        $this->post('/kontak-kami', $data)->assertSessionHasErrors('consent');
        $this->post('/kontak-kami', [...$data, 'subject' => 'Lainnya', 'consent' => true])->assertSessionHasErrors('subject');
        $this->post('/kontak-kami', [...$data, 'consent' => true])->assertSessionHasNoErrors();

        $message = ContactMessage::query()->where('email', 'tono@example.test')->sole();
        $this->assertSame('new', $message->status);
        $this->assertNotNull($message->consented_at);
    }

    public function test_newsletter_needs_confirmation_and_can_be_stopped(): void
    {
        Mail::fake();

        $this->post('/buletin', ['email' => 'Tono@Example.test', 'source' => 'footer'])->assertSessionHasNoErrors();

        $subscriber = NewsletterSubscriber::query()->where('email', 'tono@example.test')->sole();
        $this->assertSame('pending', $subscriber->status);
        $this->assertSame('footer', $subscriber->source);

        // Membuka tautan saja belum mengubah apa pun.
        $this->get("/buletin/konfirmasi/{$subscriber->token}")->assertOk();
        $this->assertSame('pending', $subscriber->refresh()->status);

        $this->post("/buletin/konfirmasi/{$subscriber->token}")->assertRedirect();
        $this->assertSame('active', $subscriber->refresh()->status);

        $this->post("/buletin/berhenti/{$subscriber->token}")->assertRedirect();
        $this->assertSame('unsubscribed', $subscriber->refresh()->status);

        // Tautan konfirmasi lama tidak mengaktifkannya lagi.
        $this->post("/buletin/konfirmasi/{$subscriber->token}");
        $this->assertSame('unsubscribed', $subscriber->refresh()->status);

        $this->get('/buletin/konfirmasi/salah')->assertNotFound();
    }

    public function test_newsletter_email_carries_the_confirmation_link(): void
    {
        $this->post('/buletin', ['email' => 'tono@example.test'])->assertSessionHasNoErrors();

        $token = NewsletterSubscriber::query()->where('email', 'tono@example.test')->sole()->token;
        $messages = app('mailer')->getSymfonyTransport()->messages();

        $this->assertCount(1, $messages);
        $this->assertStringContainsString("/buletin/konfirmasi/{$token}", (string) $messages[0]->getOriginalMessage()->getTextBody());
    }

    public function test_newsletter_form_can_be_switched_off(): void
    {
        $this->preferences(['newsletter_form' => false]);

        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('portal.newsletterForm', false));
        $this->post('/buletin', ['email' => 'tono@example.test'])->assertNotFound();
    }

    public function test_ads_count_impressions_and_clicks_while_running(): void
    {
        $ad = Advertisement::query()->where('placement', 'header')->sole();
        [$impressions, $clicks] = [$ad->impressions_count, $ad->clicks_count];

        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('portal.headerAd.title', $ad->title));
        $this->get("/iklan/{$ad->id}/klik")->assertRedirect('/kontak-kami');

        $this->assertSame($impressions + 1, $ad->refresh()->impressions_count);
        $this->assertSame($clicks + 1, $ad->clicks_count);

        $ad->update(['ends_at' => now()->subMinute()]);

        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('portal.headerAd', null));
        $this->get("/iklan/{$ad->id}/klik")->assertNotFound();
    }

    public function test_ticker_does_not_leak_unpublished_headlines(): void
    {
        Ticker::query()->create([
            'article_id' => Article::query()->where('slug', 'contoh-berita-terjadwal')->value('id'),
            'title' => 'Judul rahasia',
            'is_active' => true,
        ]);

        $this->get('/')->assertDontSee('Judul rahasia')
            ->assertInertia(fn (Assert $page) => $page->has('portal.tickers', 3));
    }

    public function test_site_settings_are_used_by_the_portal(): void
    {
        Setting::query()->updateOrCreate(['key' => 'social'], ['value' => ['instagram' => 'https://instagram.com/contoh', 'x' => null]]);
        Setting::query()->updateOrCreate(['key' => 'site'], ['value' => ['name' => 'Portal Uji', 'description' => 'Deskripsi uji']]);

        $this->get('/')->assertInertia(fn (Assert $page) => $page
            ->where('portal.site.name', 'Portal Uji')
            ->where('portal.site.description', 'Deskripsi uji')
            ->where('portal.socials', [['network' => 'instagram', 'url' => 'https://instagram.com/contoh']]));
    }

    public function test_maintenance_mode_closes_the_site_to_readers_only(): void
    {
        $this->preferences(['maintenance' => true]);

        foreach (['/', '/berita/'.self::SLUG, '/disclaimer'] as $url) {
            $this->get($url)->assertStatus(503)->assertInertia(fn (Assert $page) => $page->component('portal/maintenance'));
        }

        $this->comment()->assertStatus(503);
        $this->get('/login')->assertOk();

        $this->actingAs(User::query()->where('email', 'admin@jalancagak.test')->sole())->get('/')->assertOk();
    }

    private function article(): Article
    {
        return Article::query()->where('slug', self::SLUG)->sole();
    }

    /** @param  array<string, mixed>  $overrides */
    private function comment(array $overrides = []): TestResponse
    {
        return $this->from('/berita/'.self::SLUG)->post('/berita/'.self::SLUG.'/komentar', [
            'name' => 'Tono',
            'email' => 'tono@example.test',
            'message' => 'Komentar percobaan',
            ...$overrides,
        ]);
    }

    /** @param  array<string, bool>  $values */
    private function preferences(array $values): void
    {
        Setting::query()->updateOrCreate(['key' => 'preferences'], ['value' => [
            'comment_moderation' => true, 'newsletter_form' => true, 'maintenance' => false, ...$values,
        ]]);
    }
}
