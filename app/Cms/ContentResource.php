<?php

namespace App\Cms;

use App\Enums\ContentStatus;
use App\Enums\UserRole;
use App\Models\Category;
use App\Models\Region;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

/**
 * Dasar untuk berita, video, dan album: status terbit, jadwal, rubrik, tag,
 * dan kepemilikan. Penulis hanya mengelola miliknya yang belum tayang.
 */
abstract class ContentResource extends CmsResource
{
    public function roles(): array
    {
        return [UserRole::Admin, UserRole::Editor, UserRole::Reporter];
    }

    public function searchable(): array
    {
        return ['title', 'slug'];
    }

    public function searchPlaceholder(): string
    {
        return "Cari judul {$this->singular()}...";
    }

    public function staysOnForm(): bool
    {
        return true;
    }

    /** Admin dan redaktur: boleh menayangkan dan mengelola semua konten. */
    protected function manages(User $user): bool
    {
        return $user->hasRole(UserRole::Admin, UserRole::Editor);
    }

    public function query(User $user): Builder
    {
        return $this->model()::query()
            ->with(['category', 'author'])
            ->when(! $this->manages($user), fn (Builder $query) => $query->where('author_id', $user->id))
            ->orderByRaw('coalesce(published_at, updated_at) desc')
            ->latest('id');
    }

    public function canUpdate(User $user, Model $record): bool
    {
        if ($this->manages($user)) {
            return true;
        }

        return $record->getAttribute('author_id') === $user->id
            && in_array($record->getAttribute('status'), [ContentStatus::Draft, ContentStatus::Review], true);
    }

    public function canDelete(User $user, Model $record): bool
    {
        return $this->canUpdate($user, $record);
    }

    public function bulkActions(User $user): array
    {
        return [['key' => 'delete', 'label' => 'Hapus terpilih', 'tone' => 'danger']];
    }

    /** @return array<string, string> */
    protected function statusOptions(User $user): array
    {
        $statuses = $this->manages($user)
            ? ContentStatus::cases()
            : [ContentStatus::Draft, ContentStatus::Review];

        return collect($statuses)->mapWithKeys(fn (ContentStatus $status): array => [$status->value => $status->label()])->all();
    }

    public function filters(User $user): array
    {
        return [
            $this->categoryFilter(),
            [
                'name' => 'status',
                'label' => 'Semua Status',
                // "sampah" ditangani controller sebagai tempat sampah.
                'options' => [...collect(ContentStatus::cases())->mapWithKeys(fn (ContentStatus $status): array => [$status->value => $status->label()])->all(), 'sampah' => 'Tempat sampah'],
                'apply' => fn (Builder $query, string $value) => $query->where('status', $value),
            ],
        ];
    }

    /** @return array{name: string, label: string, options: array<int, string>, apply: \Closure(Builder<covariant Model>, string): mixed} */
    protected function categoryFilter(): array
    {
        return [
            'name' => 'rubrik',
            'label' => 'Semua Rubrik',
            'options' => $this->categoryOptions(),
            // Rubrik induk ikut menampilkan isi sub-rubriknya.
            'apply' => fn (Builder $query, string $value) => $query->whereIn(
                'category_id',
                Category::query()->find((int) $value)?->selfAndDescendantIds() ?? [],
            ),
        ];
    }

    /** @return array<int, string> "Induk › Anak" */
    protected function categoryOptions(): array
    {
        return Category::query()
            ->with('parent')
            ->get()
            ->mapWithKeys(fn (Category $category): array => [
                (int) $category->id => $category->parent ? "{$category->parent->name} › {$category->name}" : $category->name,
            ])
            ->sort()
            ->all();
    }

    /** @return array<int, string> */
    protected function regionOptions(?int $current = null): array
    {
        return Region::query()
            ->where('is_active', true)
            // Wilayah yang sudah terpilih tetap tampil walau nonaktif.
            ->when($current, fn (Builder $query) => $query->orWhere('id', $current))
            ->orderBy('name')
            ->orderBy('type')
            ->get()
            ->mapWithKeys(fn (Region $region): array => [(int) $region->id => $region->fullName()])
            ->all();
    }

    /** @return array<int, string> */
    private function authorOptions(): array
    {
        return User::query()
            ->whereNotNull('role')
            ->orderBy('name')
            ->get()
            ->mapWithKeys(fn (User $author): array => [(int) $author->id => $author->name])
            ->all();
    }

    /** @return list<Field> kartu "Publikasi" */
    protected function publicationFields(User $user): array
    {
        $fields = [
            Field::select('status', 'Status', $this->statusOptions($user))->default(ContentStatus::Draft->value),
        ];

        if ($this->manages($user)) {
            $fields[] = Field::select('author_id', 'Penulis', $this->authorOptions(), 'Tanpa penulis')->default((string) $user->id);
            $fields[] = Field::datetime('published_at', 'Jadwal Terbit (WIB)')->help('Kosong = terbit saat diterbitkan.');
        }

        return array_map(fn (Field $field): Field => $field->card('Publikasi')->side(), $fields);
    }

    /** @return list<Field> kartu "Klasifikasi" */
    protected function classificationFields(?Model $record): array
    {
        $region = $record?->getAttribute('region_id');

        return array_map(fn (Field $field): Field => $field->card('Klasifikasi')->side(), [
            Field::select('category_id', 'Rubrik', $this->categoryOptions(), 'Pilih rubrik')->required(),
            Field::select('region_id', 'Wilayah', $this->regionOptions(is_numeric($region) ? (int) $region : null), 'Pilih wilayah'),
            Field::tags('tags', 'Tag')->suggestions(array_values(
                Tag::query()->orderBy('name')->pluck('name')->map(fn (mixed $name): string => (string) $name)->all(),
            )),
        ]);
    }

    public function formMeta(User $user, ?Model $record): array
    {
        if ($record !== null) {
            return [];
        }

        return [
            'secondary' => ['label' => 'Simpan Draf', 'set' => ['status' => ContentStatus::Draft->value]],
            'primary' => $this->manages($user)
                ? ['label' => 'Terbitkan', 'set' => ['status' => ContentStatus::Published->value]]
                : ['label' => 'Kirim untuk Review', 'set' => ['status' => ContentStatus::Review->value]],
        ];
    }

    /** @return array<string, mixed> */
    protected function publicationRules(User $user, ?Model $record): array
    {
        $table = (new ($this->model()))->getTable();

        $rules = [
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'alpha_dash:ascii', Rule::unique($table, 'slug')->ignore($record?->getKey())],
            'status' => ['required', Rule::in(array_keys($this->statusOptions($user)))],
            'category_id' => ['required', 'integer', Rule::exists('categories', 'id')],
            'region_id' => ['nullable', 'integer', Rule::exists('regions', 'id')],
            'tags' => ['array', 'max:20'],
            'tags.*' => ['required', 'string', 'max:100'],
            'allow_comments' => ['boolean'],
        ];

        if ($this->manages($user)) {
            $rules['published_at'] = ['nullable', 'date'];
            $rules['author_id'] = ['nullable', 'integer', Rule::exists('users', 'id')];
        }

        return $rules;
    }

    /**
     * Lengkapi slug, jadwal, dan penulis sebelum disimpan.
     *
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    protected function publicationData(User $user, Model $record, array $data): array
    {
        if (blank($data['slug'] ?? null)) {
            $title = $data['title'] ?? '';
            $data['slug'] = Slug::unique($this->model(), is_string($title) ? $title : '', $record->getKey());
        }

        if (array_key_exists('published_at', $data)) {
            $data['published_at'] = CmsTime::parse($data['published_at']);
        }

        if (($data['status'] ?? null) === ContentStatus::Published->value) {
            // Penulis tidak mengirim waktu tayang, jadi pakai yang tersimpan.
            $publishedAt = array_key_exists('published_at', $data) ? $data['published_at'] : $record->getAttribute('published_at');

            if ($publishedAt === null) {
                $data['published_at'] = now();
            }
        }

        if (! $record->exists && ! array_key_exists('author_id', $data)) {
            $data['author_id'] = $user->id;
        }

        return $data;
    }

    /**
     * Tag baru dibuat otomatis; nama yang slug-nya sama dianggap satu tag.
     *
     * @return list<int>
     */
    protected function tagIds(mixed $names): array
    {
        $ids = [];

        foreach (is_array($names) ? $names : [] as $name) {
            $name = is_string($name) ? trim(ltrim(trim($name), '#')) : '';
            $slug = Str::slug($name);

            if ($slug !== '') {
                $ids[] = (int) Tag::query()->firstOrCreate(['slug' => $slug], ['name' => $name])->id;
            }
        }

        return array_values(array_unique($ids));
    }

    /** @return array{label: string, tone: string}|null */
    protected function statusBadge(Model $record): ?array
    {
        $status = $record->getAttribute('status');

        if (! $status instanceof ContentStatus) {
            return null;
        }

        if ($status === ContentStatus::Published && $record->getAttribute('published_at')?->isFuture()) {
            return $this->badge('Terjadwal', 'info');
        }

        return $this->badge($status === ContentStatus::Published ? 'Terbit' : $status->label(), match ($status) {
            ContentStatus::Published => 'success',
            ContentStatus::Review => 'warning',
            default => 'neutral',
        });
    }

    protected function isLive(Model $record): bool
    {
        return $record->getAttribute('status') === ContentStatus::Published
            && $record->getAttribute('published_at')?->isPast() === true;
    }
}
