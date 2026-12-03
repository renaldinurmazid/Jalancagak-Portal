<?php

namespace App\Cms\Resources;

use App\Cms\CmsResource;
use App\Cms\CmsTime;
use App\Cms\Field;
use App\Cms\Initials;
use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class UserResource extends CmsResource
{
    public function key(): string
    {
        return 'pengguna';
    }

    public function title(): string
    {
        return 'Pengguna';
    }

    public function singular(): string
    {
        return 'pengguna';
    }

    public function model(): string
    {
        return User::class;
    }

    public function roles(): array
    {
        return [UserRole::Admin];
    }

    public function formMode(): string
    {
        return 'modal';
    }

    public function searchPlaceholder(): string
    {
        return 'Cari nama atau email...';
    }

    public function query(User $user): Builder
    {
        return User::query()->orderByRaw('role is null')->orderBy('id');
    }

    public function searchable(): array
    {
        return ['name', 'email'];
    }

    public function filters(User $user): array
    {
        return [
            [
                'name' => 'peran',
                'label' => 'Semua Peran',
                'options' => collect(UserRole::cases())->mapWithKeys(fn (UserRole $role): array => [$role->value => $role->label()])->all(),
                'apply' => fn (Builder $query, string $value) => $query->where('role', $value),
            ],
            [
                'name' => 'status',
                'label' => 'Semua Status',
                'options' => ['aktif' => 'Aktif', 'nonaktif' => 'Nonaktif'],
                'apply' => fn (Builder $query, string $value) => $query->where('is_active', $value === 'aktif'),
            ],
        ];
    }

    public function stats(User $user): array
    {
        $counts = User::query()->toBase()->whereNotNull('role')->pluck('role')->countBy();
        $stat = fn (UserRole $role, string $icon, string $tone): array => $this->stat(
            $role->label(), (int) ($counts[$role->value] ?? 0), $role->description(), $icon, $tone,
        );

        return [
            $stat(UserRole::Admin, 'lock', 'orange'),
            $stat(UserRole::Editor, 'edit', 'green'),
            $stat(UserRole::Reporter, 'article', 'blue'),
            $stat(UserRole::Contributor, 'send', 'purple'),
        ];
    }

    public function columns(): array
    {
        return [
            $this->column('name', 'Pengguna', 'avatar'),
            $this->column('role', 'Peran', 'badge'),
            $this->column('status', 'Status', 'badge'),
            $this->column('last_login', 'Terakhir Masuk'),
        ];
    }

    public function row(Model $record): array
    {
        $account = $this->typed($record, User::class);

        return [
            'name' => ['title' => $account->name, 'subtitle' => $account->email, 'initials' => Initials::of($account->name)],
            'role' => $account->role
                ? $this->badge($account->role->label(), $account->role->tone())
                : $this->badge('Tanpa akses'),
            'status' => $account->is_active ? $this->badge('Aktif', 'success') : $this->badge('Nonaktif'),
            'last_login' => $account->last_login_at ? CmsTime::display($account->last_login_at) : 'Belum pernah',
        ];
    }

    /** "Lihat": berita karya pengguna ini. */
    public function viewUrl(User $user, Model $record): ?string
    {
        return route('admin.resources.index', ['resource' => 'berita', 'penulis' => $record->getKey()], false);
    }

    public function formMeta(User $user, ?Model $record): array
    {
        return [
            'subtitle' => 'Akun untuk masuk ke dashboard',
            ...($record ? [] : ['submitLabel' => 'Buat Akun']),
        ];
    }

    public function fields(User $user, ?Model $record): array
    {
        $roles = array_map(fn (UserRole $role): array => [
            'value' => $role->value, 'label' => $role->label(), 'description' => $role->description(),
        ], UserRole::cases());

        $roles[] = ['value' => '', 'label' => 'Tanpa akses', 'description' => 'Tidak bisa membuka CMS'];

        $password = $record === null
            ? [
                Field::password('password', 'Kata Sandi')->required()->placeholder('Minimal 8 karakter')->half(),
                Field::password('password_confirmation', 'Ulangi Kata Sandi')->required()->placeholder('Ketik sekali lagi')->half(),
            ]
            : [
                Field::action('reset', 'Kata Sandi', 'Kirim Tautan Atur Ulang', route('admin.users.reset-link', $record->getKey(), false))
                    ->help('Pengguna membuat kata sandi baru lewat tautan di email.'),
            ];

        return [
            Field::text('name', 'Nama Lengkap')->required()->placeholder('Tulis nama lengkap')->half(),
            Field::email('email', 'Email')->required()->placeholder('nama@jalancagak.com')->half(),
            ...$password,
            Field::radioCards('role', 'Peran', $roles)->default(UserRole::Reporter->value),
            Field::checkbox('is_active', 'Akun aktif')->default(true)->help('Pengguna bisa masuk ke dashboard'),
        ];
    }

    protected function value(Model $record, Field $field): mixed
    {
        // Kata sandi tidak pernah dikirim ke peramban.
        return str_starts_with($field->name(), 'password') ? '' : parent::value($record, $field);
    }

    public function rules(User $user, ?Model $record): array
    {
        $isSelf = $record?->getKey() === $user->id;

        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'lowercase', 'max:255', Rule::unique('users', 'email')->ignore($record?->getKey())],
            ...($record === null ? ['password' => ['required', 'string', 'confirmed', Password::defaults()]] : []),
            // Admin tidak boleh mencabut aksesnya sendiri.
            'role' => $isSelf ? ['required', Rule::in([UserRole::Admin->value])] : ['nullable', Rule::enum(UserRole::class)],
            'is_active' => $isSelf ? ['accepted'] : ['boolean'],
        ];
    }

    public function save(User $user, Model $record, array $data): void
    {
        $account = $this->typed($record, User::class);

        $account->fill(['name' => $data['name'], 'email' => $data['email']]);
        $account->forceFill(['role' => $data['role'] ?? null, 'is_active' => (bool) ($data['is_active'] ?? false)]);

        if (! $account->exists) {
            // Akun dibuat admin, jadi email dianggap sudah terverifikasi.
            $account->fill(['password' => $data['password']]);
            $account->forceFill(['email_verified_at' => now()]);
        }

        $account->save();
    }

    public function deletionBlocker(User $user, Model $record): ?string
    {
        return $record->getKey() === $user->id ? 'Anda tidak bisa menghapus akun sendiri dari sini.' : null;
    }
}
