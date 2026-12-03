import { Head } from '@inertiajs/react';
import { VideoOff } from 'lucide-react';
import { Badge, Meta } from '@/components/portal/article-cards';
import { Breadcrumb } from '@/components/portal/page-hero';
import SectionHeading from '@/components/portal/section-heading';
import { TagList } from '@/components/portal/sidebar';
import { ShareButtons } from '@/components/portal/social-links';
import VideoCard from '@/components/portal/video-card';
import { container } from '@/lib/portal';
import { share } from '@/lib/share';
import { cn } from '@/lib/utils';
import { videos } from '@/routes/gallery';
import type { Tag, Video } from '@/types/portal';

type Props = {
    video: Video & {
        region: string | null;
        tags: Tag[];
        youtubeId: string | null;
    };
    related: Video[];
};

export default function VideoShow({ video, related }: Props) {
    return (
        <>
            <Head title={video.title}>
                <meta name="description" content={video.description} />
            </Head>

            <div className="mt-2 bg-brand py-8">
                <div className="mx-auto w-full max-w-[992px] px-4">
                    {video.youtubeId ? (
                        <iframe
                            // key memuat ulang pemutar saat pindah video.
                            key={video.youtubeId}
                            src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}`}
                            title={video.title}
                            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share"
                            referrerPolicy="strict-origin-when-cross-origin"
                            allowFullScreen
                            className="aspect-video w-full rounded-md bg-black"
                        />
                    ) : (
                        <div className="relative aspect-video w-full overflow-hidden rounded-md">
                            <img
                                src={video.image}
                                alt=""
                                className="size-full object-cover"
                            />
                            <p className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/65 px-6 text-center text-sm text-white">
                                <VideoOff className="size-8" />
                                Video belum tersedia.
                            </p>
                        </div>
                    )}
                </div>
            </div>

            <article className="mx-auto w-full max-w-[992px] px-4 py-8">
                <Breadcrumb
                    items={[
                        { label: 'Video', href: videos.url() },
                        { label: video.category },
                    ]}
                />
                <h1 className="mt-4 font-heading text-2xl font-bold break-words sm:text-[32px] sm:leading-10">
                    {video.title}
                </h1>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-4 text-gray-500">
                        <Badge>{video.category}</Badge>
                        <Meta icon="date">{video.date}</Meta>
                        {video.duration && (
                            <Meta icon="time">{video.duration}</Meta>
                        )}
                        {video.region && (
                            <span className="text-xs">{video.region}</span>
                        )}
                    </div>
                    <ShareButtons
                        onSelect={(network) => share(network, video.title)}
                    />
                </div>
                {video.description && (
                    <p className="mt-5 text-base leading-7 break-words whitespace-pre-line text-gray-700">
                        {video.description}
                    </p>
                )}
                {video.tags.length > 0 && (
                    <div className="mt-6 flex flex-wrap items-center gap-3">
                        <span className="text-sm">Tag:</span>
                        <TagList tags={video.tags} />
                    </div>
                )}
            </article>

            {related.length > 0 && (
                <div className={cn(container, 'pb-12')}>
                    <SectionHeading>Video Lainnya</SectionHeading>
                    <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {related.map((item) => (
                            <VideoCard key={item.slug} video={item} />
                        ))}
                    </div>
                </div>
            )}
        </>
    );
}
