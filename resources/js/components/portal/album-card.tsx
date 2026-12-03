import { Link } from '@inertiajs/react';
import { Images } from 'lucide-react';
import { cn } from '@/lib/utils';
import { album as albumRoute } from '@/routes/gallery';
import type { Album } from '@/types/portal';

export default function AlbumCard({
    album,
    featured = false,
}: {
    album: Album;
    featured?: boolean;
}) {
    return (
        <Link
            href={albumRoute(album.slug)}
            className={cn(
                'group relative flex w-full flex-col justify-end overflow-hidden rounded-md text-left text-white',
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
                <span className="inline-flex items-center gap-1.5 self-start rounded-sm bg-flame px-2.5 py-1.5 text-xs">
                    <Images className="size-3.5" />
                    {featured
                        ? `${album.photos} foto · Album pilihan`
                        : `${album.photos} foto`}
                </span>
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
                    {featured && album.description
                        ? album.description
                        : album.date}
                </span>
            </span>
        </Link>
    );
}
