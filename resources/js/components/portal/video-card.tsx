import { Link } from '@inertiajs/react';
import { Play } from 'lucide-react';
import { Meta } from '@/components/portal/article-cards';
import { cn } from '@/lib/utils';
import { video as videoRoute } from '@/routes/gallery';
import type { Video } from '@/types/portal';

export function PlayButton({ large = false }: { large?: boolean }) {
    return (
        <span
            className={cn(
                'absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-flame text-white transition-transform group-hover:scale-110',
                large ? 'size-[84px]' : 'size-14',
            )}
        >
            <Play className={cn('fill-current', large ? 'size-7' : 'size-4')} />
        </span>
    );
}

export default function VideoCard({
    video,
    inverted = false,
}: {
    video: Video;
    inverted?: boolean;
}) {
    return (
        <Link
            href={videoRoute(video.slug)}
            className="group flex w-full flex-col text-left"
        >
            <span className="relative block aspect-[16/10] overflow-hidden rounded">
                <img
                    src={video.image}
                    alt=""
                    loading="lazy"
                    className="size-full object-cover object-top"
                />
                <PlayButton />
                {video.duration && (
                    <span className="absolute right-3 bottom-3 rounded-sm bg-black/75 px-2 py-1 text-xs text-white">
                        {video.duration}
                    </span>
                )}
            </span>
            <span className="mt-3 block text-[11px] font-medium text-flame uppercase">
                {video.category}
            </span>
            <span
                className={cn(
                    'mt-1 block font-heading text-sm leading-5 font-bold group-hover:text-flame',
                    inverted ? 'text-white' : 'text-ink',
                )}
            >
                {video.title}
            </span>
            <span
                className={cn(
                    'mt-1.5 block',
                    inverted ? 'text-gray-300' : 'text-gray-500',
                )}
            >
                <Meta icon="date">{video.date}</Meta>
            </span>
        </Link>
    );
}
