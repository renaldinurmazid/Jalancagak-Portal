import { Head, Link } from '@inertiajs/react';
import { chipClass } from '@/components/portal/chip';
import LoadMore from '@/components/portal/load-more';
import PageHero from '@/components/portal/page-hero';
import { NewsSidebar } from '@/components/portal/sidebar';
import { container } from '@/lib/portal';
import { cn } from '@/lib/utils';
import { latest, show } from '@/routes/news';
import type { ArticleCard, SidebarProps, Tag } from '@/types/portal';

type TimelineArticle = ArticleCard & { dayLabel: string };

type Props = SidebarProps & {
    category: string;
    categories: Tag[];
    articles: TimelineArticle[];
    nextShown: number | null;
};

function Timeline({ articles }: { articles: TimelineArticle[] }) {
    const days = [...new Set(articles.map((article) => article.dayLabel))];

    if (articles.length === 0) {
        return (
            <p className="py-16 text-center text-sm text-gray-500">
                Belum ada berita di kategori ini.
            </p>
        );
    }

    return (
        <>
            {days.map((day) => (
                <section key={day} className="mb-6">
                    <div className="flex items-center gap-4">
                        <h2 className="rounded bg-brand px-4 py-2 font-heading text-sm font-bold text-white">
                            {day}
                        </h2>
                        <span className="h-px flex-1 bg-gray-200" />
                    </div>
                    <ol className="mt-6 space-y-6">
                        {articles
                            .filter((article) => article.dayLabel === day)
                            .map((article) => (
                                <li
                                    key={article.slug}
                                    className="flex items-center gap-3 sm:gap-6"
                                >
                                    <time className="w-14 shrink-0">
                                        <span className="block font-heading text-lg font-bold text-flame sm:text-xl">
                                            {article.time}
                                        </span>
                                        <span className="block text-xs text-gray-500">
                                            WIB
                                        </span>
                                    </time>
                                    <span className="size-[18px] shrink-0 rounded-full border-[3px] border-flame" />
                                    <Link
                                        href={show(article.slug)}
                                        className="group flex min-w-0 flex-1 flex-col gap-4 rounded border border-gray-200 p-4 hover:border-flame sm:flex-row sm:items-center"
                                    >
                                        <img
                                            src={article.image}
                                            alt=""
                                            loading="lazy"
                                            className="aspect-[3/2] rounded object-cover object-top sm:w-[168px]"
                                        />
                                        <span className="min-w-0">
                                            <span className="block text-[11px] font-medium text-flame uppercase">
                                                {article.category}
                                            </span>
                                            <span className="mt-1 block font-heading text-base leading-6 font-bold group-hover:text-flame">
                                                {article.title}
                                            </span>
                                            <span className="mt-1.5 block text-[13px] leading-5 text-gray-600">
                                                {article.excerpt}
                                            </span>
                                        </span>
                                    </Link>
                                </li>
                            ))}
                    </ol>
                </section>
            ))}
        </>
    );
}

export default function Latest({
    category,
    categories,
    articles,
    nextShown,
    ...sidebar
}: Props) {
    const filters = [{ name: 'Semua', slug: '' }, ...categories];

    return (
        <>
            <Head title="Berita Terbaru" />
            <PageHero
                title="Berita Terbaru"
                description="Artikel diurutkan berdasarkan waktu publikasi, dari yang paling baru."
            />

            <div className={cn(container, 'py-6')}>
                <ul className="flex flex-wrap gap-2.5">
                    {filters.map((filter) => (
                        <li key={filter.slug}>
                            <Link
                                href={latest(
                                    filter.slug
                                        ? { query: { kategori: filter.slug } }
                                        : undefined,
                                )}
                                preserveScroll
                                className={chipClass(filter.slug === category)}
                            >
                                {filter.name}
                            </Link>
                        </li>
                    ))}
                </ul>

                <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_368px]">
                    <div className="min-w-0">
                        <Timeline articles={articles} />
                        <LoadMore next={nextShown} only={['articles']} />
                    </div>
                    <NewsSidebar {...sidebar} source="daftar" />
                </div>
            </div>
        </>
    );
}
