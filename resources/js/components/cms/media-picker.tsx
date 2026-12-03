import { Check } from 'lucide-react';
import { useCallback, useState } from 'react';
import type { ReactNode } from 'react';
import { toast } from 'sonner';
import Dropzone from '@/components/cms/dropzone';
import { Pager, SearchInput } from '@/components/cms/ui';
import { useUpload } from '@/components/cms/use-upload';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { browse } from '@/routes/admin/media';
import type { MediaItem, MediaListing } from '@/types/cms';

type Props = {
    trigger: ReactNode;
    onSelect: (media: MediaItem) => void;
    /** Id yang sudah dipakai; bila diisi, dialog tetap terbuka (pilih banyak). */
    selected?: number[];
};

export default function MediaPicker({ trigger, onSelect, selected }: Props) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [listing, setListing] = useState<MediaListing | null>(null);
    const { upload, uploading } = useUpload();
    const multiple = selected !== undefined;

    const load = useCallback(async (keyword: string, page: number) => {
        try {
            const response = await fetch(
                browse.url({ query: { cari: keyword, halaman: page } }),
                { headers: { Accept: 'application/json' } },
            );

            if (!response.ok) {
                throw new Error(String(response.status));
            }

            setListing((await response.json()) as MediaListing);
        } catch {
            toast.error('Pustaka media gagal dimuat.');
        }
    }, []);

    const choose = (media: MediaItem) => {
        onSelect(media);

        if (!multiple) {
            setOpen(false);
        }
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                setOpen(next);

                if (next) {
                    void load(search, 1);
                }
            }}
        >
            <DialogTrigger asChild>{trigger}</DialogTrigger>
            <DialogContent className="flex max-h-[90vh] flex-col sm:max-w-3xl">
                <DialogTitle className="font-heading">
                    Pustaka media
                </DialogTitle>
                <DialogDescription>
                    {multiple
                        ? 'Klik gambar untuk menambahkannya.'
                        : 'Klik gambar untuk memilih.'}
                </DialogDescription>
                <SearchInput
                    value={search}
                    placeholder="Cari gambar, lalu tekan Enter"
                    onChange={(event) => setSearch(event.target.value)}
                    onKeyDown={(event) => {
                        // Dialog ada di dalam formulir; Enter jangan menyimpan.
                        if (event.key === 'Enter') {
                            event.preventDefault();
                            void load(search, 1);
                        }
                    }}
                />
                <div className="min-h-40 flex-1 space-y-3 overflow-y-auto p-1">
                    <Dropzone
                        title="Seret gambar ke sini atau klik untuk mengunggah"
                        className="py-4"
                        busy={uploading}
                        multiple={multiple}
                        onFiles={(files) =>
                            void upload(files, (media) => {
                                // Daftar terpilih diperbarui oleh pemanggil.
                                onSelect(media);

                                if (!multiple) {
                                    setOpen(false);
                                }

                                void load('', 1);
                            })
                        }
                    />
                    {listing === null ? (
                        <p className="py-8 text-center text-sm text-muted-foreground">
                            Memuat…
                        </p>
                    ) : listing.items.length === 0 ? (
                        <p className="py-8 text-center text-sm text-muted-foreground">
                            Tidak ada gambar.
                        </p>
                    ) : (
                        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {listing.items.map((media) => {
                                const used = selected?.includes(media.id);

                                return (
                                    <li key={media.id}>
                                        <button
                                            type="button"
                                            data-media
                                            disabled={used}
                                            onClick={() => choose(media)}
                                            className={cn(
                                                'relative block w-full cursor-pointer rounded-lg border p-2 text-left hover:border-ring',
                                                used &&
                                                    'cursor-default opacity-60',
                                            )}
                                        >
                                            <img
                                                src={media.url}
                                                alt={media.alt ?? ''}
                                                loading="lazy"
                                                className="aspect-[4/3] w-full rounded object-cover"
                                            />
                                            {used && (
                                                <span className="absolute top-3 right-3 rounded-full bg-primary p-1 text-primary-foreground">
                                                    <Check className="size-3" />
                                                </span>
                                            )}
                                            <span className="mt-1.5 block truncate text-xs">
                                                {media.name}
                                            </span>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>
                {listing && (
                    <Pager
                        className="px-0 py-0"
                        pagination={listing.pagination}
                        onChange={(page) => void load(search, page)}
                    />
                )}
                {multiple && (
                    <Button type="button" onClick={() => setOpen(false)}>
                        Selesai
                    </Button>
                )}
            </DialogContent>
        </Dialog>
    );
}
