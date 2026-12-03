<?php

namespace App\Cms\Resources;

use App\Cms\CmsResource;
use App\Cms\Field;
use App\Cms\Slug;
use App\Models\Article;
use App\Models\Region;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\Rule;

class RegionResource extends CmsResource
{
    private const TYPES = ['kabupaten' => 'Kabupaten', 'kota' => 'Kota'];

    public function key(): string
    {
        return 'wilayah';
    }

    public function title(): string
    {
        return 'Wilayah';
    }

    public function singular(): string
    {
        return 'wilayah';
    }

    public function model(): string
    {
        return Region::class;
    }

    public function formMode(): string
    {
        return 'modal';
    }

    public function searchPlaceholder(): string
    {
        return 'Cari kabupaten atau kota...';
    }

    public function query(User $user): Builder
    {
        return Region::query()
            ->with('contributor')
            ->withCount('articles')
            ->orderByDesc('articles_count')
            ->orderBy('name')
            ->orderBy('type');
    }

    public function searchable(): array
    {
        return ['name'];
    }

    public function filters(User $user): array
    {
        return [[
            'name' => 'jenis',
            'label' => 'Semua Jenis',
            'options' => self::TYPES,
            'apply' => fn (Builder $query, string $value) => $query->where('type', $value),
        ]];
    }

    public function stats(User $user): array
    {
        $types = Region::query()->pluck('type')->countBy();
        $articles = Article::query()->count();
        $number = fn (int $value): string => number_format($value, 0, ',', '.');

        return [
            $this->stat('Total Wilayah', $number((int) $types->sum()), 'Seluruh Jawa Barat', 'region', 'green'),
            $this->stat('Kabupaten', $number((int) ($types['kabupaten'] ?? 0)), 'Wilayah kabupaten', 'region', 'orange'),
            $this->stat('Kota', $number((int) ($types['kota'] ?? 0)), 'Wilayah kota', 'region', 'blue'),
            $this->stat('Berita Berwilayah', $number(Article::query()->whereNotNull('region_id')->count()), "dari {$number($articles)} berita", 'article', 'purple'),
        ];
    }

    public function columns(): array
    {
        return [
            $this->column('name', 'Wilayah', 'pin'),
            $this->column('type', 'Jenis'),
            $this->column('articles', 'Berita', 'number'),
            $this->column('contributor', 'Kontributor'),
            $this->column('status', 'Status', 'badge'),
        ];
    }

    public function row(Model $record): array
    {
        $region = $this->typed($record, Region::class);

        return [
            'name' => $region->name,
            'type' => self::TYPES[$region->type] ?? '—',
            'articles' => $region->getAttribute('articles_count'),
            'contributor' => $region->contributor ? $region->contributor->name : 'Belum ditentukan',
            'status' => $region->is_active ? $this->badge('Aktif', 'success') : $this->badge('Nonaktif'),
        ];
    }

    public function formMeta(User $user, ?Model $record): array
    {
        return [
            'subtitle' => 'Kabupaten dan kota di Jawa Barat',
            ...($record ? [] : ['submitLabel' => 'Simpan Wilayah']),
        ];
    }

    public function fields(User $user, ?Model $record): array
    {
        $contributors = User::query()->whereNotNull('role')->orderBy('name')->get()
            ->mapWithKeys(fn (User $account): array => [(int) $account->id => $account->name])
            ->all();

        $fields = [
            Field::segmented('type', 'Jenis', self::TYPES)->default('kabupaten')->required(),
            Field::text('name', 'Nama Wilayah')->required()->placeholder('Contoh: Sumedang'),
            Field::text('slug', 'Alamat')->prefix('/wilayah/')->placeholder('dibuat otomatis dari nama'),
            Field::select('contributor_id', 'Kontributor', $contributors, 'Pilih kontributor'),
            Field::checkbox('is_active', 'Wilayah aktif')->default(true)->help('Bisa dipilih saat menulis berita'),
        ];

        $count = $record === null ? 0 : $this->typed($record, Region::class)->articles()->count();

        if ($count > 0) {
            $fields[] = Field::note('usage', "Wilayah ini dipakai oleh {$count} berita.", 'warning');
        }

        return $fields;
    }

    public function rules(User $user, ?Model $record): array
    {
        return [
            'name' => [
                'required', 'string', 'max:100',
                Rule::unique('regions', 'name')->where('type', request()->input('type'))->ignore($record?->getKey()),
            ],
            'type' => ['required', Rule::in(array_keys(self::TYPES))],
            'slug' => ['nullable', 'string', 'max:120', 'alpha_dash:ascii', Rule::unique('regions', 'slug')->ignore($record?->getKey())],
            'contributor_id' => ['nullable', 'integer', Rule::exists('users', 'id')],
            'is_active' => ['boolean'],
        ];
    }

    public function save(User $user, Model $record, array $data): void
    {
        if (blank($data['slug'] ?? null)) {
            $name = is_string($data['name'] ?? null) ? $data['name'] : '';
            $type = is_string($data['type'] ?? null) ? $data['type'] : '';
            $data['slug'] = Slug::unique(Region::class, "{$type} {$name}", $record->getKey());
        }

        $record->fill($data)->save();
    }
}
