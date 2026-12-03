<?php

namespace App\Cms\Resources;

use App\Cms\CmsTime;
use App\Cms\ContentResource;
use App\Cms\Field;
use App\Cms\MediaData;
use App\Cms\MediaRules;
use App\Enums\ContentStatus;
use App\Models\Album;
use App\Models\AlbumPhoto;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\Rule;

class AlbumResource extends ContentResource
{
    public function key(): string
    {
        return 'album';
    }

    public function title(): string
    {
        return 'Album Foto';
    }

    public function singular(): string
    {
        return 'album';
    }

    public function createLabel(): string
    {
        return 'Buat Album';
    }

    public function model(): string
    {
        return Album::class;
    }

    public function layout(): string
    {
        return 'grid';
    }

    public function perPage(): int
    {
        return 8;
    }

    public function query(User $user): Builder
    {
        return parent::query($user)->with('cover')->withCount('photos');
    }

    public function viewUrl(User $user, Model $record): ?string
    {
        return $this->isLive($record) ? route('gallery.album', $this->typed($record, Album::class)->slug, false) : null;
    }

    public function columns(): array
    {
        return [$this->column('title', 'Judul')];
    }

    public function row(Model $record): array
    {
        $album = $this->typed($record, Album::class);

        return [
            'title' => $album->title,
            'image' => $album->cover?->url(),
            'overlay' => $album->getAttribute('photos_count').' foto',
            'video' => false,
            'status' => $this->statusBadge($album),
            'info' => $album->category?->name,
            'date' => CmsTime::date($album->published_at ?? $album->updated_at),
        ];
    }

    public function fields(User $user, ?Model $record): array
    {
        $album = $record === null ? null : $this->typed($record, Album::class);
        $photoIds = $album === null ? [] : $album->photos()->pluck('media_id')->all();
        $publication = $this->publicationFields($user);

        if ($this->manages($user)) {
            $publication[] = Field::checkbox('is_featured', 'Tampilkan sebagai album pilihan')->card('Publikasi')->side();
        }

        return [
            Field::text('title', 'Judul Album')->required()->placeholder('Tulis judul album')->card('Informasi Album'),
            Field::text('slug', 'Alamat')->prefix('/foto/')->placeholder('dibuat otomatis dari judul')->card('Informasi Album'),
            Field::textarea('description', 'Deskripsi')->rows(4)->placeholder('Ceritakan isi album ini')->card('Informasi Album'),
            Field::gallery('photos', 'Foto')->previews(MediaData::previews($photoIds))->card('Foto dalam Album'),
            ...$publication,
            Field::checkbox('allow_comments', 'Izinkan komentar')->default(true)->card('Publikasi')->side(),
            ...$this->classificationFields($album),
        ];
    }

    protected function value(Model $record, Field $field): mixed
    {
        $album = $this->typed($record, Album::class);

        return match ($field->name()) {
            'photos' => $album->photos()->get()->map(fn (AlbumPhoto $photo): array => [
                'media_id' => $photo->media_id,
                'caption' => $photo->caption ?? '',
            ])->all(),
            'tags' => $album->tags()->orderBy('name')->pluck('name')->all(),
            default => parent::value($record, $field),
        };
    }

    public function rules(User $user, ?Model $record): array
    {
        return [
            ...$this->publicationRules($user, $record),
            'description' => ['nullable', 'string', 'max:5000'],
            'photos' => [
                // Album yang terbit minimal punya satu foto.
                Rule::requiredIf(fn (): bool => request()->input('status') === ContentStatus::Published->value),
                'array',
                'max:100',
            ],
            'photos.*.media_id' => ['required', 'integer', 'distinct', MediaRules::image()],
            'photos.*.caption' => ['nullable', 'string', 'max:500'],
            ...($this->manages($user) ? ['is_featured' => ['boolean']] : []),
        ];
    }

    public function save(User $user, Model $record, array $data): void
    {
        $album = $this->typed($record, Album::class);
        $data = $this->publicationData($user, $album, $data);
        $photos = is_array($data['photos'] ?? null) ? array_values($data['photos']) : null;

        // Foto pertama menjadi sampul album.
        if ($photos !== null) {
            $data['cover_media_id'] = is_array($photos[0] ?? null) ? $photos[0]['media_id'] : null;
        }

        $album->fill($data)->save();

        if (array_key_exists('tags', $data)) {
            $album->tags()->sync($this->tagIds($data['tags']));
        }

        if ($photos === null) {
            return;
        }

        $album->photos()->whereNotIn('media_id', array_column($photos, 'media_id'))->delete();

        foreach ($photos as $index => $photo) {
            if (is_array($photo)) {
                $album->photos()->updateOrCreate(
                    ['media_id' => $photo['media_id']],
                    ['caption' => $photo['caption'] ?? null, 'sort_order' => $index + 1],
                );
            }
        }
    }
}
