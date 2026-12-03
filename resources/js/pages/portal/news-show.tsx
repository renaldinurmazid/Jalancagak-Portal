import { Head } from '@inertiajs/react';
import AdImage from '@/components/portal/ad';
import { Badge, GridCard, Meta } from '@/components/portal/article-cards';
import Comments, { Avatar } from '@/components/portal/comments';
import { Breadcrumb } from '@/components/portal/page-hero';
import SectionHeading from '@/components/portal/section-heading';
import { NewsSidebar, TagList } from '@/components/portal/sidebar';
import { ShareButtons } from '@/components/portal/social-links';
import { container } from '@/lib/portal';
import { share } from '@/lib/share';
import { cn } from '@/lib/utils';
import { category } from '@/routes/news';
import type {
    Ad,
    ArticleCard,
    ArticleDetail,
    SidebarProps,
} from '@/types/portal';

type Props = SidebarProps & {
    article: ArticleDetail;
    related: ArticleCard[];
    inArticleAd: Ad | null;
    /** Pratinjau dari admin, bukan halaman publik. */
    preview?: boolean;
};

export default function NewsShow({
    article,
    related,
    inArticleAd,
    preview = false,
    ...sidebar
}: Props) {
    const { section, categoryLink } = article;
    const crumbs = [
        ...(section
            ? [{ label: section.name, href: category.url(section.slug) }]
            : []),
        ...(categoryLink && categoryLink.slug !== section?.slug
            ? [{ label: categoryLink.name }]
            : []),
    ];

    return (
        <>
            <Head title={article.metaTitle}>
                <meta name="description" content={article.metaDescription} />
            </Head>
            {preview && (
                <div className={cn(container, 'pt-5')}>
                    <p className="flex flex-wrap items-center gap-3 rounded border border-flame bg-cream px-4 py-3 text-sm">
                        Pratinjau: berita ini ditampilkan dari database dan
                        belum tentu terbit.
                        <button
                            type="button"
                            className="cursor-pointer font-medium text-flame underline"
                            onClick={() => window.history.back()}
                        >
                            Kembali ke admin
                        </button>
                    </p>
                </div>
            )}
            <div
                className={cn(
                    container,
                    'grid gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_368px]',
                )}
            >
                <div className="min-w-0">
                    <article>
                        <Breadcrumb items={crumbs} />
                        <div className="mt-4 flex flex-wrap items-center gap-2">
                            <Badge>{article.category}</Badge>
                            {article.sponsored && (
                                <span className="rounded-sm border border-gray-300 px-2.5 py-1 text-[11px] leading-none font-medium text-gray-600 uppercase">
                                    Advertorial
                                </span>
                            )}
                        </div>
                        <h1 className="mt-3 font-heading text-3xl font-bold break-words sm:text-[40px] sm:leading-[50px]">
                            {article.title}
                        </h1>
                        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <Avatar
                                    initials={article.author.initials}
                                    tone={0}
                                />
                                <div>
                                    <p className="font-heading text-sm font-bold">
                                        {article.author.name}
                                    </p>
                                    <div className="flex flex-wrap gap-x-3.5 text-gray-500">
                                        <Meta icon="date">
                                            {article.fullDate}
                                        </Meta>
                                        <Meta icon="time">
                                            {article.readingMinutes} menit baca
                                        </Meta>
                                        <Meta icon="comments">
                                            {article.commentTotal} komentar
                                        </Meta>
                                    </div>
                                </div>
                            </div>
                            <ShareButtons
                                onSelect={(network) =>
                                    share(network, article.title)
                                }
                            />
                        </div>
                        <figure className="mt-5">
                            <img
                                src={article.image}
                                alt=""
                                className="aspect-[7/4] w-full rounded object-cover object-top"
                            />
                            {article.caption && (
                                <figcaption className="mt-2 text-xs text-gray-500">
                                    {article.caption}
                                </figcaption>
                            )}
                        </figure>
                        <div
                            className="article-html mt-5 text-base leading-7 break-words text-gray-700"
                            dangerouslySetInnerHTML={{ __html: article.body }}
                        />

                        {article.corrections.length > 0 && (
                            <section className="mt-6 border-l-4 border-flame bg-cream px-6 py-4">
                                <h2 className="font-heading text-sm font-bold">
                                    Ralat dan Koreksi
                                </h2>
                                <ul className="mt-2 space-y-3 text-sm leading-6">
                                    {article.corrections.map((correction) => (
                                        <li key={correction.id}>
                                            <span className="block text-xs text-gray-500">
                                                {correction.type} ·{' '}
                                                {correction.date}
                                            </span>
                                            {correction.note}
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        )}

                        {inArticleAd && (
                            <AdImage
                                ad={inArticleAd}
                                className="mt-6 aspect-[728/250] w-full"
                            />
                        )}

                        {article.tags.length > 0 && (
                            <div className="mt-8 flex flex-wrap items-center gap-3">
                                <span className="text-sm">Tag:</span>
                                <TagList
                                    tags={article.tags}
                                    active={article.tags[0]?.slug}
                                />
                            </div>
                        )}
                        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded bg-surface px-6 py-4">
                            <p className="font-heading text-sm font-bold">
                                Bagikan artikel ini
                            </p>
                            <ShareButtons
                                size="lg"
                                onSelect={(network) =>
                                    share(network, article.title)
                                }
                            />
                        </div>
                    </article>

                    {related.length > 0 && (
                        <section className="mt-6">
                            <SectionHeading>Berita Terkait</SectionHeading>
                            <div className="mt-6 grid gap-6 sm:grid-cols-3">
                                {related.map((item) => (
                                    <GridCard key={item.slug} article={item} />
                                ))}
                            </div>
                        </section>
                    )}

                    {!preview && (
                        // key mengosongkan formulir saat pindah artikel.
                        <Comments
                            key={article.slug}
                            slug={article.slug}
                            comments={article.commentList}
                            total={article.commentTotal}
                            open={article.allowComments}
                        />
                    )}
                </div>

                <NewsSidebar
                    {...sidebar}
                    activeTag={article.tags[0]?.slug}
                    source="detail"
                />
            </div>
        </>
    );
}
