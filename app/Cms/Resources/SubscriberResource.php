<?php

namespace App\Cms\Resources;

use App\Cms\CmsResource;
use App\Cms\CmsTime;
use App\Cms\Field;
use App\Enums\UserRole;
use App\Models\NewsletterSubscriber;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\Rule;

class SubscriberResource extends CmsResource
{
    public const STATUSES = ['active' => 'Aktif', 'pending' => 'Belum konfirmasi', 'unsubscribed' => 'Berhenti'];

    public const SOURCES = ['beranda' => 'Beranda', 'footer' => 'Footer', 'detail' => 'Detail Berita', 'daftar' => 'Daftar Berita'];

    public function key(): string
    {
        return 'pelanggan';
    }

    public function title(): string
    {
        return 'Pelanggan Buletin';
    }

    public function singular(): string
    {
        return 'pelanggan';
    }

    public function model(): string
    {
        return NewsletterSubscriber::class;
    }

    /** Berisi data pribadi pembaca, jadi hanya admin. */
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
        return 'Cari alamat email...';
    }

    public function query(User $user): Builder
    {
        return NewsletterSubscriber::query()->latest()->latest('id');
    }

    public function searchable(): array
    {
        return ['email'];
    }

    public function filters(User $user): array
    {
        return [
            [
                'name' => 'status',
                'label' => 'Semua Status',
                'options' => self::STATUSES,
                'apply' => fn (Builder $query, string $value) => $query->where('status', $value),
            ],
            [
                'name' => 'sumber',
                'label' => 'Semua Sumber',
                'options' => self::SOURCES,
                'apply' => fn (Builder $query, string $value) => $query->where('source', $value),
            ],
        ];
    }

    public function stats(User $user): array
    {
        $month = CmsTime::local(now())->startOfMonth();
        $label = $month->translatedFormat('F Y');
        $count = fn (string $column, string $value): int => NewsletterSubscriber::query()->where($column, $value)->count();

        return [
            $this->stat('Pelanggan Aktif', $count('status', 'active'), 'Total saat ini', 'subscriber', 'green'),
            $this->stat('Pelanggan Baru', NewsletterSubscriber::query()->where('created_at', '>=', $month->utc())->count(), $label, 'plus', 'blue'),
            $this->stat('Berhenti Berlangganan', NewsletterSubscriber::query()->where('unsubscribed_at', '>=', $month->utc())->count(), $label, 'close', 'red'),
            $this->stat('Belum Konfirmasi', $count('status', 'pending'), 'Menunggu konfirmasi email', 'message', 'orange'),
        ];
    }

    public function extra(User $user): array
    {
        return ['exportUrl' => route('admin.subscribers.export', [], false)];
    }

    public function bulkActions(User $user): array
    {
        return [['key' => 'delete', 'label' => 'Hapus terpilih', 'tone' => 'danger']];
    }

    public function columns(): array
    {
        return [
            $this->column('email', 'Alamat Email', 'email'),
            $this->column('status', 'Status', 'badge'),
            $this->column('source', 'Sumber'),
            $this->column('created_at', 'Terdaftar'),
        ];
    }

    public function row(Model $record): array
    {
        $subscriber = $this->typed($record, NewsletterSubscriber::class);

        return [
            'email' => $subscriber->email,
            'status' => $this->badge(self::STATUSES[$subscriber->status] ?? $subscriber->status, match ($subscriber->status) {
                'active' => 'success',
                'pending' => 'warning',
                default => 'danger',
            }),
            'source' => self::SOURCES[$subscriber->source] ?? null,
            'created_at' => CmsTime::date($subscriber->created_at),
        ];
    }

    public function canCreate(User $user): bool
    {
        return false;
    }

    public function fields(User $user, ?Model $record): array
    {
        return [
            Field::readonly('email', 'Email'),
            Field::select('status', 'Status', self::STATUSES)->required(),
        ];
    }

    public function rules(User $user, ?Model $record): array
    {
        return ['status' => ['required', Rule::in(array_keys(self::STATUSES))]];
    }

    public function save(User $user, Model $record, array $data): void
    {
        $subscriber = $this->typed($record, NewsletterSubscriber::class);
        $subscriber->fill($data);

        if ($subscriber->isDirty('status')) {
            $subscriber->fill([
                'verified_at' => $subscriber->status === 'active' ? ($subscriber->verified_at ?? now()) : $subscriber->verified_at,
                'unsubscribed_at' => $subscriber->status === 'unsubscribed' ? now() : null,
            ]);
        }

        $subscriber->save();
    }
}
