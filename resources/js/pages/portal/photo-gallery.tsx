import { Head, Link } from '@inertiajs/react';
import AlbumCard from '@/components/portal/album-card';
import { chipClass } from '@/components/portal/chip';
import LoadMore from '@/components/portal/load-more';
import PageHero from '@/components/portal/page-hero';
import SectionHeading from '@/components/portal/section-heading';
import { container } from '@/lib/portal';
import { cn } from '@/lib/utils';
import { photos } from '@/routes/gallery';
import type { Album, Tag } from '@/types/portal';

type Props = {
    category: string;
    categories: Tag[];
    featured: Album | null;
    albums: Album[];
    nextShown: number | null;
};

export default function PhotoGallery({
    category,
    categories,
    featured,
    albums,
    nextShown,
}: Props) {
    const filters = [{ name: 'Semua', slug: '' }, ...categories];

    return (
        <>
            <Head title="Galeri Foto" />
            <PageHero
                title="Galeri Foto"
                description="Dokumentasi foto kegiatan, peristiwa, dan cerita visual dari berbagai daerah."
            />

            <div className={cn(container, 'pt-8 pb-12')}>
                {categories.length > 0 && (
                    <ul className="flex flex-wrap gap-2.5">
                        {filters.map((filter) => (
                            <li key={filter.slug}>
                                <Link
                                    href={photos(
                                        filter.slug
                                            ? {
                                                  query: {
                                                      kategori: filter.slug,
                                                  },
                                              }
                                            : undefined,
                                    )}
                                    preserveScroll
                                    aria-current={
                                        filter.slug === category
                                            ? 'page'
                                            : undefined
                                    }
                                    className={chipClass(
                                        filter.slug === category,
                                    )}
                                >
                                    {filter.name}
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}

                {featured && (
                    <div className="mt-6">
                        <AlbumCard album={featured} featured />
                    </div>
                )}

                {albums.length > 0 ? (
                    <>
                        <SectionHeading className="mt-6">
                            Album Terbaru
                        </SectionHeading>
                        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {albums.map((album) => (
                                <AlbumCard key={album.slug} album={album} />
                            ))}
                        </div>
                        <LoadMore next={nextShown} only={['albums']} />
                    </>
                ) : (
                    !featured && (
                        <p className="py-16 text-center text-sm text-gray-500">
                            Belum ada album foto.
                        </p>
                    )
                )}
            </div>
        </>
    );
}
