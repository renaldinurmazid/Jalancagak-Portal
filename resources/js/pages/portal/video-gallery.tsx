import { Head } from '@inertiajs/react';
import { useState } from 'react';
import { Badge, Meta } from '@/components/portal/article-cards';
import PageHero from '@/components/portal/page-hero';
import SectionHeading from '@/components/portal/section-heading';
import VideoCard, {
    PlayButton,
    playVideo,
} from '@/components/portal/video-card';
import { buttonClass, container } from '@/lib/portal';
import { cn } from '@/lib/utils';
import type { Video } from '@/types/portal';

type Props = {
    featured: Video;
    playlist: Video[];
    videos: Video[];
};

const INITIAL = 8;

export default function VideoGallery({ featured, playlist, videos }: Props) {
    const [limit, setLimit] = useState(INITIAL);

    return (
        <>
            <Head title="Galeri Video" />
            <PageHero
                title="Galeri Video"
                description="Berita dalam format video: liputan lapangan, wawancara, dan ulasan singkat."
            />

            <div className="bg-brand py-10">
                <div
                    className={cn(
                        container,
                        'grid gap-8 lg:grid-cols-[minmax(0,1fr)_368px]',
                    )}
                >
                    <div className="text-white">
                        <button
                            type="button"
                            onClick={playVideo}
                            aria-label={`Putar ${featured.title}`}
                            className="group relative block aspect-video w-full cursor-pointer overflow-hidden rounded-md"
                        >
                            <img
                                src={featured.image}
                                alt=""
                                className="size-full object-cover"
                            />
                            <PlayButton large />
                        </button>
                        <div className="mt-3.5 flex flex-wrap items-center gap-4">
                            <Badge>{featured.category}</Badge>
                            <Meta icon="date">{featured.date}</Meta>
                            <Meta icon="time">{featured.duration}</Meta>
                        </div>
                        <h2 className="mt-4 font-heading text-2xl font-bold sm:text-[30px] sm:leading-10">
                            {featured.title}
                        </h2>
                        <p className="mt-3 text-sm leading-6 text-gray-200">
                            {featured.description}
                        </p>
                    </div>

                    <section>
                        <SectionHeading inverted>Daftar Putar</SectionHeading>
                        <ul className="mt-5 space-y-5">
                            {playlist.map((video) => (
                                <li key={video.slug}>
                                    <button
                                        type="button"
                                        onClick={playVideo}
                                        className="group flex w-full cursor-pointer items-center gap-3.5 text-left text-white"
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
                                                <Meta icon="time">
                                                    {video.duration}
                                                </Meta>
                                            </span>
                                            <span className="mt-1.5 block font-heading text-[13px] leading-[18px] font-bold group-hover:text-flame">
                                                {video.title}
                                            </span>
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
            </div>

            <div className={cn(container, 'py-10')}>
                <SectionHeading>Video Terbaru</SectionHeading>
                <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {videos.slice(0, limit).map((video) => (
                        <VideoCard key={video.slug} video={video} />
                    ))}
                </div>
                {limit < videos.length && (
                    <div className="mt-10 text-center">
                        <button
                            type="button"
                            className={buttonClass}
                            onClick={() => setLimit(videos.length)}
                        >
                            Muat Lebih Banyak
                        </button>
                    </div>
                )}
            </div>
        </>
    );
}
