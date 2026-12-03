import { Head, Link } from '@inertiajs/react';
import { Badge, Meta } from '@/components/portal/article-cards';
import LoadMore from '@/components/portal/load-more';
import PageHero from '@/components/portal/page-hero';
import SectionHeading from '@/components/portal/section-heading';
import VideoCard, { PlayButton } from '@/components/portal/video-card';
import { container } from '@/lib/portal';
import { cn } from '@/lib/utils';
import { video as videoRoute } from '@/routes/gallery';
import type { Video } from '@/types/portal';

type Props = {
    featured: Video | null;
    playlist: Video[];
    videos: Video[];
    nextShown: number | null;
};

function Featured({
    featured,
    playlist,
}: {
    featured: Video;
    playlist: Video[];
}) {
    return (
        <div className="bg-brand py-10">
            <div
                className={cn(
                    container,
                    'grid gap-8 lg:grid-cols-[minmax(0,1fr)_368px]',
                )}
            >
                <div className="text-white">
                    <Link
                        href={videoRoute(featured.slug)}
                        aria-label={`Putar ${featured.title}`}
                        className="group relative block aspect-video w-full overflow-hidden rounded-md"
                    >
                        <img
                            src={featured.image}
                            alt=""
                            className="size-full object-cover"
                        />
                        <PlayButton large />
                    </Link>
                    <div className="mt-3.5 flex flex-wrap items-center gap-4">
                        <Badge>{featured.category}</Badge>
                        <Meta icon="date">{featured.date}</Meta>
                        {featured.duration && (
                            <Meta icon="time">{featured.duration}</Meta>
                        )}
                    </div>
                    <h2 className="mt-4 font-heading text-2xl font-bold sm:text-[30px] sm:leading-10">
                        {featured.title}
                    </h2>
                    <p className="mt-3 text-sm leading-6 text-gray-200">
                        {featured.description}
                    </p>
                </div>

                {playlist.length > 0 && (
                    <section>
                        <SectionHeading inverted>Daftar Putar</SectionHeading>
                        <ul className="mt-5 space-y-5">
                            {playlist.map((video) => (
                                <li key={video.slug}>
                                    <Link
                                        href={videoRoute(video.slug)}
                                        className="group flex w-full items-center gap-3.5 text-white"
                                    >
                                        <img
                                            src={video.image}
                                            alt=""
                                            loading="lazy"
                                            className="h-20 w-[108px] shrink-0 rounded object-cover object-top"
                                        />
                                        <span>
                                            <span className="flex items-center gap-2.5">
                                                <span className="text-[11px] font-medium text-flame uppercase">
                                                    {video.category}
                                                </span>
                                                {video.duration && (
                                                    <Meta icon="time">
                                                        {video.duration}
                                                    </Meta>
                                                )}
                                            </span>
                                            <span className="mt-1.5 block font-heading text-[13px] leading-[18px] font-bold group-hover:text-flame">
                                                {video.title}
                                            </span>
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
            </div>
        </div>
    );
}

export default function VideoGallery({
    featured,
    playlist,
    videos,
    nextShown,
}: Props) {
    return (
        <>
            <Head title="Galeri Video" />
            <PageHero
                title="Galeri Video"
                description="Berita dalam format video: liputan lapangan, wawancara, dan ulasan singkat."
            />

            {featured ? (
                <Featured featured={featured} playlist={playlist} />
            ) : (
                <p className="py-16 text-center text-sm text-gray-500">
                    Belum ada video.
                </p>
            )}

            {videos.length > 0 && (
                <div className={cn(container, 'py-10')}>
                    <SectionHeading>Video Terbaru</SectionHeading>
                    <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {videos.map((video) => (
                            <VideoCard key={video.slug} video={video} />
                        ))}
                    </div>
                    <LoadMore next={nextShown} only={['videos']} />
                </div>
            )}
        </>
    );
}
