import { Head, Link } from '@inertiajs/react';
import {
    Badge,
    CompactCard,
    GridCard,
    ListCard,
    Meta,
    OverlayCard,
    ReadMore,
} from '@/components/portal/article-cards';
import Carousel from '@/components/portal/carousel';
import { NewsletterCard } from '@/components/portal/newsletter';
import SectionHeading from '@/components/portal/section-heading';
import { Trending } from '@/components/portal/sidebar';
import VideoCard from '@/components/portal/video-card';
import { buttonClass, container } from '@/lib/portal';
import { cn } from '@/lib/utils';
import { latest as latestRoute, show } from '@/routes/news';
import { contact } from '@/routes/pages';
import type { ArticleCard, Video } from '@/types/portal';

type Props = {
    headline: ArticleCard;
    highlights: ArticleCard[];
    popular: ArticleCard[];
    regional: ArticleCard[];
    recommendations: ArticleCard[];
    economy: ArticleCard[];
    videos: Video[];
    latest: ArticleCard[];
    trending: ArticleCard[];
};

function Headline({ article }: { article: ArticleCard }) {
    return (
        <Link href={show(article.slug)} className="group block">
            <img
                src={article.image}
                alt=""
                className="aspect-[3/2] w-full rounded object-cover"
            />
            <div className="mt-3 flex flex-wrap items-center gap-4 text-gray-500">
                <Badge>{article.category}</Badge>
                <Meta icon="date">{article.date}</Meta>
                <Meta icon="comments">{article.comments} komentar</Meta>
            </div>
            <h1 className="mt-3 font-heading text-2xl leading-[30px] font-bold group-hover:text-flame">
                {article.title}
            </h1>
            <p className="mt-3 mb-3 text-sm leading-6 text-gray-600">
                {article.excerpt}
            </p>
            <ReadMore />
        </Link>
    );
}

export default function Home({
    headline,
    highlights,
    popular,
    regional,
    recommendations,
    economy,
    videos,
    latest,
    trending,
}: Props) {
    const [regionalHeadline, ...regionalList] = regional;

    return (
        <>
            <Head title="Berita Jawa Barat, Lebih Dekat" />

            <div
                className={cn(
                    container,
                    'mt-8 grid gap-6 lg:grid-cols-[584fr_592fr]',
                )}
            >
                <Headline article={headline} />
                <div className="grid content-start gap-6 sm:grid-cols-2">
                    {highlights.map((article) => (
                        <GridCard key={article.slug} article={article} />
                    ))}
                </div>
            </div>

            <div className={cn(container, 'mt-12 mb-7')}>
                <Carousel
                    title="Populer"
                    itemClassName="w-[70%] sm:w-[calc((100%-48px)/3)] lg:w-[calc((100%-96px)/5)]"
                >
                    {popular.map((article) => (
                        <OverlayCard
                            key={article.slug}
                            article={article}
                            className="h-[260px]"
                        />
                    ))}
                </Carousel>
            </div>

            <div className="bg-surface py-11">
                <div
                    className={cn(
                        container,
                        'grid gap-8 lg:grid-cols-[minmax(0,1fr)_368px]',
                    )}
                >
                    <section>
                        <SectionHeading>Berita Jawa Barat</SectionHeading>
                        <div className="mt-6 grid gap-6 md:grid-cols-2">
                            <OverlayCard
                                article={regionalHeadline}
                                large
                                className="min-h-[420px]"
                            />
                            <div className="flex flex-col justify-between gap-5">
                                {regionalList.map((article) => (
                                    <CompactCard
                                        key={article.slug}
                                        article={article}
                                    />
                                ))}
                            </div>
                        </div>
                    </section>
                    <section>
                        <SectionHeading>Rekomendasi</SectionHeading>
                        <div className="mt-6 flex flex-col gap-6">
                            {recommendations.map((article) => (
                                <CompactCard
                                    key={article.slug}
                                    article={article}
                                />
                            ))}
                        </div>
                    </section>
                </div>
            </div>

            <div className={cn(container, 'py-11')}>
                <Carousel
                    title="Ekonomi"
                    itemClassName="w-[75%] sm:w-[calc((100%-24px)/2)] lg:w-[calc((100%-72px)/4)]"
                >
                    {economy.map((article) => (
                        <GridCard key={article.slug} article={article} />
                    ))}
                </Carousel>
            </div>

            <div className="bg-brand py-11">
                <div className={container}>
                    <SectionHeading inverted>Video Pilihan</SectionHeading>
                    <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {videos.map((video) => (
                            <VideoCard
                                key={video.slug}
                                video={video}
                                inverted
                            />
                        ))}
                    </div>
                </div>
            </div>

            <div
                className={cn(
                    container,
                    'grid gap-8 py-11 lg:grid-cols-[minmax(0,1fr)_368px]',
                )}
            >
                <section>
                    <SectionHeading>Berita Terbaru</SectionHeading>
                    {latest.map((article) => (
                        <ListCard key={article.slug} article={article} />
                    ))}
                    <div className="mt-6 text-center">
                        <Link href={latestRoute()} className={buttonClass}>
                            Lihat Semua Berita Terbaru
                        </Link>
                    </div>
                </section>
                <div className="space-y-7">
                    <Trending articles={trending} />
                    <NewsletterCard />
                </div>
            </div>

            <div className={cn(container, 'pb-11')}>
                <aside className="flex min-h-[120px] flex-wrap items-center justify-between gap-4 rounded-md bg-gradient-to-r from-brand via-brand-light to-flame px-6 py-5 text-white sm:px-10">
                    <div>
                        <span className="text-[11px] text-gray-300">IKLAN</span>
                        <p className="font-heading text-[22px] font-bold">
                            Ruang Iklan Premium 1200 × 120
                        </p>
                    </div>
                    <Link
                        href={contact()}
                        className="rounded-full bg-white px-6 py-3 text-[11px] font-semibold text-ink uppercase"
                    >
                        Pasang Iklan
                    </Link>
                </aside>
            </div>
        </>
    );
}
