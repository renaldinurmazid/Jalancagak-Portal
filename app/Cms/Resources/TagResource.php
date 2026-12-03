<?php

namespace App\Cms\Resources;

use App\Cms\CmsResource;
use App\Cms\CmsTime;
use App\Cms\Field;
use App\Cms\Slug;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\Rule;

class TagResource extends CmsResource
{
    public function key(): string
    {
        return 'tag';
    }

    public function title(): string
    {
        return 'Tag';
    }

    public function singular(): string
    {
        return 'tag';
    }

    public function model(): string
    {
        return Tag::class;
    }

    public function layout(): string
    {
        return 'split';
    }

    public function formMode(): string
    {
        return 'panel';
    }

    public function query(User $user): Builder
    {
        return Tag::query()->withCount('articles')->orderByDesc('articles_count')->orderBy('name');
    }

    public function searchable(): array
    {
        return ['name', 'slug'];
    }

    public function filters(User $user): array
    {
        return [[
            'name' => 'urut',
            'label' => 'Paling Banyak Dipakai',
            'sort' => true,
            'options' => ['nama' => 'Nama (A–Z)', 'terbaru' => 'Terbaru Dibuat'],
            'apply' => fn (Builder $query, string $value) => $value === 'nama'
                ? $query->reorder()->orderBy('name')
                : $query->reorder()->latest()->latest('id'),
        ]];
    }

    public function bulkActions(User $user): array
    {
        return [['key' => 'delete', 'label' => 'Hapus terpilih', 'tone' => 'danger']];
    }

    public function columns(): array
    {
        return [
            $this->column('name', 'Tag'),
            $this->column('slug', 'Alamat'),
            $this->column('articles', 'Berita', 'number'),
            $this->column('created_at', 'Dibuat'),
        ];
    }

    public function row(Model $record): array
    {
        $tag = $this->typed($record, Tag::class);

        return [
            'name' => $tag->name,
            'slug' => "/tag/{$tag->slug}",
            'articles' => $tag->getAttribute('articles_count'),
            'created_at' => CmsTime::date($tag->created_at),
        ];
    }

    public function extra(User $user): array
    {
        return [
            'popularTags' => $this->query($user)->limit(8)->get()->map(fn (Model $tag): array => [
                'id' => $tag->getKey(),
                'name' => $tag->getAttribute('name'),
                'count' => $tag->getAttribute('articles_count'),
            ])->all(),
        ];
    }

    public function formMeta(User $user, ?Model $record): array
    {
        return ['submitLabel' => 'Simpan Tag'];
    }

    public function fields(User $user, ?Model $record): array
    {
        return [
            Field::text('name', 'Nama Tag')->required()->placeholder('Contoh: Libur Akhir Tahun'),
            Field::text('slug', 'Alamat')->placeholder('dibuat otomatis dari nama'),
            Field::textarea('description', 'Deskripsi')->rows(3)->placeholder('Opsional'),
        ];
    }

    public function rules(User $user, ?Model $record): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'slug' => ['nullable', 'string', 'max:120', 'alpha_dash:ascii', Rule::unique('tags', 'slug')->ignore($record?->getKey())],
            'description' => ['nullable', 'string', 'max:1000'],
        ];
    }

    public function save(User $user, Model $record, array $data): void
    {
        if (blank($data['slug'] ?? null)) {
            $name = $data['name'] ?? '';
            $data['slug'] = Slug::unique(Tag::class, is_string($name) ? $name : '', $record->getKey());
        }

        $record->fill($data)->save();
    }
}
