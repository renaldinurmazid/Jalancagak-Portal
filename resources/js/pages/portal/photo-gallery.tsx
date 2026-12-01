import { Head } from '@inertiajs/react';
import { Images } from 'lucide-react';
import { useState } from 'react';
import { chipClass } from '@/components/portal/chip';
import PageHero from '@/components/portal/page-hero';
import SectionHeading from '@/components/portal/section-heading';
import { buttonClass, container, demoNotice } from '@/lib/portal';
import { cn } from '@/lib/utils';
import type { Album } from '@/types/portal';

type Props = {
    featured: Album;
    albums: Album[];
};

const CATEGORIES = [
    'Semua',
    'Alam',
    'Budaya',
    'Olahraga',
    'Kota',
    'Kuliner',
    'Kegiatan',
];
const INITIAL = 9;

const openAlbum = () => demoNotice('Isi album foto belum tersedia.');

function PhotoCount({ children }: { children: string }) {
    return (
        <span className="inline-flex items-center gap-1.5 self-start rounded-sm bg-flame px-2.5 py-1.5 text-xs">
            <Images className="size-3.5" />
            {children}
        </span>
    );
}

function AlbumCard({
    album,
    featured = false,
}: {
    album: Album;
    featured?: boolean;
}) {
    return (
        <button
            type="button"
            onClick={openAlbum}
            className={cn(
                'group relative flex w-full cursor-pointer flex-col justify-end overflow-hidden rounded-md text-left text-white',
                featured ? 'min-h-[360px] sm:min-h-[500px]' : 'h-[280px]',
            )}
        >
            <img
                src={album.image}
                alt=""
                loading="lazy"
                className="absolute inset-0 size-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
            <span
                className={cn(
                    'relative flex flex-col',
                    featured ? 'gap-3.5 p-6 sm:p-10' : 'gap-2 p-5',
                )}
            >
                <PhotoCount>
                    {featured
                        ? `${album.photos} foto · Album pilihan`
                        : `${album.photos} foto`}
                </PhotoCount>
                <span
                    className={cn(
                        'font-heading font-bold',
                        featured
                            ? 'max-w-[780px] text-2xl sm:text-[40px] sm:leading-[50px]'
                            : 'text-base',
                    )}
                >
                    {album.title}
                </span>
                <span className={featured ? 'text-sm' : 'text-xs'}>
                    {featured ? album.description : album.date}
                </span>
            </span>
        </button>
    );
}

export default function PhotoGallery({ featured, albums }: Props) {
    const [category, setCategory] = useState('Semua');
    const [limit, setLimit] = useState(INITIAL);

    const matches =
        category === 'Semua'
            ? albums
            : [featured, ...albums].filter(
                  (album) => album.category === category,
              );

    return (
        <>
            <Head title="Galeri Foto" />
            <PageHero
                title="Galeri Foto"
                description="Dokumentasi foto kegiatan, peristiwa, dan cerita visual dari berbagai daerah."
            />

            <div className={cn(container, 'pt-8 pb-12')}>
                <div className="flex flex-wrap gap-2.5">
                    {CATEGORIES.map((name) => (
                        <button
                            key={name}
                            type="button"
                            aria-pressed={name === category}
                            className={chipClass(name === category)}
                            onClick={() => {
                                setCategory(name);
                                setLimit(INITIAL);
                            }}
                        >
                            {name}
                        </button>
                    ))}
                </div>

                {category === 'Semua' && (
                    <div className="mt-6">
                        <AlbumCard album={featured} featured />
                    </div>
                )}

                <SectionHeading className="mt-6">Album Terbaru</SectionHeading>
                <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {matches.slice(0, limit).map((album) => (
                        <AlbumCard key={album.slug} album={album} />
                    ))}
                </div>
                {limit < matches.length && (
                    <div className="mt-10 text-center">
                        <button
                            type="button"
                            className={buttonClass}
                            onClick={() => setLimit(matches.length)}
                        >
                            Muat Lebih Banyak
                        </button>
                    </div>
                )}
            </div>
        </>
    );
}
