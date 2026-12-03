import { Head, router, setLayoutProps, useForm } from '@inertiajs/react';
import { Copy, FileText, Film, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { toast } from 'sonner';
import ConfirmDialog from '@/components/cms/confirm-dialog';
import Dropzone from '@/components/cms/dropzone';
import {
    FilterSelect,
    Pager,
    Panel,
    SearchInput,
    Tabs,
} from '@/components/cms/ui';
import { useUpload } from '@/components/cms/use-upload';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { controlClass, formatBytes } from '@/lib/cms';
import { cn } from '@/lib/utils';
import { destroy, index, update } from '@/routes/admin/media';
import type { MediaItem, MediaListing } from '@/types/cms';

type Props = MediaListing & {
    tabs: { key: string; label: string; count: number }[];
    months: { value: string; label: string }[];
    maxKilobytes: number;
};

const ACCEPT =
    'image/jpeg,image/png,image/webp,image/gif,video/mp4,application/pdf';

function Preview({
    media,
    className,
}: {
    media: MediaItem;
    className: string;
}) {
    if (media.kind === 'gambar') {
        return (
            <img
                src={media.url}
                alt={media.alt ?? ''}
                loading="lazy"
                className={cn('rounded object-cover', className)}
            />
        );
    }

    const Icon = media.kind === 'video' ? Film : FileText;

    return (
        <span
            className={cn(
                'flex items-center justify-center rounded bg-muted',
                className,
            )}
        >
            <Icon className="size-8 text-muted-foreground" />
        </span>
    );
}

function Detail({ media }: { media: MediaItem }) {
    const form = useForm({
        alt: media.alt ?? '',
        caption: media.caption ?? '',
        credit: media.credit ?? '',
    });

    const save = (event: FormEvent) => {
        event.preventDefault();
        form.patch(update.url(media.id), {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const copy = () => {
        const link = new URL(media.url, window.location.origin).toString();

        if (!navigator.clipboard) {
            toast.error('Peramban tidak mengizinkan penyalinan tautan.');

            return;
        }

        navigator.clipboard.writeText(link).then(
            () => toast.success('Tautan disalin.'),
            () => toast.error('Tautan gagal disalin.'),
        );
    };

    const facts = [
        ['Nama', media.name],
        ['Ukuran', formatBytes(media.size)],
        ['Dimensi', media.width ? `${media.width} × ${media.height}` : '—'],
        ['Diunggah', media.uploadedAt],
        ['Oleh', media.uploader ?? '—'],
    ];

    return (
        <Panel title="Detail Berkas">
            <a href={media.url} target="_blank" rel="noreferrer">
                <Preview media={media} className="aspect-[3/2] w-full" />
            </a>
            <dl className="mt-4 space-y-2.5 border-b pb-4 text-[13px]">
                {facts.map(([label, value]) => (
                    <div
                        key={label}
                        className="grid grid-cols-[90px_1fr] gap-2"
                    >
                        <dt className="text-muted-foreground">{label}</dt>
                        <dd className="break-all">{value}</dd>
                    </div>
                ))}
            </dl>
            <form onSubmit={save} className="mt-4 space-y-4">
                {(
                    [
                        ['alt', 'Teks Alternatif'],
                        ['caption', 'Keterangan'],
                        ['credit', 'Sumber atau Fotografer'],
                    ] as const
                ).map(([name, label]) => (
                    <div key={name} className="space-y-2">
                        <label htmlFor={name} className="block text-[13px]">
                            {label}
                        </label>
                        {name === 'caption' ? (
                            <textarea
                                id={name}
                                rows={3}
                                value={form.data[name]}
                                disabled={!media.canModify}
                                className={cn(controlClass, 'h-auto py-3')}
                                onChange={(event) =>
                                    form.setData(name, event.target.value)
                                }
                            />
                        ) : (
                            <input
                                id={name}
                                value={form.data[name]}
                                disabled={!media.canModify}
                                className={controlClass}
                                onChange={(event) =>
                                    form.setData(name, event.target.value)
                                }
                            />
                        )}
                        <InputError message={form.errors[name]} />
                    </div>
                ))}
                {media.canModify && form.isDirty && (
                    <Button
                        type="submit"
                        className="w-full"
                        disabled={form.processing}
                    >
                        Simpan Detail
                    </Button>
                )}
            </form>
            <div className="mt-4 flex gap-2.5">
                <button
                    type="button"
                    className="inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-md tone-success px-3.5 text-xs font-medium"
                    onClick={copy}
                >
                    <Copy className="size-3.5" /> Salin Tautan
                </button>
                {media.canModify && (
                    <ConfirmDialog
                        title="Hapus berkas?"
                        description="Berkas dihapus permanen. Yang masih dipakai konten tidak bisa dihapus."
                        confirmLabel="Hapus"
                        onConfirm={() =>
                            router.delete(destroy.url(media.id), {
                                preserveScroll: true,
                                preserveState: true,
                            })
                        }
                        trigger={
                            <button
                                type="button"
                                className="inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-md tone-danger px-3.5 text-xs font-medium"
                            >
                                <Trash2 className="size-3.5" /> Hapus
                            </button>
                        }
                    />
                )}
            </div>
        </Panel>
    );
}

export default function MediaLibrary({
    items,
    search,
    kind,
    month,
    pagination,
    tabs,
    months,
    maxKilobytes,
}: Props) {
    const [keyword, setKeyword] = useState(search);
    const [picked, setPicked] = useState<number | null>(null);
    const { upload, uploading } = useUpload();
    const current = items.find((item) => item.id === picked) ?? items[0];
    const limit = `${(maxKilobytes / 1024).toLocaleString('id-ID', { maximumFractionDigits: 1 })} MB`;

    setLayoutProps({
        breadcrumbs: [
            { title: 'Konten', href: '' },
            { title: 'Media', href: index() },
        ],
    });

    const visit = (changes: Record<string, string | number>) => {
        const query = Object.fromEntries(
            Object.entries({
                jenis: kind,
                cari: search,
                bulan: month,
                ...changes,
            }).filter(([, value]) => value !== ''),
        );

        router.get(
            index.url({ query }),
            {},
            { preserveState: true, preserveScroll: true },
        );
    };

    const add = (files: File[]) => {
        let last: number | null = null;

        void upload(files, (media) => (last = media.id)).then(() => {
            if (last !== null) {
                setPicked(last);
                router.get(
                    index.url(),
                    {},
                    { preserveState: true, preserveScroll: true },
                );
            }
        });
    };

    return (
        <>
            <Head title="Media" />
            <div className="grid items-start gap-5 p-4 md:px-7 md:py-5 xl:grid-cols-[minmax(0,1fr)_300px]">
                <Panel bodyClassName="p-0">
                    <Tabs
                        tabs={tabs}
                        active={kind}
                        onSelect={(key) => visit({ jenis: key })}
                    />
                    <div className="flex flex-wrap items-center gap-2.5 p-5">
                        <form
                            role="search"
                            className="w-full sm:w-[260px]"
                            onSubmit={(event) => {
                                event.preventDefault();
                                visit({ cari: keyword.trim() });
                            }}
                        >
                            <SearchInput
                                value={keyword}
                                placeholder="Cari nama berkas..."
                                onChange={(event) =>
                                    setKeyword(event.target.value)
                                }
                            />
                        </form>
                        <FilterSelect
                            aria-label="Bulan unggah"
                            value={month}
                            onChange={(event) =>
                                visit({ bulan: event.target.value })
                            }
                        >
                            <option value="">Semua Bulan</option>
                            {months.map((item) => (
                                <option key={item.value} value={item.value}>
                                    {item.label}
                                </option>
                            ))}
                        </FilterSelect>
                        <label className="ml-auto inline-flex h-10 cursor-pointer items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground focus-within:ring-[3px] focus-within:ring-ring/40 hover:opacity-90">
                            {uploading ? (
                                <Spinner />
                            ) : (
                                <Plus className="size-4" />
                            )}
                            Unggah Media
                            <input
                                type="file"
                                multiple
                                accept={ACCEPT}
                                disabled={uploading}
                                className="sr-only"
                                onChange={(event) => {
                                    add(Array.from(event.target.files ?? []));
                                    event.target.value = '';
                                }}
                            />
                        </label>
                    </div>
                    <div className="border-t p-5">
                        <Dropzone
                            title="Seret berkas ke sini atau klik untuk memilih"
                            hint={`JPG, PNG, WEBP, GIF, MP4, atau PDF. Maksimal ${limit} per berkas.`}
                            accept={ACCEPT}
                            multiple
                            busy={uploading}
                            onFiles={add}
                        />
                        {items.length === 0 ? (
                            <p className="py-12 text-center text-sm text-muted-foreground">
                                Tidak ada berkas.
                            </p>
                        ) : (
                            <ul className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 2xl:grid-cols-5">
                                {items.map((media) => (
                                    <li key={media.id}>
                                        <button
                                            type="button"
                                            data-media
                                            aria-pressed={
                                                media.id === current?.id
                                            }
                                            onClick={() => setPicked(media.id)}
                                            className={cn(
                                                'block w-full cursor-pointer rounded-lg border p-2 text-left hover:border-ring',
                                                media.id === current?.id &&
                                                    'border-flame ring-1 ring-flame hover:border-flame',
                                            )}
                                        >
                                            <Preview
                                                media={media}
                                                className="aspect-[5/4] w-full"
                                            />
                                            <span className="mt-2 block truncate text-[13px]">
                                                {media.name}
                                            </span>
                                            <span className="block text-xs text-muted-foreground">
                                                {formatBytes(media.size)}
                                            </span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                    <Pager
                        className="border-t"
                        pagination={pagination}
                        onChange={(page) => visit({ halaman: page })}
                    />
                </Panel>
                {current && (
                    <div className="xl:sticky xl:top-[92px]">
                        <Detail
                            key={`${current.id}${current.alt}${current.caption}${current.credit}`}
                            media={current}
                        />
                    </div>
                )}
            </div>
        </>
    );
}
