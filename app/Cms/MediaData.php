<?php

namespace App\Cms;

use App\Models\Media;

final class MediaData
{
    /**
     * @return array{id: int, url: string, name: string, kind: string, alt: string|null, caption: string|null, credit: string|null, width: int|null, height: int|null, size: int, uploadedAt: string, uploader: string|null}
     */
    public static function from(Media $media): array
    {
        return [
            'id' => (int) $media->id,
            'url' => $media->url(),
            'name' => $media->file_name,
            'kind' => self::kind($media->mime_type),
            'alt' => $media->alt,
            'caption' => $media->caption,
            'credit' => $media->credit,
            'width' => $media->width,
            'height' => $media->height,
            'size' => (int) $media->size,
            'uploadedAt' => CmsTime::date($media->created_at),
            'uploader' => $media->uploader?->name,
        ];
    }

    /** gambar, video, atau dokumen. */
    public static function kind(string $mime): string
    {
        return match (true) {
            str_starts_with($mime, 'image/') => 'gambar',
            str_starts_with($mime, 'video/') => 'video',
            default => 'dokumen',
        };
    }

    /**
     * Pratinjau untuk media yang sudah terpilih pada formulir.
     *
     * @param  array<int, mixed>  $ids
     * @return list<array<string, mixed>>
     */
    public static function previews(array $ids): array
    {
        return array_values(Media::query()
            ->with('uploader')
            ->whereKey(array_filter($ids))
            ->get()
            ->map(fn (Media $media): array => self::from($media))
            ->all());
    }
}
