<?php

namespace Tests\Feature\Admin;

use App\Enums\CommentStatus;
use App\Enums\UserRole;
use App\Models\Article;
use App\Models\Category;
use App\Models\Comment;
use App\Models\ContactMessage;
use App\Models\Media;
use App\Models\NewsletterSubscriber;
use App\Models\Ticker;
use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminUiTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private User $editor;

    private User $reporter;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('public');
        $this->seed();

        $this->admin = User::query()->where('role', UserRole::Admin)->firstOrFail();
        $this->editor = User::query()->where('role', UserRole::Editor)->firstOrFail();
        $this->reporter = User::query()->where('role', UserRole::Reporter)->firstOrFail();
    }

    public function test_dashboard_numbers_come_from_the_database(): void
    {
        $this->actingAs($this->admin)->get('/dashboard?hari=30')
            ->assertInertia(fn (Assert $page) => $page
                ->has('overview.stats', 4)
                ->where('overview.stats.0.value', Article::query()->count())
                ->has('overview.chart.points', 30)
                ->has('overview.latest', 2)
                ->has('overview.popular', 6)
                ->has('overview.categories', 8)
                ->where('cms.messages', 2));

        $this->actingAs($this->reporter)->get('/dashboard?hari=999')
            ->assertInertia(fn (Assert $page) => $page
                ->has('overview.chart.points', 12)
                ->where('overview.comments', null)
                ->where('cms.messages', null));
    }

    public function test_tabs_count_each_status(): void
    {
        $this->actingAs($this->editor)->get('/admin/berita?tab=draf')
            ->assertInertia(fn (Assert $page) => $page
                ->where('activeTab', 'draf')
                ->where('tabs.0.count', Article::query()->count())
                ->has('rows', 1));
    }

    public function test_bulk_actions_skip_records_the_user_cannot_change(): void
    {
        $draft = Article::query()->where('slug', 'contoh-berita-draf')->firstOrFail();
        $live = Article::query()->published()->firstOrFail();

        $this->actingAs($this->reporter)
            ->post('/admin/berita/massal', ['action' => 'delete', 'ids' => [$draft->id, $live->id]]);

        $this->assertSoftDeleted($draft);
        $this->assertNotSoftDeleted($live);

        $this->actingAs($this->editor)
            ->post('/admin/berita/massal', ['action' => 'hancurkan', 'ids' => [$live->id]])
            ->assertSessionHasErrors('action');

        $pending = Comment::query()->where('status', CommentStatus::Pending)->firstOrFail();
        $this->actingAs($this->editor)->post('/admin/komentar/massal', ['action' => 'approve', 'ids' => [$pending->id]]);
        $this->assertSame(CommentStatus::Approved, $pending->refresh()->status);
    }

    public function test_rows_can_be_toggled_and_reordered(): void
    {
        $ticker = Ticker::query()->orderBy('sort_order')->firstOrFail();

        $this->actingAs($this->editor)->post("/admin/teks-berjalan/{$ticker->id}/saklar/is_active");
        $this->assertFalse($ticker->refresh()->is_active);

        $this->actingAs($this->editor)->post("/admin/teks-berjalan/{$ticker->id}/saklar/title")->assertNotFound();

        $ids = Category::query()->whereNull('parent_id')->where('show_in_menu', true)->orderBy('sort_order')->pluck('id')->all();
        $reversed = array_reverse($ids);

        $this->actingAs($this->editor)->post('/admin/rubrik/urutkan', ['ids' => $reversed])->assertSessionHasNoErrors();

        $this->assertSame($reversed, Category::query()->whereKey($ids)->orderBy('sort_order')->pluck('id')->all());
        $this->actingAs($this->editor)->post('/admin/tag/urutkan', ['ids' => [1]])->assertNotFound();
    }

    public function test_show_in_ticker_switch_manages_the_ticker(): void
    {
        $article = Article::query()->where('slug', 'mural-warga-hidupkan-sudut-kota-lama-bandung')->firstOrFail();
        $base = [
            'title' => $article->title, 'slug' => $article->slug, 'content' => $article->content,
            'status' => 'published', 'category_id' => $article->category_id,
        ];

        $this->actingAs($this->editor)->put("/admin/berita/{$article->id}", [...$base, 'show_in_ticker' => true])->assertSessionHasNoErrors();
        $this->assertDatabaseHas('tickers', ['article_id' => $article->id, 'is_active' => true]);

        $this->actingAs($this->editor)->put("/admin/berita/{$article->id}", [...$base, 'show_in_ticker' => false]);
        $this->assertDatabaseHas('tickers', ['article_id' => $article->id, 'is_active' => false]);
    }

    public function test_editor_can_reply_to_comments_and_messages(): void
    {
        $comment = Comment::query()->where('status', CommentStatus::Approved)->firstOrFail();

        $this->actingAs($this->editor)->post("/admin/komentar/{$comment->id}/balas", ['body' => 'Terima kasih.'])->assertSessionHasNoErrors();
        $this->assertDatabaseHas('comments', ['parent_id' => $comment->id, 'body' => 'Terima kasih.', 'status' => 'approved']);

        $this->actingAs($this->reporter)->post("/admin/komentar/{$comment->id}/balas", ['body' => 'x'])->assertForbidden();

        Mail::fake();
        $message = ContactMessage::query()->where('status', 'new')->firstOrFail();

        $this->actingAs($this->editor)->post("/admin/pesan/{$message->id}/balas", ['body' => 'Draf', 'send' => false]);
        $this->assertSame('Draf', $message->refresh()->reply_body);
        $this->assertNull($message->replied_at);

        $this->actingAs($this->editor)->post("/admin/pesan/{$message->id}/balas", ['body' => 'Balasan', 'send' => true]);
        $this->assertSame('replied', $message->refresh()->status);
        $this->assertNotNull($message->replied_at);
    }

    public function test_only_admin_exports_subscribers_and_sends_reset_links(): void
    {
        NewsletterSubscriber::query()->create(['email' => '=rumus@example.test', 'token' => 'x', 'status' => 'active']);

        $csv = $this->actingAs($this->admin)->get('/admin/pelanggan/ekspor')->assertOk()->streamedContent();
        $this->assertStringContainsString('dimas.wibowo@example.test', $csv);
        $this->assertStringContainsString("'=rumus@example.test", $csv);

        $this->actingAs($this->editor)->get('/admin/pelanggan/ekspor')->assertForbidden();

        Notification::fake();
        $this->actingAs($this->admin)->post("/admin/pengguna/{$this->reporter->id}/atur-ulang");
        Notification::assertSentTo($this->reporter, ResetPassword::class);
        $this->actingAs($this->editor)->post("/admin/pengguna/{$this->reporter->id}/atur-ulang")->assertForbidden();
    }

    public function test_preview_shows_database_article_and_respects_ownership(): void
    {
        $draft = Article::query()->where('slug', 'contoh-berita-draf')->firstOrFail();

        $this->actingAs($this->reporter)->get("/admin/berita/{$draft->id}/pratinjau")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('portal/news-show')
                ->where('preview', true)
                ->where('article.title', $draft->title)
                ->where('article.body', '<p>Isi berita contoh.</p>')
                ->where('article.commentList', [])
                ->has('portal.site'));

        $other = User::query()->where('role', UserRole::Contributor)->firstOrFail();
        $this->actingAs($other)->get("/admin/berita/{$draft->id}/pratinjau")->assertNotFound();
    }

    public function test_search_only_returns_what_the_role_may_see(): void
    {
        $groups = fn (User $user, string $q): array => collect($this->actingAs($user)->getJson('/admin/cari?q='.$q)->assertOk()->json('groups'))->pluck('title')->all();

        $this->assertSame(['Berita', 'Tag'], $groups($this->editor, 'Bandung'));
        $this->assertContains('Pengguna', $groups($this->admin, 'jalancagak.test'));
        $this->assertNotContains('Pengguna', $groups($this->editor, 'jalancagak.test'));
        $this->assertSame([], $groups($this->admin, 'a'));
    }

    public function test_video_and_pdf_are_accepted_but_not_selectable_as_images(): void
    {
        $this->actingAs($this->editor)
            ->postJson('/admin/media', ['file' => UploadedFile::fake()->create('rilis.pdf', 100, 'application/pdf')])
            ->assertCreated()
            ->assertJsonPath('kind', 'dokumen');

        $pdf = Media::query()->latest('id')->firstOrFail();

        $this->actingAs($this->editor)->getJson('/admin/media/pilih?cari=rilis')->assertJsonPath('pagination.total', 0);
        $this->actingAs($this->editor)->get('/admin/media?jenis=dokumen')
            ->assertInertia(fn (Assert $page) => $page->has('items', 1));

        $this->actingAs($this->admin)
            ->post('/admin/redaksi', ['name' => 'A', 'position' => 'B', 'level' => 'staff', 'sort_order' => 1, 'photo_media_id' => $pdf->id])
            ->assertSessionHasErrors('photo_media_id');
    }

    public function test_modal_form_returns_to_the_filtered_list(): void
    {
        $this->actingAs($this->admin)
            ->from('/admin/wilayah?jenis=kota&form=tambah')
            ->post('/admin/wilayah', ['name' => 'Kota Baru', 'type' => 'kota', 'is_active' => true])
            ->assertRedirect('/admin/wilayah?jenis=kota');

        $this->assertDatabaseHas('regions', ['slug' => 'kota-kota-baru']);
    }

    public function test_last_login_is_recorded(): void
    {
        $this->assertNull($this->reporter->last_login_at);

        $this->post(route('login.store'), ['email' => $this->reporter->email, 'password' => 'password']);

        $this->assertNotNull($this->reporter->refresh()->last_login_at);
    }
}
