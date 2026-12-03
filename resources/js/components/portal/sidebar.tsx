import { Link } from '@inertiajs/react';
import AdImage from '@/components/portal/ad';
import { Meta } from '@/components/portal/article-cards';
import { NewsletterCard } from '@/components/portal/newsletter';
import type { NewsletterSource } from '@/components/portal/newsletter';
import SectionHeading from '@/components/portal/section-heading';
import { cn } from '@/lib/utils';
import { show, tag as tagRoute } from '@/routes/news';
import { contact } from '@/routes/pages';
import type { Ad, ArticleCard, SidebarProps, Tag } from '@/types/portal';

export function Trending({ articles }: { articles: ArticleCard[] }) {
    return (
        <section>
            <SectionHeading>Terpopuler</SectionHeading>
            <ol>
                {articles.map((article, index) => (
                    <li key={article.slug} className="border-b border-gray-200">
                        <Link
                            href={show(article.slug)}
                            className="group flex gap-3 py-4"
                        >
                            <span className="font-heading text-[28px] leading-8 font-bold text-flame">
                                {String(index + 1).padStart(2, '0')}
                            </span>
                            <span className="text-gray-500">
                                <span className="block font-heading text-[13px] leading-[18px] font-bold text-ink group-hover:text-flame">
                                    {article.title}
                                </span>
                                <span className="mt-1 block">
                                    <Meta icon="date">{article.date}</Meta>
                                </span>
                            </span>
                        </Link>
                    </li>
                ))}
            </ol>
        </section>
    );
}

export function TagList({ tags, active }: { tags: Tag[]; active?: string }) {
    return (
        <ul className="flex flex-wrap gap-2">
            {tags.map((tag) => (
                <li key={tag.slug}>
                    <Link
                        href={tagRoute(tag.slug)}
                        className={cn(
                            'block rounded-full border px-4 py-2 text-xs transition-colors',
                            tag.slug === active
                                ? 'border-flame bg-flame text-white'
                                : 'border-gray-200 hover:border-flame hover:text-flame',
                        )}
                    >
                        #{tag.name}
                    </Link>
                </li>
            ))}
        </ul>
    );
}

/** Slot 368 × 300; ajakan beriklan bila belum ada materi. */
export function AdBox({ ad }: { ad: Ad | null }) {
    if (ad) {
        return <AdImage ad={ad} className="aspect-[368/300] w-full" />;
    }

    return (
        <aside className="flex h-[300px] flex-col items-center justify-center rounded border border-gray-200 bg-surface text-center">
            <span className="text-[11px] text-gray-500">IKLAN</span>
            <p className="mt-2 font-heading text-xl font-bold">
                Ruang Iklan 368 × 300
            </p>
            <p className="mt-2 text-[13px] text-gray-600">
                Pasang promosi Anda di sini
            </p>
            <Link
                href={contact()}
                className="mt-3 rounded-full bg-brand px-5 py-2.5 text-[13px] text-white hover:bg-brand-light"
            >
                Hubungi Kami
            </Link>
        </aside>
    );
}

/** Kolom samping halaman berita. */
export function NewsSidebar({
    trending,
    popularTags,
    sidebarAds,
    activeTag,
    source,
}: SidebarProps & { activeTag?: string; source: NewsletterSource }) {
    return (
        <aside className="space-y-8">
            {trending.length > 0 && <Trending articles={trending} />}
            {popularTags.length > 0 && (
                <PopularTags tags={popularTags} active={activeTag} />
            )}
            <AdBox ad={sidebarAds.top} />
            <NewsletterCard source={source} />
            {sidebarAds.bottom && <AdBox ad={sidebarAds.bottom} />}
        </aside>
    );
}

export function PopularTags({
    tags,
    active,
}: {
    tags: Tag[];
    active?: string;
}) {
    return (
        <section>
            <SectionHeading className="mb-4">Tag Populer</SectionHeading>
            <TagList tags={tags} active={active} />
        </section>
    );
}
