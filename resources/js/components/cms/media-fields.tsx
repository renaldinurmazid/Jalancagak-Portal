import { Image, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import DragHandle from '@/components/cms/drag-handle';
import Dropzone from '@/components/cms/dropzone';
import MediaPicker from '@/components/cms/media-picker';
import { IconAction } from '@/components/cms/ui';
import { moveItem, useReorder } from '@/components/cms/use-reorder';
import { useUpload } from '@/components/cms/use-upload';
import { formatBytes } from '@/lib/cms';
import { cn } from '@/lib/utils';
import type { MediaItem, RowValue } from '@/types/cms';

/** Menyimpan data pratinjau media yang sudah atau baru dipilih. */
function useMediaCache(initial: MediaItem[]) {
    const [cache, setCache] = useState(
        () => new Map(initial.map((media) => [media.id, media])),
    );

    return {
        find: (id: number) => cache.get(id),
        remember: (media: MediaItem) =>
            setCache((current) => new Map(current).set(media.id, media)),
    };
}

const softButton =
    'inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-md px-3.5 text-xs font-medium hover:opacity-75';

const libraryLink =
    'cursor-pointer text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground';

export function MediaField({
    value,
    previews,
    variant = 'dropzone',
    help,
    label,
    fallback,
    onChange,
}: {
    value: number | null;
    previews: MediaItem[];
    variant?: 'dropzone' | 'avatar';
    help?: string;
    label: string;
    fallback?: { url: string; dark: boolean };
    onChange: (id: number | null) => void;
}) {
    const cache = useMediaCache(previews);
    const media = value === null ? undefined : cache.find(Number(value));
    const { upload, uploading } = useUpload();

    const select = (item: MediaItem) => {
        cache.remember(item);
        onChange(item.id);
    };

    if (variant === 'avatar') {
        return (
            <div className="flex items-center gap-4">
                {media ? (
                    <img
                        src={media.url}
                        alt=""
                        className="size-[76px] rounded-full object-cover"
                    />
                ) : (
                    <span className="flex size-[76px] items-center justify-center rounded-full bg-muted">
                        <Image className="size-5 text-muted-foreground" />
                    </span>
                )}
                <div className="space-y-2">
                    <div className="flex flex-wrap gap-2">
                        <MediaPicker
                            onSelect={select}
                            trigger={
                                <button
                                    type="button"
                                    className={cn(softButton, 'tone-success')}
                                >
                                    <Upload className="size-3.5" />
                                    {media ? 'Ganti Foto' : 'Unggah Foto'}
                                </button>
                            }
                        />
                        {media && (
                            <button
                                type="button"
                                className={cn(softButton, 'tone-danger')}
                                onClick={() => onChange(null)}
                            >
                                <Trash2 className="size-3.5" /> Hapus
                            </button>
                        )}
                    </div>
                    {help && (
                        <p className="text-xs text-muted-foreground">{help}</p>
                    )}
                </div>
            </div>
        );
    }

    if (fallback) {
        return (
            <div className="space-y-2.5">
                <div
                    className={cn(
                        'flex h-24 items-center justify-center rounded-md border p-4',
                        fallback.dark ? 'bg-brand' : 'bg-white',
                    )}
                >
                    <img
                        src={media?.url ?? fallback.url}
                        alt={label}
                        className="max-h-12 max-w-full object-contain"
                    />
                </div>
                <div className="flex justify-end gap-2">
                    {media && (
                        <button
                            type="button"
                            className={cn(softButton, 'tone-neutral')}
                            onClick={() => onChange(null)}
                        >
                            Pakai bawaan
                        </button>
                    )}
                    <MediaPicker
                        onSelect={select}
                        trigger={
                            <button
                                type="button"
                                className={cn(softButton, 'tone-success')}
                            >
                                <Upload className="size-3.5" /> Ganti
                            </button>
                        }
                    />
                </div>
            </div>
        );
    }

    if (!media) {
        return (
            <div className="space-y-2">
                <Dropzone
                    icon={Image}
                    title="Unggah gambar"
                    hint={help ?? 'JPG, PNG, WEBP, atau GIF'}
                    busy={uploading}
                    onFiles={(files) => void upload(files, select)}
                />
                <MediaPicker
                    onSelect={select}
                    trigger={
                        <button type="button" className={libraryLink}>
                            Pilih dari pustaka media
                        </button>
                    }
                />
            </div>
        );
    }

    return (
        <div className="space-y-3">
            <div className="flex justify-center rounded-md bg-muted">
                <img
                    src={media.url}
                    alt={media.alt ?? label}
                    className="max-h-80 w-full rounded-md object-contain"
                />
            </div>
            <div className="flex flex-wrap items-center gap-2">
                <MediaPicker
                    onSelect={select}
                    trigger={
                        <button
                            type="button"
                            className={cn(softButton, 'tone-success')}
                        >
                            <Upload className="size-3.5" /> Ganti Gambar
                        </button>
                    }
                />
                <button
                    type="button"
                    className={cn(softButton, 'tone-danger')}
                    onClick={() => onChange(null)}
                >
                    <Trash2 className="size-3.5" /> Hapus
                </button>
                <span className="ml-auto truncate text-xs text-muted-foreground">
                    {media.name} · {formatBytes(media.size)}
                </span>
            </div>
        </div>
    );
}

const COLLAPSED = 8;

export function GalleryField({
    value,
    previews,
    errors,
    onChange,
}: {
    value: RowValue[];
    previews: MediaItem[];
    errors: Record<number, string>;
    onChange: (rows: RowValue[]) => void;
}) {
    const cache = useMediaCache(previews);
    const { upload, uploading } = useUpload();
    const [expanded, setExpanded] = useState(false);
    // Unggahan berurutan harus menambah ke daftar terbaru.
    const rows = useRef(value);
    rows.current = value;

    const add = (media: MediaItem) => {
        cache.remember(media);

        if (!rows.current.some((row) => Number(row.media_id) === media.id)) {
            rows.current = [
                ...rows.current,
                { media_id: media.id, caption: '' },
            ];
            onChange(rows.current);
        }
    };

    const reorder = useReorder(value.length, (from, to) =>
        onChange(moveItem(value, from, to)),
    );
    const shown = expanded ? value : value.slice(0, COLLAPSED);

    return (
        <div className="space-y-4">
            <Dropzone
                title="Seret foto ke sini atau klik untuk memilih"
                hint="JPG, PNG, atau WEBP. Bisa memilih banyak berkas sekaligus."
                multiple
                busy={uploading}
                onFiles={(files) => {
                    setExpanded(true);
                    void upload(files, add);
                }}
            />
            <MediaPicker
                selected={value.map((row) => Number(row.media_id))}
                onSelect={add}
                trigger={
                    <button type="button" className={libraryLink}>
                        Pilih dari pustaka media
                    </button>
                }
            />

            {value.length === 0 ? (
                <p className="flex items-center gap-3 rounded-md tone-neutral px-4 py-3 text-[13px]">
                    <Image className="size-4 shrink-0" />
                    Belum ada foto. Foto pertama otomatis menjadi sampul album,
                    dan urutannya bisa digeser.
                </p>
            ) : (
                <ol className="grid grid-cols-2 gap-4 md:grid-cols-3 2xl:grid-cols-4">
                    {shown.map((row, index) => {
                        const media = cache.find(Number(row.media_id));

                        return (
                            <li
                                key={row.media_id}
                                {...reorder.item(index)}
                                className={cn(
                                    'rounded-lg border bg-card p-2',
                                    index === 0 &&
                                        'border-flame ring-1 ring-flame',
                                )}
                            >
                                <div className="relative">
                                    <img
                                        src={media?.url}
                                        alt={media?.alt ?? ''}
                                        draggable={false}
                                        className="aspect-[3/2] w-full rounded object-cover"
                                    />
                                    {index === 0 && (
                                        <span className="absolute top-2 left-2 rounded bg-flame px-2 py-0.5 text-[10px] font-semibold text-white">
                                            SAMPUL
                                        </span>
                                    )}
                                </div>
                                <input
                                    value={String(row.caption ?? '')}
                                    aria-label={`Keterangan foto ${index + 1}`}
                                    placeholder="Keterangan foto"
                                    className="mt-2 h-8 w-full rounded-md border border-input bg-background px-2.5 text-xs outline-none focus-visible:border-ring"
                                    onChange={(event) =>
                                        onChange(
                                            value.map((item, i) =>
                                                i === index
                                                    ? {
                                                          ...item,
                                                          caption:
                                                              event.target
                                                                  .value,
                                                      }
                                                    : item,
                                            ),
                                        )
                                    }
                                />
                                {errors[index] && (
                                    <p className="mt-1 text-xs text-destructive">
                                        {errors[index]}
                                    </p>
                                )}
                                <div className="mt-2 flex items-center justify-between">
                                    <DragHandle {...reorder.handle(index)} />
                                    <IconAction
                                        label="Keluarkan foto"
                                        tone="danger"
                                        onClick={() =>
                                            onChange(
                                                value.filter(
                                                    (_, i) => i !== index,
                                                ),
                                            )
                                        }
                                    >
                                        <Trash2 />
                                    </IconAction>
                                </div>
                            </li>
                        );
                    })}
                </ol>
            )}

            {value.length > COLLAPSED && (
                <div className="flex justify-between gap-3 text-[13px]">
                    <span className="text-muted-foreground">
                        Menampilkan {shown.length} dari {value.length} foto
                    </span>
                    <button
                        type="button"
                        className="cursor-pointer hover:underline"
                        onClick={() => setExpanded((open) => !open)}
                    >
                        {expanded ? 'Ringkas' : 'Tampilkan semua'}
                    </button>
                </div>
            )}
        </div>
    );
}
