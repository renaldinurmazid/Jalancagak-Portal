import { Head } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import AlbumCard from '@/components/portal/album-card';
import { Badge, Meta } from '@/components/portal/article-cards';
import { Breadcrumb } from '@/components/portal/page-hero';
import SectionHeading from '@/components/portal/section-heading';
import { TagList } from '@/components/portal/sidebar';
import { ShareButtons } from '@/components/portal/social-links';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';
import { container } from '@/lib/portal';
import { share } from '@/lib/share';
import { cn } from '@/lib/utils';
import { photos } from '@/routes/gallery';
import type { Album, Tag } from '@/types/portal';

type Photo = {
    id: number;
    url: string;
    alt: string;
    caption: string;
    credit: string;
};

type Props = {
    album: Album & { region: string | null; tags: Tag[]; items: Photo[] };
    related: Album[];
};

function Lightbox({
    items,
    index,
    onChange,
}: {
    items: Photo[];
    index: number | null;
    onChange: (index: number | null) => void;
}) {
    const photo = index === null ? null : items[index];

    const step = (direction: -1 | 1) => {
        if (index !== null) {
            onChange((index + direction + items.length) % items.length);
        }
    };

    const keys = (event: KeyboardEvent) => {
        if (event.key === 'ArrowLeft') {
            step(-1);
        } else if (event.key === 'ArrowRight') {
            step(1);
        }
    };

    const buttonClass =
        'flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-flame';

    return (
        <Dialog
            open={photo !== null}
            onOpenChange={(open) => !open && onChange(null)}
        >
            <DialogContent
                onKeyDown={keys}
                className="border-0 bg-brand-dark p-4 font-portal text-white sm:max-w-[960px]"
            >
                <DialogTitle className="pr-8 text-sm font-medium">
                    Foto {(index ?? 0) + 1} dari {items.length}
                </DialogTitle>
                {photo && (
                    <img
                        src={photo.url}
                        alt={photo.alt}
                        className="max-h-[68vh] w-full rounded object-contain"
                    />
                )}
                <div className="flex items-start justify-between gap-4">
                    <button
                        type="button"
                        className={buttonClass}
                        aria-label="Foto sebelumnya"
                        onClick={() => step(-1)}
                    >
                        <ChevronLeft className="size-5" />
                    </button>
                    <DialogDescription className="text-center text-sm text-gray-200">
                        {photo?.caption}
                        {photo?.credit && (
                            <span className="block text-xs text-gray-400">
                                Foto: {photo.credit}
                            </span>
                        )}
                    </DialogDescription>
                    <button
                        type="button"
                        className={buttonClass}
                        aria-label="Foto berikutnya"
                        onClick={() => step(1)}
                    >
                        <ChevronRight className="size-5" />
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    );
}

export default function AlbumShow({ album, related }: Props) {
    const [index, setIndex] = useState<number | null>(null);

    return (
        <>
            <Head title={album.title}>
                <meta name="description" content={album.description} />
            </Head>

            <div className={cn(container, 'py-8')}>
                <Breadcrumb
                    items={[
                        { label: 'Foto', href: photos.url() },
                        { label: album.category },
                    ]}
                />
                <h1 className="mt-4 font-heading text-3xl font-bold break-words sm:text-[40px] sm:leading-[50px]">
                    {album.title}
                </h1>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-4 text-gray-500">
                        <Badge>{album.category}</Badge>
                        <Meta icon="date">{album.date}</Meta>
                        <span className="text-xs">{album.photos} foto</span>
                        {album.region && (
                            <span className="text-xs">{album.region}</span>
                        )}
                    </div>
                    <ShareButtons
                        onSelect={(network) => share(network, album.title)}
                    />
                </div>
                {album.description && (
                    <p className="mt-4 max-w-[780px] text-base leading-7 break-words whitespace-pre-line text-gray-700">
                        {album.description}
                    </p>
                )}

                {album.items.length === 0 ? (
                    <p className="py-16 text-center text-sm text-gray-500">
                        Album ini belum berisi foto.
                    </p>
                ) : (
                    <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {album.items.map((photo, position) => (
                            <li key={photo.id}>
                                <figure>
                                    <button
                                        type="button"
                                        onClick={() => setIndex(position)}
                                        aria-label={`Perbesar foto ${position + 1}`}
                                        className="group block aspect-[3/2] w-full cursor-pointer overflow-hidden rounded bg-mist"
                                    >
                                        <img
                                            src={photo.url}
                                            alt={photo.alt}
                                            loading="lazy"
                                            className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                                        />
                                    </button>
                                    {photo.caption && (
                                        <figcaption className="mt-2 text-[13px] leading-5 text-gray-600">
                                            {photo.caption}
                                        </figcaption>
                                    )}
                                </figure>
                            </li>
                        ))}
                    </ul>
                )}

                {album.tags.length > 0 && (
                    <div className="mt-8 flex flex-wrap items-center gap-3">
                        <span className="text-sm">Tag:</span>
                        <TagList tags={album.tags} />
                    </div>
                )}

                {related.length > 0 && (
                    <section className="mt-10">
                        <SectionHeading>Album Lainnya</SectionHeading>
                        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {related.map((item) => (
                                <AlbumCard key={item.slug} album={item} />
                            ))}
                        </div>
                    </section>
                )}
            </div>

            <Lightbox items={album.items} index={index} onChange={setIndex} />
        </>
    );
}
