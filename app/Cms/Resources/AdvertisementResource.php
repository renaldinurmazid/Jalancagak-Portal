<?php

namespace App\Cms\Resources;

use App\Cms\CmsTime;
use App\Cms\Field;
use App\Cms\MediaData;
use App\Cms\MediaRules;
use App\Enums\UserRole;
use App\Models\Advertisement;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\Rule;

class AdvertisementResource extends ScheduledResource
{
    /** @var array<string, array{0: string, 1: string}> slot => [nama, ukuran] */
    private const PLACEMENTS = [
        'header' => ['Header', '728 × 90'],
        'sidebar' => ['Sidebar', '368 × 300'],
        'in_article' => ['Dalam Artikel', '728 × 250'],
        'footer' => ['Footer', '970 × 90'],
        'sidebar_bottom' => ['Sidebar Bawah', '368 × 300'],
    ];

    public function key(): string
    {
        return 'iklan';
    }

    public function title(): string
    {
        return 'Iklan';
    }

    public function singular(): string
    {
        return 'iklan';
    }

    public function model(): string
    {
        return Advertisement::class;
    }

    public function roles(): array
    {
        return [UserRole::Admin];
    }

    public function query(User $user): Builder
    {
        return Advertisement::query()->with('media')->orderBy('sort_order')->orderBy('id');
    }

    public function searchable(): array
    {
        return ['title', 'advertiser'];
    }

    public function filters(User $user): array
    {
        return [
            [
                'name' => 'slot',
                'label' => 'Semua Posisi',
                'options' => array_map(fn (array $slot): string => $slot[0], self::PLACEMENTS),
                'apply' => fn (Builder $query, string $value) => $query->where('placement', $value),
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
        $impressions = (int) Advertisement::query()->sum('impressions_count');
        $clicks = (int) Advertisement::query()->sum('clicks_count');
        $number = fn (int $value): string => number_format($value, 0, ',', '.');

        return [
            $this->stat('Iklan Aktif', $this->running()->count(), 'dari '.Advertisement::query()->count().' iklan', 'ad', 'green'),
            $this->stat('Total Tayangan', $number($impressions), 'Seluruh iklan', 'eye', 'blue'),
            $this->stat('Total Klik', $number($clicks), 'Seluruh iklan', 'trend', 'orange'),
            $this->stat('Rasio Klik', $this->ratio($clicks, $impressions), 'Klik dibagi tayangan', 'ticker', 'purple'),
        ];
    }

    public function extra(User $user): array
    {
        $filled = $this->running()->pluck('placement')->all();
        $slots = [];

        foreach (self::PLACEMENTS as $key => [$label, $size]) {
            $slots[] = ['key' => $key, 'label' => $label, 'size' => $size, 'filled' => in_array($key, $filled, true)];
        }

        return ['slots' => $slots];
    }

    public function columns(): array
    {
        return [
            $this->column('title', 'Iklan', 'media'),
            $this->column('placement', 'Posisi'),
            $this->column('period', 'Periode'),
            $this->column('impressions', 'Tayang', 'number'),
            $this->column('clicks', 'Klik', 'number'),
            $this->column('ctr', 'CTR'),
            $this->column('status', 'Status', 'badge'),
        ];
    }

    public function row(Model $record): array
    {
        $ad = $this->typed($record, Advertisement::class);
        [$label, $size] = self::PLACEMENTS[$ad->placement] ?? [$ad->placement, ''];

        return [
            'title' => ['title' => $ad->title, 'subtitle' => $size, 'image' => $ad->media?->url()],
            'placement' => $label,
            'period' => CmsTime::period($ad->starts_at, $ad->ends_at),
            'impressions' => $ad->impressions_count ?: null,
            'clicks' => $ad->impressions_count ? $ad->clicks_count : null,
            'ctr' => $ad->impressions_count ? $this->ratio($ad->clicks_count, $ad->impressions_count) : null,
            'status' => $this->scheduleBadge($ad),
        ];
    }

    public function formMeta(User $user, ?Model $record): array
    {
        if ($record !== null) {
            $ad = $this->typed($record, Advertisement::class);
            $label = self::PLACEMENTS[$ad->placement][0] ?? $ad->placement;
            $live = $this->running()->whereKey($ad->id)->exists();

            return ['note' => $live ? "Sedang tayang di {$label}" : 'Tidak sedang tayang'];
        }

        return [
            'secondary' => ['label' => 'Simpan Draf', 'set' => ['is_active' => false]],
            'primary' => ['label' => 'Pasang Iklan', 'set' => ['is_active' => true]],
        ];
    }

    public function fields(User $user, ?Model $record): array
    {
        $ad = $record === null ? null : $this->typed($record, Advertisement::class);
        $placements = [];

        foreach (self::PLACEMENTS as $key => [$label, $size]) {
            $placements[] = ['value' => $key, 'label' => $label, 'description' => $size];
        }

        $schedule = array_map(fn (Field $field): Field => $field->card('Jadwal Tayang')->side(), $this->scheduleFields('Aktifkan iklan'));

        $fields = [
            Field::text('title', 'Nama Iklan')->required()->placeholder('Contoh: Promo Akhir Tahun')->card('Detail Iklan'),
            Field::text('advertiser', 'Pengiklan')->placeholder('Nama usaha atau instansi')->half()->card('Detail Iklan'),
            Field::text('target_url', 'Tautan Tujuan')->required()->placeholder('https://...')->half()->card('Detail Iklan'),
            Field::radioCards('placement', 'Posisi Iklan', $placements)->default('header')->required()->card('Posisi Iklan'),
            Field::media('media_id', 'Materi iklan')->variant('dropzone')->help('Ukuran mengikuti posisi yang dipilih.')
                ->previews(MediaData::previews([$ad?->media_id]))->card('Materi Iklan'),
            Field::text('alt_text', 'Teks Alternatif')->placeholder('Jelaskan isi gambar iklan')->card('Materi Iklan'),
            ...$schedule,
        ];

        if ($ad !== null) {
            $fields[] = Field::metrics('performance', [
                ['label' => 'Tayangan', 'value' => number_format($ad->impressions_count, 0, ',', '.')],
                ['label' => 'Klik', 'value' => number_format($ad->clicks_count, 0, ',', '.')],
                ['label' => 'Rasio Klik', 'value' => $this->ratio($ad->clicks_count, $ad->impressions_count)],
            ])->card('Kinerja')->side();
        } else {
            $fields[] = Field::note('hint', 'Data tayangan dan klik muncul setelah iklan aktif.')->side();
        }

        return $fields;
    }

    public function rules(User $user, ?Model $record): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'advertiser' => ['nullable', 'string', 'max:150'],
            'alt_text' => ['nullable', 'string', 'max:255'],
            'placement' => ['required', Rule::in(array_keys(self::PLACEMENTS))],
            'media_id' => ['nullable', 'integer', MediaRules::image()],
            'target_url' => ['required', 'string', 'max:500', 'regex:#^(/(?!/)|https?://)\S*$#'],
            ...$this->scheduleRules(),
        ];
    }

    public function save(User $user, Model $record, array $data): void
    {
        $record->fill($this->scheduleData($record, $data))->save();
    }

    /** @return Builder<Advertisement> iklan yang sedang tayang */
    private function running(): Builder
    {
        return Advertisement::query()
            ->where('is_active', true)
            ->where(fn (Builder $query) => $query->whereNull('starts_at')->orWhere('starts_at', '<=', now()))
            ->where(fn (Builder $query) => $query->whereNull('ends_at')->orWhere('ends_at', '>=', now()));
    }

    private function ratio(int $clicks, int $impressions): string
    {
        return $impressions === 0 ? '—' : number_format($clicks / $impressions * 100, 2, ',', '.').'%';
    }
}
