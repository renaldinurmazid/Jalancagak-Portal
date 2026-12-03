<?php

namespace App\Cms\Resources;

use App\Cms\CmsTime;
use App\Cms\ContentResource;
use App\Cms\Field;
use App\Cms\MediaData;
use App\Cms\MediaRules;
use App\Models\User;
use App\Models\Video;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class VideoResource extends ContentResource
{
    public function key(): string
    {
        return 'video';
    }

    public function title(): string
    {
        return 'Video';
    }

    public function singular(): string
    {
        return 'video';
    }

    public function model(): string
    {
        return Video::class;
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
        return parent::query($user)->with('thumbnail');
    }

    public function viewUrl(User $user, Model $record): ?string
    {
        return $this->isLive($record) ? route('gallery.video', $this->typed($record, Video::class)->slug, false) : null;
    }

    public function columns(): array
    {
        return [$this->column('title', 'Judul')];
    }

    public function row(Model $record): array
    {
        $video = $this->typed($record, Video::class);

        return [
            'title' => $video->title,
            'image' => $video->thumbnail?->url(),
            'overlay' => $this->duration($video->duration_seconds),
            'video' => true,
            'status' => $this->statusBadge($video),
            'info' => $this->isLive($video) ? number_format($video->views_count, 0, ',', '.').' tayangan' : 'Belum tayang',
            'date' => CmsTime::date($video->published_at ?? $video->updated_at),
        ];
    }

    public function fields(User $user, ?Model $record): array
    {
        $video = $record === null ? null : $this->typed($record, Video::class);
        $publication = $this->publicationFields($user);

        if ($this->manages($user)) {
            $publication[] = Field::checkbox('is_featured', 'Video pilihan')->card('Publikasi')->side();
        }

        return [
            Field::youtube('video_url', 'Tautan Video YouTube')->placeholder('https://www.youtube.com/watch?v=...')->card('Sumber Video'),
            Field::text('duration', 'Durasi')->placeholder('04:12')->help('Format menit:detik.')->card('Sumber Video'),
            Field::text('title', 'Judul Video')->required()->placeholder('Tulis judul video')->card('Detail Video'),
            Field::text('slug', 'Alamat')->prefix('/video/')->placeholder('dibuat otomatis dari judul')->card('Detail Video'),
            Field::textarea('description', 'Deskripsi')->rows(4)->placeholder('Tulis deskripsi singkat video')->card('Detail Video'),
            ...$publication,
            Field::checkbox('allow_comments', 'Izinkan komentar')->default(true)->card('Publikasi')->side(),
            ...$this->classificationFields($video),
            Field::media('thumbnail_media_id', 'Gambar sampul')->variant('dropzone')
                ->previews(MediaData::previews([$video?->thumbnail_media_id]))->card('Gambar Sampul')->side(),
        ];
    }

    protected function value(Model $record, Field $field): mixed
    {
        $video = $this->typed($record, Video::class);

        return match ($field->name()) {
            'duration' => $this->duration($video->duration_seconds),
            'tags' => $video->tags()->orderBy('name')->pluck('name')->all(),
            default => parent::value($record, $field),
        };
    }

    public function rules(User $user, ?Model $record): array
    {
        return [
            ...$this->publicationRules($user, $record),
            'video_url' => ['nullable', 'string', 'max:500', 'regex:#^https://(www\.|m\.)?(youtube\.com|youtu\.be)/\S+$#'],
            'duration' => ['nullable', 'regex:/^\d{1,3}:[0-5]\d$/'],
            'description' => ['nullable', 'string', 'max:5000'],
            'thumbnail_media_id' => ['nullable', 'integer', MediaRules::image()],
            ...($this->manages($user) ? ['is_featured' => ['boolean']] : []),
        ];
    }

    public function save(User $user, Model $record, array $data): void
    {
        $video = $this->typed($record, Video::class);
        $data = $this->publicationData($user, $video, $data);

        if (array_key_exists('duration', $data)) {
            [$minutes, $seconds] = array_pad(explode(':', (string) $data['duration']), 2, '0');
            $data['duration_seconds'] = (int) $minutes * 60 + (int) $seconds;
        }

        $video->fill($data)->save();

        if (array_key_exists('tags', $data)) {
            $video->tags()->sync($this->tagIds($data['tags']));
        }
    }

    private function duration(int $seconds): string
    {
        return sprintf('%02d:%02d', intdiv($seconds, 60), $seconds % 60);
    }
}
