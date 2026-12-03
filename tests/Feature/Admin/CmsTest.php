<?php

namespace Tests\Feature\Admin;

use App\Cms\ResourceRegistry;
use App\Enums\CommentStatus;
use App\Enums\ContentStatus;
use App\Enums\UserRole;
use App\Models\Article;
use App\Models\Category;
use App\Models\Comment;
use App\Models\ContactMessage;
use App\Models\Media;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CmsTest extends TestCase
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

    /** Membuka formulir lalu menyimpannya tanpa perubahan harus berhasil. */
    public function test_every_seeded_record_can_be_saved_unchanged(): void
    {
        foreach (ResourceRegistry::all() as $key => $module) {
            $ids = $module->query($this->admin)->limit(60)->get()->modelKeys();
            $this->assertNotEmpty($ids, $key);

            foreach ($ids as $id) {
                $url = $module->formMode() === 'page' ? "/admin/{$key}/{$id}/ubah" : "/admin/{$key}?form={$id}";
                $values = $this->formValues($url);

                $this->actingAs($this->admin)
                    ->put("/admin/{$key}/{$id}", $values)
                    ->assertSessionHasNoErrors()
                    ->assertRedirect();

                $this->assertEquals(
                    $this->decoded($values),
                    $this->decoded($this->formValues($url)),
                    "{$key} #{$id} berubah",
                );
            }
        }
    }

    public function test_every_create_form_opens_with_default_values(): void
    {
        foreach (ResourceRegistry::all() as $key => $module) {
            $response = $this->actingAs($this->admin)->get("/admin/{$key}/tambah");

            if (! $module->canCreate($this->admin)) {
                $response->assertForbidden();
            } elseif ($module->formMode() === 'page') {
                $response->assertOk();
            } else {
                $response->assertRedirect("/admin/{$key}?form=tambah");
                $this->actingAs($this->admin)->get("/admin/{$key}?form=tambah")
                    ->assertInertia(fn (Assert $page) => $page->where('form.submit.method', 'post'));
            }
        }
    }

    public function test_list_can_be_searched_and_filtered(): void
    {
        $this->actingAs($this->admin)
            ->get('/admin/berita?cari=Uji+Coba+Kereta&tab=terbit')
            ->assertInertia(fn (Assert $page) => $page->has('rows', 1));

        // Karakter khusus LIKE dicari apa adanya.
        $this->actingAs($this->admin)
            ->get('/admin/berita?cari=%25')
            ->assertInertia(fn (Assert $page) => $page->has('rows', 0));

        $this->actingAs($this->admin)->get('/admin/berita?cari[]=a&status[]=b&halaman=999')->assertOk();
    }

    public function test_reporter_writes_drafts_but_cannot_publish(): void
    {
        $this->actingAs($this->reporter)
            ->post('/admin/berita', $this->article(['status' => 'published']))
            ->assertSessionHasErrors('status');

        $this->actingAs($this->reporter)
            ->post('/admin/berita', $this->article(['is_headline' => true, 'author_id' => $this->admin->id]))
            ->assertSessionHasNoErrors();

        $article = Article::query()->where('title', 'Berita uji')->firstOrFail();
        $this->assertSame(ContentStatus::Draft, $article->status);
        $this->assertSame($this->reporter->id, $article->author_id);
        $this->assertFalse($article->is_headline);
        $this->assertNull($article->published_at);
    }

    public function test_reporter_cannot_touch_other_or_published_articles(): void
    {
        $published = Article::query()->published()->where('author_id', $this->reporter->id)->firstOrFail();
        $other = $this->makeArticle($this->admin);

        $this->actingAs($this->reporter)->get("/admin/berita/{$published->id}/ubah")->assertForbidden();
        $this->actingAs($this->reporter)->delete("/admin/berita/{$published->id}")->assertForbidden();
        $this->actingAs($this->reporter)->get("/admin/berita/{$other->id}/ubah")->assertNotFound();
        $this->actingAs($this->reporter)->put("/admin/berita/{$other->id}", $this->article())->assertNotFound();
        $this->actingAs($this->reporter)->delete("/admin/berita/{$other->id}")->assertNotFound();
    }

    public function test_publishing_cleans_html_and_fills_publication_data(): void
    {
        $this->actingAs($this->editor)->post('/admin/berita', $this->article([
            'status' => 'published',
            'content' => '<h2>Judul</h2><p onclick="x()">Isi <a href="javascript:alert(1)">tautan</a></p>'
                .'<script>alert(1)</script><img src="/storage/a.webp" onerror="x()">'
                .'<blockquote><p>Kutipan</p><footer>Sumber</footer></blockquote>'
                .'<p>'.str_repeat('kata ', 6000).'akhir</p>',
            'tags' => ['#Tag Baru', 'tag baru', 'Bandung'],
        ]))->assertSessionHasNoErrors();

        $article = Article::query()->where('title', 'Berita uji')->firstOrFail();
        $content = (string) $article->content;

        foreach (['onclick', 'javascript:', '<script', 'onerror'] as $dangerous) {
            $this->assertStringNotContainsString($dangerous, $content);
        }

        $this->assertStringContainsString('<img src="/storage/a.webp"', $content);
        $this->assertStringContainsString('<footer>Sumber</footer>', $content);
        $this->assertStringContainsString('akhir</p>', $content, 'isi panjang tidak boleh terpotong');
        $this->assertSame('berita-uji', $article->slug);
        $this->assertNotNull($article->published_at);
        $this->assertSame($this->editor->id, $article->editor_id);
        $this->assertGreaterThan(20, $article->reading_minutes);
        $this->assertSame(['Bandung', 'Tag Baru'], $article->tags()->orderBy('name')->pluck('name')->all());
    }

    public function test_published_article_needs_content_and_unique_slug(): void
    {
        foreach (['', '<p></p>', '<p>&nbsp;</p>'] as $empty) {
            $this->actingAs($this->editor)
                ->post('/admin/berita', $this->article(['status' => 'published', 'content' => $empty]))
                ->assertSessionHasErrors('content');
        }

        $this->makeArticle($this->editor);
        $this->actingAs($this->editor)->post('/admin/berita', $this->article())->assertSessionHasNoErrors();
        $this->assertDatabaseHas('articles', ['slug' => 'berita-uji-2']);

        $this->actingAs($this->editor)
            ->post('/admin/berita', $this->article(['slug' => 'berita-uji']))
            ->assertSessionHasErrors('slug');
    }

    public function test_schedule_is_entered_in_wib_and_stored_in_utc(): void
    {
        $this->actingAs($this->editor)
            ->post('/admin/berita', $this->article(['status' => 'published', 'published_at' => '2030-01-01T09:00']))
            ->assertSessionHasNoErrors();

        $article = Article::query()->where('title', 'Berita uji')->firstOrFail();
        $this->assertSame('2030-01-01 02:00', $article->published_at?->format('Y-m-d H:i'));
        $this->assertFalse(Article::query()->published()->whereKey($article->id)->exists());
    }

    public function test_deleted_article_can_be_restored_or_removed_for_good(): void
    {
        $article = $this->makeArticle($this->reporter);

        $this->actingAs($this->reporter)->delete("/admin/berita/{$article->id}");
        $this->assertSoftDeleted($article);
        $this->actingAs($this->reporter)->get('/admin/berita?tab=sampah')
            ->assertInertia(fn (Assert $page) => $page->has('rows', 1)->where('rows.0.canDelete', false));

        // Reporter tidak boleh menghapus permanen.
        $this->actingAs($this->reporter)->delete("/admin/berita/{$article->id}")->assertForbidden();

        $this->actingAs($this->reporter)->post("/admin/berita/{$article->id}/pulihkan");
        $this->assertNotSoftDeleted($article);

        $this->actingAs($this->editor)->delete("/admin/berita/{$article->id}");
        $this->actingAs($this->editor)->delete("/admin/berita/{$article->id}");
        $this->assertDatabaseMissing('articles', ['id' => $article->id]);
    }

    public function test_category_cannot_loop_or_be_deleted_while_used(): void
    {
        $parent = Category::query()->where('slug', 'jawa-barat')->firstOrFail();
        $child = Category::query()->where('slug', 'transportasi')->firstOrFail();
        $values = $this->formValues("/admin/rubrik?form={$parent->id}");

        foreach ([$parent->id, $child->id] as $loop) {
            $this->actingAs($this->admin)
                ->put("/admin/rubrik/{$parent->id}", [...$values, 'parent_id' => $loop])
                ->assertSessionHasErrors('parent_id');
        }

        $this->actingAs($this->admin)->delete("/admin/rubrik/{$child->id}");
        $this->assertModelExists($child);
    }

    public function test_moderating_comments_updates_the_article_counter(): void
    {
        $comment = Comment::query()->where('status', CommentStatus::Pending)->firstOrFail();
        $article = $comment->article()->firstOrFail();
        $before = $article->comments_count;

        $this->actingAs($this->editor)->post("/admin/komentar/{$comment->id}/aksi/approve");

        $this->assertSame($before + 1, $article->refresh()->comments_count);
        $this->assertSame($this->editor->id, (int) $comment->refresh()->getAttribute('moderated_by'));

        $this->actingAs($this->editor)->delete("/admin/komentar/{$comment->id}");
        $this->assertSame($before, $article->refresh()->comments_count);

        $this->actingAs($this->editor)->post('/admin/komentar/999999/aksi/approve')->assertNotFound();
    }

    public function test_opening_a_new_message_marks_it_read(): void
    {
        $message = ContactMessage::query()->where('status', 'new')->firstOrFail();

        $this->actingAs($this->editor)->get("/admin/pesan/{$message->id}/ubah")->assertOk();

        $this->assertSame('read', $message->refresh()->status);
    }

    public function test_admin_manages_accounts_but_cannot_lock_themselves_out(): void
    {
        $this->actingAs($this->admin)->post('/admin/pengguna', [
            'name' => 'Redaktur Dua', 'email' => 'dua@example.test',
            'password' => 'rahasia-123', 'password_confirmation' => 'rahasia-123',
            'role' => 'editor', 'is_active' => true,
        ])->assertSessionHasNoErrors();

        $created = User::query()->where('email', 'dua@example.test')->firstOrFail();
        $this->assertSame(UserRole::Editor, $created->role);
        $this->assertNotNull($created->email_verified_at);

        $self = ['name' => 'Admin', 'email' => $this->admin->email, 'password' => '', 'role' => 'reporter', 'is_active' => false];
        $this->actingAs($this->admin)->put("/admin/pengguna/{$this->admin->id}", $self)
            ->assertSessionHasErrors(['role', 'is_active']);

        $this->actingAs($this->admin)->delete("/admin/pengguna/{$this->admin->id}");
        $this->assertModelExists($this->admin);
    }

    public function test_settings_are_saved_unchanged(): void
    {
        $before = Setting::query()->orderBy('key')->get()->pluck('value', 'key')->all();
        $values = $this->formValues('/admin/pengaturan', 'values');

        $this->actingAs($this->admin)->put('/admin/pengaturan', $values)->assertSessionHasNoErrors();

        $this->assertEquals($before, Setting::query()->orderBy('key')->get()->pluck('value', 'key')->all());
    }

    public function test_images_can_be_uploaded_and_unsafe_files_are_rejected(): void
    {
        $this->actingAs($this->reporter)
            ->postJson('/admin/media', ['file' => UploadedFile::fake()->image('foto-pasar.jpg', 800, 600)])
            ->assertCreated()
            ->assertJsonPath('width', 800)
            ->assertJsonPath('alt', 'foto pasar');

        $media = Media::query()->latest('id')->firstOrFail();
        Storage::disk('public')->assertExists($media->path);

        $unsafe = [
            UploadedFile::fake()->createWithContent('x.svg', '<svg xmlns="http://www.w3.org/2000/svg"><script/></svg>'),
            UploadedFile::fake()->createWithContent('x.php', '<?php echo 1;'),
            UploadedFile::fake()->image('besar.jpg')->size(3000),
        ];

        foreach ($unsafe as $file) {
            $this->actingAs($this->reporter)->postJson('/admin/media', ['file' => $file])->assertUnprocessable();
        }

        $this->actingAs($this->reporter)->delete("/admin/media/{$media->id}");
        $this->assertModelMissing($media);
        Storage::disk('public')->assertMissing($media->path);
    }

    public function test_used_or_foreign_images_cannot_be_deleted(): void
    {
        $used = Media::query()->where('file_name', 'kereta.webp')->firstOrFail();

        $this->actingAs($this->reporter)->delete("/admin/media/{$used->id}")->assertForbidden();

        $this->actingAs($this->editor)->delete("/admin/media/{$used->id}");
        $this->assertModelExists($used);
    }

    /**
     * Entitas HTML setara dengan karakternya (mis. "&#64;" dan "@").
     *
     * @param  array<string, mixed>  $values
     * @return array<string, mixed>
     */
    private function decoded(array $values): array
    {
        return array_map(fn (mixed $value): mixed => is_string($value) ? html_entity_decode($value) : $value, $values);
    }

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function article(array $overrides = []): array
    {
        return [
            'title' => 'Berita uji',
            'slug' => '',
            'content' => '<p>Isi berita.</p>',
            'status' => 'draft',
            'category_id' => Category::query()->where('slug', 'jawa-barat')->value('id'),
            'tags' => [],
            ...$overrides,
        ];
    }

    private function makeArticle(User $author): Article
    {
        $this->actingAs($author)->post('/admin/berita', $this->article())->assertSessionHasNoErrors();

        return Article::query()->latest('id')->firstOrFail();
    }

    /**
     * @return array<string, mixed>
     */
    private function formValues(string $url, string $prop = 'form.values'): array
    {
        $values = [];

        $this->actingAs($this->admin)->get($url)->assertOk()->assertInertia(function (Assert $page) use (&$values, $prop): void {
            $values = data_get($page->toArray()['props'], $prop);
        });

        return $values;
    }
}
