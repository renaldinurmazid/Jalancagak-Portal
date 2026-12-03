<?php

namespace App\Cms;

use App\Enums\UserRole;
use App\Models\User;
use BackedEnum;
use Carbon\CarbonInterface;
use Closure;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;
use LogicException;

/**
 * Satu modul CMS: tampilan daftar, formulir, validasi, dan hak aksesnya.
 *
 * @phpstan-type Column array{key: string, label: string, type: string}
 * @phpstan-type Filter array{name: string, label: string, options: array<int|string, string>, apply: Closure(Builder<covariant Model>, string): mixed, sort?: bool, hidden?: bool}
 * @phpstan-type Tab array{key: string, label: string, apply: (Closure(Builder<covariant Model>): mixed)|null, trashed?: bool}
 * @phpstan-type Action array{key: string, label: string, tone?: string}
 * @phpstan-type Stat array{label: string, value: int|string, hint: string, icon: string, tone: string}
 * @phpstan-type Button array{label: string, set: array<string, mixed>}
 * @phpstan-type FormMeta array{subtitle?: string, note?: string, submitLabel?: string, primary?: Button, secondary?: Button, previewUrl?: string|null}
 */
abstract class CmsResource
{
    /** Bagian URL, mis. "berita". */
    abstract public function key(): string;

    abstract public function title(): string;

    abstract public function singular(): string;

    /** @return class-string<Model> */
    abstract public function model(): string;

    /** @return list<UserRole> */
    public function roles(): array
    {
        return [UserRole::Admin, UserRole::Editor];
    }

    public function allows(User $user): bool
    {
        return $user->hasRole(...$this->roles());
    }

    /**
     * Data yang boleh dilihat pengguna, sudah dalam urutan tampil.
     *
     * @return Builder<covariant Model>
     */
    public function query(User $user): Builder
    {
        return $this->model()::query()->latest('id');
    }

    /* Tampilan daftar */

    /** table, grid, split, team, ticker, comments, atau inbox. */
    public function layout(): string
    {
        return 'table';
    }

    /** page (halaman sendiri), modal, atau panel (di samping daftar). */
    public function formMode(): string
    {
        return 'page';
    }

    public function perPage(): int
    {
        return 10;
    }

    public function createLabel(): string
    {
        return 'Tambah '.Str::title($this->singular());
    }

    public function searchPlaceholder(): string
    {
        return "Cari {$this->singular()}...";
    }

    /** @return list<Column> */
    abstract public function columns(): array;

    /** @return array<string, mixed> */
    abstract public function row(Model $record): array;

    /** @return list<string> */
    public function searchable(): array
    {
        return [];
    }

    /** @return list<Filter> */
    public function filters(User $user): array
    {
        return [];
    }

    /** @return list<Tab> */
    public function tabs(User $user): array
    {
        return [];
    }

    /** @return list<Stat> kartu angka di atas daftar */
    public function stats(User $user): array
    {
        return [];
    }

    /** @return array<string, mixed> data tambahan khusus halaman */
    public function extra(User $user): array
    {
        return [];
    }

    /** Tautan tombol "lihat" pada baris. */
    public function viewUrl(User $user, Model $record): ?string
    {
        return null;
    }

    /* Hak akses */

    public function canCreate(User $user): bool
    {
        return true;
    }

    /**
     * Hasilnya bisa berubah setelah data disimpan (mis. status reporter).
     *
     * @phpstan-impure
     */
    public function canUpdate(User $user, Model $record): bool
    {
        return true;
    }

    public function canDelete(User $user, Model $record): bool
    {
        return true;
    }

    public function canForceDelete(User $user): bool
    {
        return $user->hasRole(UserRole::Admin, UserRole::Editor);
    }

    public function softDeletes(): bool
    {
        return in_array(SoftDeletes::class, class_uses_recursive($this->model()), true);
    }

    /* Formulir */

    /** @return list<Field> */
    abstract public function fields(User $user, ?Model $record): array;

    /** @return array<string, mixed> */
    abstract public function rules(User $user, ?Model $record): array;

    /** @return FormMeta */
    public function formMeta(User $user, ?Model $record): array
    {
        return [];
    }

    /** @return array<string, mixed> nilai awal formulir */
    public function values(User $user, ?Model $record): array
    {
        $values = [];

        foreach ($this->fields($user, $record) as $field) {
            if (! $field->holdsValue()) {
                continue;
            }

            $values[$field->name()] = $record === null
                ? $field->emptyValue()
                : $this->value($record, $field);
        }

        return $values;
    }

    /** Nilai satu isian dari data tersimpan. */
    protected function value(Model $record, Field $field): mixed
    {
        $value = $record->getAttribute($field->name());

        return match (true) {
            $value instanceof BackedEnum => $value->value,
            $value instanceof CarbonInterface => CmsTime::input($value),
            $field->type() === 'checkbox' => (bool) $value,
            $value === null => $field->emptyValue(),
            default => $value,
        };
    }

    /** @param  array<string, mixed>  $data  hasil validasi */
    public function save(User $user, Model $record, array $data): void
    {
        $record->fill($data)->save();
    }

    /** Alasan data tidak boleh dihapus, atau null bila boleh. */
    public function deletionBlocker(User $user, Model $record): ?string
    {
        return null;
    }

    /** Tetap di formulir setelah menyimpan (untuk konten panjang). */
    public function staysOnForm(): bool
    {
        return false;
    }

    /** Dipanggil saat formulir ubah dibuka. */
    public function opened(User $user, Model $record): void {}

    /* Aksi */

    /** @return list<Action> tombol aksi cepat pada baris */
    public function actions(User $user, Model $record): array
    {
        return [];
    }

    public function runAction(User $user, Model $record, string $action): string
    {
        throw new LogicException("Aksi [{$action}] tidak tersedia.");
    }

    /** @return list<Action> aksi untuk baris yang dicentang */
    public function bulkActions(User $user): array
    {
        return [];
    }

    /**
     * Bawaan: hapus. Baris yang tidak boleh dihapus dilewati.
     *
     * @param  Collection<int, covariant Model>  $records
     */
    public function runBulk(User $user, Collection $records, string $action): string
    {
        $count = 0;

        foreach ($records as $record) {
            if ($this->canDelete($user, $record) && $this->deletionBlocker($user, $record) === null) {
                $record->delete();
                $count++;
            }
        }

        return "{$count} {$this->singular()} dihapus.";
    }

    /** @return list<string> kolom ya/tidak yang bisa disakelar dari daftar */
    public function toggles(User $user): array
    {
        return [];
    }

    /** Urutan bisa diubah dengan menyeret baris (kolom sort_order). */
    public function reorderable(): bool
    {
        return false;
    }

    /* Pembantu */

    /** @return Column */
    protected function column(string $key, string $label, string $type = 'text'): array
    {
        return ['key' => $key, 'label' => $label, 'type' => $type];
    }

    /** @return array{label: string, tone: string} */
    protected function badge(string $label, string $tone = 'neutral'): array
    {
        return ['label' => $label, 'tone' => $tone];
    }

    /** @return Stat */
    protected function stat(string $label, int|string $value, string $hint, string $icon, string $tone): array
    {
        return ['label' => $label, 'value' => $value, 'hint' => $hint, 'icon' => $icon, 'tone' => $tone];
    }

    /**
     * Pastikan data yang diterima sesuai model modul ini.
     *
     * @template T of Model
     *
     * @param  class-string<T>  $class
     * @return T
     */
    protected function typed(Model $record, string $class): Model
    {
        return $record instanceof $class
            ? $record
            : throw new LogicException('Model tidak sesuai: '.$record::class);
    }
}
