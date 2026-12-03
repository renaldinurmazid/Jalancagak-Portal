<?php

namespace App\Cms\Resources;

use App\Cms\CmsTime;
use App\Cms\ContentResource;
use App\Cms\Field;
use App\Cms\Html;
use App\Cms\MediaData;
use App\Cms\MediaRules;
use App\Enums\ContentStatus;
use App\Enums\UserRole;
use App\Models\Article;
use App\Models\ArticleCorrection;
use App\Models\Ticker;
use App\Models\User;
use Closure;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ArticleResource extends ContentResource
{
    private const CORRECTION_TYPES = ['koreksi' => 'Koreksi', 'ralat' => 'Ralat', 'hak_jawab' => 'Hak jawab'];

    public function key(): string
    {
        return 'berita';
    }

    public function title(): string
    {
        return 'Berita';
    }

    public function singular(): string
    {
        return 'berita';
    }

    public function createLabel(): string
    {
        return 'Tulis Berita';
    }

    public function model(): string
    {
        return Article::class;
    }

    /** Kontributor hanya mengirim naskah berita. */
    public function roles(): array
    {
        return [...parent::roles(), UserRole::Contributor];
    }

    public function query(User $user): Builder
    {
        return parent::query($user)->with(['region', 'cover']);
    }

    public function tabs(User $user): array
    {
        $status = fn (ContentStatus $status): Closure => fn (Builder $query) => $query->where('status', $status);

        return [
            ['key' => 'semua', 'label' => 'Semua', 'apply' => null],
            ['key' => 'terbit', 'label' => 'Terbit', 'apply' => fn (Builder $query) => $query->where('status', ContentStatus::Published)->where('published_at', '<=', now())],
            ['key' => 'review', 'label' => 'Review', 'apply' => $status(ContentStatus::Review)],
            ['key' => 'draf', 'label' => 'Draf', 'apply' => $status(ContentStatus::Draft)],
            ['key' => 'terjadwal', 'label' => 'Terjadwal', 'apply' => fn (Builder $query) => $query->where('status', ContentStatus::Published)->where('published_at', '>', now())],
            ['key' => 'arsip', 'label' => 'Diarsipkan', 'apply' => $status(ContentStatus::Archived)],
            ['key' => 'sampah', 'label' => 'Sampah', 'apply' => null, 'trashed' => true],
        ];
    }

    public function filters(User $user): array
    {
        return [
            $this->categoryFilter(),
            [
                'name' => 'wilayah',
                'label' => 'Semua Wilayah',
                'options' => $this->regionOptions(),
                'apply' => fn (Builder $query, string $value) => $query->where('region_id', $value),
            ],
            [
                'name' => 'urut',
                'label' => 'Terbaru',
                'sort' => true,
                'options' => ['terpopuler' => 'Terpopuler', 'terlama' => 'Terlama'],
                'apply' => fn (Builder $query, string $value) => $value === 'terpopuler'
                    ? $query->reorder()->orderByDesc('views_count')
                    : $query->reorder()->orderByRaw('coalesce(published_at, updated_at) asc'),
            ],
            [
                'name' => 'penulis',
                'label' => 'Penulis',
                'hidden' => true,
                'options' => User::query()->pluck('name', 'id')->map(fn (mixed $name): string => (string) $name)->all(),
                'apply' => fn (Builder $query, string $value) => $query->where('author_id', $value),
            ],
        ];
    }

    public function columns(): array
    {
        return [
            $this->column('title', 'Judul', 'media'),
            $this->column('category', 'Rubrik'),
            $this->column('region', 'Wilayah'),
            $this->column('status', 'Status', 'badge'),
            $this->column('views', 'Dilihat', 'number'),
            $this->column('date', 'Tanggal'),
        ];
    }

    public function row(Model $record): array
    {
        $article = $this->typed($record, Article::class);

        return [
            'title' => [
                'title' => $article->title,
                'subtitle' => 'Oleh '.($article->author ? $article->author->name : ($article->byline ?? 'Redaksi')),
                'image' => $article->cover?->url(),
            ],
            'category' => $article->category?->name,
            'region' => $article->region?->name,
            'status' => $this->statusBadge($article),
            'views' => $this->isLive($article) ? $article->views_count : null,
            'date' => CmsTime::date($article->published_at ?? $article->updated_at),
        ];
    }

    public function viewUrl(User $user, Model $record): ?string
    {
        return route('admin.articles.preview', $record->getKey(), false);
    }

    public function formMeta(User $user, ?Model $record): array
    {
        return [
            ...parent::formMeta($user, $record),
            'previewUrl' => $record ? $this->viewUrl($user, $record) : null,
        ];
    }

    public function fields(User $user, ?Model $record): array
    {
        $article = $record === null ? null : $this->typed($record, Article::class);
        $manages = $this->manages($user);

        $fields = [
            Field::text('title', 'Judul Berita')->required()->placeholder('Tulis judul berita'),
            Field::text('slug', 'Alamat Berita')->prefix('/berita/')->placeholder('dibuat otomatis dari judul'),
            Field::richtext('content', 'Isi Berita'),
            Field::textarea('excerpt', 'Ringkasan')->rows(3)->maxLength(500),
        ];

        if ($manages) {
            $fields[] = Field::repeater('corrections', 'Daftar ralat dan hak jawab', [
                Field::hidden('id'),
                Field::select('type', 'Jenis', self::CORRECTION_TYPES)->default('koreksi'),
                Field::datetime('corrected_at', 'Waktu (WIB)'),
                Field::textarea('note', 'Catatan')->rows(2),
            ])->card('Ralat dan Koreksi');
        }

        $publication = $this->publicationFields($user);

        if ($manages) {
            $publication = [
                ...$publication,
                Field::checkbox('is_headline', 'Jadikan berita utama')->card('Publikasi')->side(),
                Field::checkbox('show_in_ticker', 'Tampilkan di teks berjalan')->card('Publikasi')->side(),
                Field::checkbox('is_recommended', 'Tampilkan di Rekomendasi')->card('Publikasi')->side(),
            ];
        }

        return [
            ...$fields,
            ...$publication,
            Field::checkbox('allow_comments', 'Izinkan komentar')->default(true)->card('Publikasi')->side(),
            Field::checkbox('is_sponsored', 'Konten berbayar (advertorial)')->card('Publikasi')->side(),
            ...$this->classificationFields($article),
            Field::media('cover_media_id', 'Gambar')->variant('dropzone')
                ->previews(MediaData::previews([$article?->cover_media_id]))->card('Gambar Utama')->side(),
            Field::text('cover_caption', 'Keterangan Foto')->card('Gambar Utama')->side(),
            Field::text('byline', 'Nama penulis yang tampil')->help('Mis. Tim Redaksi. Kosong = nama akun penulis.')->card('Gambar Utama')->side(),
            Field::text('meta_title', 'Judul SEO')->placeholder('Sama dengan judul berita')->card('SEO')->side(),
            Field::textarea('meta_description', 'Deskripsi Meta')->rows(3)->maxLength(300)->card('SEO')->side(),
        ];
    }

    protected function value(Model $record, Field $field): mixed
    {
        $article = $this->typed($record, Article::class);

        return match ($field->name()) {
            'tags' => $article->tags()->orderBy('name')->pluck('name')->all(),
            'show_in_ticker' => Ticker::query()->where('article_id', $article->id)->where('is_active', true)->exists(),
            'corrections' => $article->corrections()->get()->map(fn (ArticleCorrection $correction): array => [
                'id' => $correction->id,
                'type' => $correction->type,
                'corrected_at' => CmsTime::input($correction->corrected_at),
                'note' => $correction->note,
            ])->all(),
            default => parent::value($record, $field),
        };
    }

    public function rules(User $user, ?Model $record): array
    {
        $needsContent = fn (): bool => in_array(request()->input('status'), [ContentStatus::Review->value, ContentStatus::Published->value], true);

        $rules = [
            ...$this->publicationRules($user, $record),
            'excerpt' => ['nullable', 'string', 'max:500'],
            'content' => [
                // Berita yang diajukan atau diterbitkan harus punya isi.
                Rule::requiredIf($needsContent),
                'nullable',
                'string',
                'max:'.Html::MAX_LENGTH,
                function (string $attribute, mixed $value, Closure $fail) use ($needsContent): void {
                    if ($needsContent() && is_string($value) && Html::isBlank($value)) {
                        $fail('Isi berita tidak boleh kosong.');
                    }
                },
            ],
            'cover_media_id' => ['nullable', 'integer', MediaRules::image()],
            'cover_caption' => ['nullable', 'string', 'max:255'],
            'byline' => ['nullable', 'string', 'max:100'],
            'is_sponsored' => ['boolean'],
            'meta_title' => ['nullable', 'string', 'max:255'],
            'meta_description' => ['nullable', 'string', 'max:300'],
        ];

        if ($this->manages($user)) {
            $rules += [
                'is_headline' => ['boolean'],
                'is_recommended' => ['boolean'],
                'show_in_ticker' => ['boolean'],
                'corrections' => ['array', 'max:20'],
                'corrections.*.id' => ['nullable', 'integer'],
                'corrections.*.type' => ['required', Rule::in(array_keys(self::CORRECTION_TYPES))],
                'corrections.*.corrected_at' => ['required', 'date'],
                'corrections.*.note' => ['required', 'string', 'max:2000'],
            ];
        }

        return $rules;
    }

    public function save(User $user, Model $record, array $data): void
    {
        $article = $this->typed($record, Article::class);
        $data = $this->publicationData($user, $article, $data);

        if (array_key_exists('content', $data)) {
            $data['content'] = Html::clean($data['content']);
            $words = str_word_count(strip_tags(str_replace('<', ' <', (string) $data['content'])));
            $data['reading_minutes'] = max(1, (int) ceil($words / 200));
        }

        $article->fill($data);

        if ($this->manages($user) && $article->status === ContentStatus::Published && $article->editor_id === null) {
            $article->forceFill(['editor_id' => $user->id]);
        }

        $article->save();

        if (array_key_exists('tags', $data)) {
            $article->tags()->sync($this->tagIds($data['tags']));
        }

        if (array_key_exists('corrections', $data) && is_array($data['corrections'])) {
            $this->saveCorrections($user, $article, $data['corrections']);
        }

        if (array_key_exists('show_in_ticker', $data)) {
            $this->syncTicker($article, (bool) $data['show_in_ticker']);
        }
    }

    private function syncTicker(Article $article, bool $show): void
    {
        $tickers = Ticker::query()->where('article_id', $article->id);

        if (! $show) {
            $tickers->update(['is_active' => false]);
        } elseif (! (clone $tickers)->where('is_active', true)->exists()) {
            $existing = $tickers->first();

            $existing
                ? $existing->update(['is_active' => true])
                : Ticker::query()->create([
                    'article_id' => $article->id,
                    'title' => Str::limit($article->title, 87),
                    'is_active' => true,
                    'sort_order' => (int) Ticker::query()->max('sort_order') + 1,
                ]);
        }
    }

    /**
     * @param  array<mixed>  $items
     */
    private function saveCorrections(User $user, Article $article, array $items): void
    {
        $kept = [];

        foreach ($items as $item) {
            if (! is_array($item)) {
                continue;
            }

            // Hanya baris milik berita ini yang boleh diperbarui.
            $correction = $article->corrections()->whereKey($item['id'] ?? 0)->first()
                ?? $article->corrections()->make(['user_id' => $user->id]);

            $correction->fill([
                'type' => $item['type'],
                'note' => $item['note'],
                'corrected_at' => CmsTime::parse($item['corrected_at']),
            ])->save();

            $kept[] = $correction->id;
        }

        $article->corrections()->whereKeyNot($kept)->delete();
    }
}
