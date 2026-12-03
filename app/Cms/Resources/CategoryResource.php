<?php

namespace App\Cms\Resources;

use App\Cms\CmsResource;
use App\Cms\Field;
use App\Cms\Slug;
use App\Models\Category;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\Rule;

class CategoryResource extends CmsResource
{
    private const COLORS = ['#1f3d2b', '#f57c00', '#3b82f6', '#8b5cf6', '#dc2626', '#4b5563'];

    public function key(): string
    {
        return 'rubrik';
    }

    public function title(): string
    {
        return 'Rubrik';
    }

    public function singular(): string
    {
        return 'rubrik';
    }

    public function model(): string
    {
        return Category::class;
    }

    public function layout(): string
    {
        return 'split';
    }

    public function formMode(): string
    {
        return 'panel';
    }

    public function perPage(): int
    {
        return 50;
    }

    public function reorderable(): bool
    {
        return true;
    }

    public function toggles(User $user): array
    {
        return ['show_in_menu'];
    }

    public function query(User $user): Builder
    {
        return Category::query()
            ->with('parent')
            ->withCount('articles')
            ->orderByRaw('parent_id is not null')
            ->orderBy('sort_order')
            ->orderBy('name');
    }

    public function searchable(): array
    {
        return ['name', 'slug'];
    }

    public function columns(): array
    {
        return [
            $this->column('name', 'Nama', 'swatch'),
            $this->column('slug', 'Alamat'),
            $this->column('articles', 'Berita', 'number'),
            $this->column('show_in_menu', 'Menu', 'toggle'),
        ];
    }

    public function row(Model $record): array
    {
        $category = $this->typed($record, Category::class);

        return [
            'name' => [
                'title' => $category->name,
                'subtitle' => $category->parent ? "di bawah {$category->parent->name}" : null,
                'color' => $category->color ?? self::COLORS[0],
            ],
            'slug' => "/{$category->slug}",
            'articles' => $category->getAttribute('articles_count'),
            'show_in_menu' => $category->show_in_menu,
        ];
    }

    public function formMeta(User $user, ?Model $record): array
    {
        return ['submitLabel' => 'Simpan Rubrik'];
    }

    public function fields(User $user, ?Model $record): array
    {
        $parents = Category::query()
            ->whereNotIn('id', $this->excludedParents($record))
            ->orderBy('name')
            ->get()
            ->mapWithKeys(fn (Category $category): array => [(int) $category->id => $category->name])
            ->all();

        return [
            Field::text('name', 'Nama Rubrik')->required()->placeholder('Contoh: Lingkungan'),
            Field::text('slug', 'Alamat')->placeholder('dibuat otomatis dari nama'),
            Field::select('parent_id', 'Rubrik Induk', $parents, 'Tidak ada'),
            Field::swatches('color', 'Warna Label', self::COLORS)->default(self::COLORS[0]),
            Field::textarea('description', 'Deskripsi')->rows(3)->placeholder('Tulis deskripsi singkat rubrik'),
            Field::checkbox('show_in_menu', 'Tampilkan di menu situs'),
            Field::checkbox('is_active', 'Rubrik aktif')->default(true),
        ];
    }

    protected function value(Model $record, Field $field): mixed
    {
        $category = $this->typed($record, Category::class);

        return $field->name() === 'color' ? ($category->color ?? self::COLORS[0]) : parent::value($record, $field);
    }

    public function rules(User $user, ?Model $record): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'slug' => ['nullable', 'string', 'max:120', 'alpha_dash:ascii', Rule::unique('categories', 'slug')->ignore($record?->getKey())],
            'description' => ['nullable', 'string', 'max:1000'],
            'parent_id' => ['nullable', 'integer', Rule::exists('categories', 'id'), Rule::notIn($this->excludedParents($record))],
            'color' => ['required', Rule::in(self::COLORS)],
            'show_in_menu' => ['boolean'],
            'is_active' => ['boolean'],
        ];
    }

    public function save(User $user, Model $record, array $data): void
    {
        $category = $this->typed($record, Category::class);

        if (blank($data['slug'] ?? null)) {
            $name = $data['name'] ?? '';
            $data['slug'] = Slug::unique(Category::class, is_string($name) ? $name : '', $category->getKey());
        }

        if (! $category->exists) {
            $data['sort_order'] = (int) Category::query()->max('sort_order') + 1;
        }

        $category->fill($data)->save();
    }

    public function deletionBlocker(User $user, Model $record): ?string
    {
        $category = $this->typed($record, Category::class);

        $used = $category->articles()->withTrashed()->exists()
            || $category->videos()->withTrashed()->exists()
            || $category->albums()->withTrashed()->exists();

        return $used
            ? 'Rubrik masih dipakai berita, video, atau album (termasuk yang di tempat sampah).'
            : null;
    }

    /**
     * Rubrik tidak boleh menjadi anak dari dirinya sendiri atau turunannya.
     *
     * @return list<int>
     */
    private function excludedParents(?Model $record): array
    {
        return $record === null ? [] : $this->typed($record, Category::class)->selfAndDescendantIds();
    }
}
