<?php

namespace App\Cms\Resources;

use App\Cms\CmsResource;
use App\Cms\Field;
use App\Cms\Initials;
use App\Cms\MediaData;
use App\Cms\MediaRules;
use App\Models\TeamMember;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\Rule;

class TeamMemberResource extends CmsResource
{
    private const LEVELS = ['leader' => 'Pimpinan', 'editor' => 'Redaktur', 'staff' => 'Reporter & Tim Pendukung'];

    private const POSITIONS = [
        'Pemimpin Umum', 'Pemimpin Redaksi', 'Penanggung Jawab', 'Redaktur Pelaksana',
        'Redaktur Jawa Barat', 'Redaktur Ekonomi', 'Redaktur Olahraga', 'Redaktur Foto & Video',
        'Reporter', 'Fotografer', 'Editor Bahasa', 'Desainer Grafis', 'Media Sosial', 'Teknologi Informasi',
    ];

    public function key(): string
    {
        return 'redaksi';
    }

    public function title(): string
    {
        return 'Redaksi';
    }

    public function singular(): string
    {
        return 'anggota';
    }

    public function model(): string
    {
        return TeamMember::class;
    }

    public function layout(): string
    {
        return 'team';
    }

    public function formMode(): string
    {
        return 'modal';
    }

    public function perPage(): int
    {
        return 100;
    }

    public function reorderable(): bool
    {
        return true;
    }

    public function searchPlaceholder(): string
    {
        return 'Cari nama anggota...';
    }

    public function query(User $user): Builder
    {
        return TeamMember::query()
            ->with('photo')
            ->orderByRaw("case level when 'leader' then 1 when 'editor' then 2 else 3 end")
            ->orderBy('sort_order')
            ->orderBy('id');
    }

    public function searchable(): array
    {
        return ['name', 'position', 'email'];
    }

    public function filters(User $user): array
    {
        return [[
            'name' => 'tingkat',
            'label' => 'Semua Kelompok',
            'options' => self::LEVELS,
            'apply' => fn (Builder $query, string $value) => $query->where('level', $value),
        ]];
    }

    public function columns(): array
    {
        return [$this->column('name', 'Anggota')];
    }

    public function row(Model $record): array
    {
        $member = $this->typed($record, TeamMember::class);

        return [
            'name' => $member->name,
            'initials' => Initials::of($member->name),
            'position' => $member->position,
            'email' => $member->email,
            'photo' => $member->photo?->url(),
            'group' => $member->level === 'leader' ? 'Pimpinan' : 'Redaktur dan Reporter',
            'active' => $member->is_active,
        ];
    }

    public function formMeta(User $user, ?Model $record): array
    {
        return [
            'subtitle' => 'Tampil di halaman Redaksi situs',
            ...($record ? [] : ['submitLabel' => 'Simpan Anggota']),
        ];
    }

    public function fields(User $user, ?Model $record): array
    {
        $member = $record === null ? null : $this->typed($record, TeamMember::class);

        return [
            Field::media('photo_media_id', 'Foto')->variant('avatar')->help('Gambar persegi, maksimal 2 MB')
                ->previews(MediaData::previews([$member?->photo_media_id])),
            Field::text('name', 'Nama Lengkap')->required()->placeholder('Tulis nama lengkap'),
            Field::text('position', 'Jabatan')->required()->suggestions(self::POSITIONS)->placeholder('Pilih atau ketik jabatan')->half(),
            Field::select('level', 'Kelompok', self::LEVELS)->default('staff')->required()->half(),
            Field::email('email', 'Email')->placeholder('nama@jalancagak.com')->half(),
            Field::number('sort_order', 'Urutan Tampil')->default(0)->half(),
            Field::checkbox('is_active', 'Tampilkan di halaman Redaksi')->default(true),
        ];
    }

    public function rules(User $user, ?Model $record): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'position' => ['required', 'string', 'max:100'],
            'email' => ['nullable', 'email', 'max:255'],
            'level' => ['required', Rule::in(array_keys(self::LEVELS))],
            'sort_order' => ['required', 'integer', 'min:0', 'max:999'],
            'photo_media_id' => ['nullable', 'integer', MediaRules::image()],
            'is_active' => ['boolean'],
        ];
    }
}
