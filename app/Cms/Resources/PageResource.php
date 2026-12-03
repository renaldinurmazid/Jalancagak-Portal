<?php

namespace App\Cms\Resources;

use App\Cms\CmsResource;
use App\Cms\CmsTime;
use App\Cms\Field;
use App\Cms\Html;
use App\Models\Page;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\Rule;

class PageResource extends CmsResource
{
    /** Halaman bawaan terikat pada route portal. */
    private const SYSTEM = ['tentang-kami', 'kontak-kami', 'pedoman-media-siber', 'disclaimer', 'kebijakan-privasi'];

    /** Alamat yang sudah dipakai bagian lain situs. */
    private const RESERVED = [
        ...self::SYSTEM, 'redaksi', 'berita', 'berita-terbaru', 'tag', 'kategori', 'cari', 'foto', 'video',
        'admin', 'login', 'logout', 'register', 'dashboard', 'settings', 'storage', 'assets', 'up',
        'buletin', 'iklan', 'forgot-password', 'reset-password', 'two-factor-challenge', 'user', 'email', 'api',
    ];

    private const STATUSES = ['published' => 'Terbit', 'draft' => 'Draf'];

    public function key(): string
    {
        return 'halaman';
    }

    public function title(): string
    {
        return 'Halaman';
    }

    public function singular(): string
    {
        return 'halaman';
    }

    public function model(): string
    {
        return Page::class;
    }

    public function query(User $user): Builder
    {
        return Page::query()->with('updater')->orderBy('id');
    }

    public function searchable(): array
    {
        return ['title', 'slug'];
    }

    public function staysOnForm(): bool
    {
        return true;
    }

    public function filters(User $user): array
    {
        return [[
            'name' => 'status',
            'label' => 'Semua Status',
            'options' => self::STATUSES,
            'apply' => fn (Builder $query, string $value) => $query->where('is_published', $value === 'published'),
        ]];
    }

    public function extra(User $user): array
    {
        return ['banner' => ['text' => 'Susunan tim redaksi dikelola melalui menu Redaksi.', 'href' => route('admin.resources.index', 'redaksi', false)]];
    }

    public function canDelete(User $user, Model $record): bool
    {
        return ! $this->isSystem($record);
    }

    public function columns(): array
    {
        return [
            $this->column('title', 'Judul', 'document'),
            $this->column('slug', 'Alamat'),
            $this->column('status', 'Status', 'badge'),
            $this->column('updated_at', 'Diperbarui'),
        ];
    }

    public function row(Model $record): array
    {
        $page = $this->typed($record, Page::class);

        return [
            'title' => ['title' => $page->title, 'subtitle' => $this->isSystem($page) ? 'Halaman bawaan' : 'Halaman tambahan'],
            'slug' => "/{$page->slug}",
            'status' => $page->is_published ? $this->badge('Terbit', 'success') : $this->badge('Draf'),
            'updated_at' => CmsTime::date($page->updated_at),
        ];
    }

    public function viewUrl(User $user, Model $record): ?string
    {
        $page = $this->typed($record, Page::class);

        return $page->is_published ? "/{$page->slug}" : null;
    }

    public function formMeta(User $user, ?Model $record): array
    {
        if ($record !== null) {
            return [];
        }

        return [
            'secondary' => ['label' => 'Simpan Draf', 'set' => ['status' => 'draft']],
            'primary' => ['label' => 'Terbitkan', 'set' => ['status' => 'published']],
        ];
    }

    public function fields(User $user, ?Model $record): array
    {
        $page = $record === null ? null : $this->typed($record, Page::class);

        $fields = [
            Field::text('title', 'Judul Halaman')->required()->placeholder('Tulis judul halaman'),
            $page !== null && $this->isSystem($page)
                ? Field::readonly('slug', 'Alamat')->help('Alamat halaman bawaan tidak bisa diubah.')
                : Field::text('slug', 'Alamat')->prefix('/')->required(),
            Field::textarea('description', 'Subjudul')->rows(2),
            Field::textarea('notice', 'Kotak catatan')->rows(2)->help('Ditampilkan di atas isi halaman.'),
            Field::richtext('content', 'Isi Halaman')->help('Judul bagian (H2) menjadi Daftar Isi.'),
            Field::select('status', 'Status', self::STATUSES)->default('draft')->card('Publikasi')->side(),
            Field::checkbox('show_in_footer', 'Tampilkan di footer')->default(true)->card('Publikasi')->side(),
        ];

        if ($page !== null) {
            $by = $page->updater ? " oleh {$page->updater->name}" : '';
            $fields[] = Field::note('updated', 'Terakhir diperbarui '.CmsTime::date($page->updated_at)."{$by}.", 'neutral')->card('Publikasi')->side();
        }

        return [
            ...$fields,
            Field::text('meta_title', 'Judul SEO')->placeholder('Sama dengan judul halaman')->card('SEO')->side(),
            Field::textarea('meta_description', 'Deskripsi Meta')->rows(3)->maxLength(300)->placeholder('Ringkasan untuk mesin pencari')->card('SEO')->side(),
        ];
    }

    protected function value(Model $record, Field $field): mixed
    {
        $page = $this->typed($record, Page::class);

        return $field->name() === 'status'
            ? ($page->is_published ? 'published' : 'draft')
            : parent::value($record, $field);
    }

    public function rules(User $user, ?Model $record): array
    {
        $rules = [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:500'],
            'notice' => ['nullable', 'string', 'max:1000'],
            'content' => ['nullable', 'string', 'max:'.Html::MAX_LENGTH],
            'status' => ['required', Rule::in(array_keys(self::STATUSES))],
            'show_in_footer' => ['boolean'],
            'meta_title' => ['nullable', 'string', 'max:255'],
            'meta_description' => ['nullable', 'string', 'max:300'],
        ];

        if ($record === null || ! $this->isSystem($record)) {
            $rules['slug'] = [
                'required', 'string', 'max:255', 'alpha_dash:ascii', 'lowercase',
                Rule::notIn(self::RESERVED),
                Rule::unique('pages', 'slug')->ignore($record?->getKey()),
            ];
        }

        return $rules;
    }

    public function save(User $user, Model $record, array $data): void
    {
        $data['content'] = Html::clean($data['content'] ?? null);
        $data['is_published'] = ($data['status'] ?? null) === 'published';

        $record->fill([...$data, 'updated_by' => $user->id])->save();
    }

    private function isSystem(Model $record): bool
    {
        return in_array($record->getAttribute('slug'), self::SYSTEM, true);
    }
}
