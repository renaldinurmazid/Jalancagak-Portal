<?php

namespace App\Cms\Resources;

use App\Cms\CmsResource;
use App\Cms\CmsTime;
use App\Cms\Field;
use Illuminate\Database\Eloquent\Model;

/** Dasar untuk data yang aktif dalam rentang waktu: teks berjalan dan iklan. */
abstract class ScheduledResource extends CmsResource
{
    /** @return list<Field> */
    protected function scheduleFields(string $activeLabel): array
    {
        return [
            Field::datetime('starts_at', 'Mulai (WIB)')->help('Kosong = langsung aktif.'),
            Field::datetime('ends_at', 'Selesai (WIB)')->help('Kosong = tanpa batas.'),
            Field::checkbox('is_active', $activeLabel)->default(true),
        ];
    }

    /** @return array<string, mixed> */
    protected function scheduleRules(): array
    {
        $afterStart = request()->filled('starts_at') ? ['after:starts_at'] : [];

        return [
            'starts_at' => ['nullable', 'date'],
            'ends_at' => ['nullable', 'date', ...$afterStart],
            'is_active' => ['boolean'],
        ];
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    protected function scheduleData(Model $record, array $data): array
    {
        if (! $record->exists) {
            $data['sort_order'] = (int) $this->model()::query()->max('sort_order') + 1;
        }

        return [
            ...$data,
            'starts_at' => CmsTime::parse($data['starts_at'] ?? null),
            'ends_at' => CmsTime::parse($data['ends_at'] ?? null),
        ];
    }

    /** @return array{label: string, tone: string} */
    protected function scheduleBadge(Model $record): array
    {
        return match (true) {
            ! $record->getAttribute('is_active') => $this->badge('Nonaktif'),
            (bool) $record->getAttribute('starts_at')?->isFuture() => $this->badge('Terjadwal', 'info'),
            (bool) $record->getAttribute('ends_at')?->isPast() => $this->badge('Berakhir'),
            default => $this->badge('Aktif', 'success'),
        };
    }
}
