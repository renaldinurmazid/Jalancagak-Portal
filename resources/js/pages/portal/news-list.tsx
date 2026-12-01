import { Head, Link, router } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ListCard } from '@/components/portal/article-cards';
import { NewsletterCard } from '@/components/portal/newsletter';
import PageHero from '@/components/portal/page-hero';
import { AdBox, PopularTags, Trending } from '@/components/portal/sidebar';
import { container } from '@/lib/portal';
import { cn } from '@/lib/utils';
import type { ArticleCard, Tag } from '@/types/portal';

type Sort = 'terbaru' | 'terpopuler';

type Pagination = {
    page: number;
    lastPage: number;
    from: number;
    to: number;
    total: number;
};

type Props = {
    breadcrumb: string;
    heading: string;
    description: string;
    baseUrl: string;
    keyword?: string;
    activeTag?: string;
    sort: Sort;
    articles: ArticleCard[];
    pagination: Pagination;
    trending: ArticleCard[];
    popularTags: Tag[];
};

/** Nomor halaman dengan elipsis, mis. 1 2 3 … 12. */
function pageNumbers(page: number, lastPage: number): (number | null)[] {
    const visible = Array.from({ length: lastPage }, (_, i) => i + 1).filter(
        (n) => n === 1 || n === lastPage || Math.abs(n - page) <= 1,
    );

    return visible.flatMap((n, i) =>
        i > 0 && n - visible[i - 1] > 1 ? [null, n] : [n],
    );
}

export default function NewsList({
    breadcrumb,
    heading,
    description,
    baseUrl,
    keyword,
    activeTag,
    sort,
    articles,
    pagination,
    trending,
    popularTags,
}: Props) {
    const url = (page: number, order: Sort = sort) => {
        const query = new URLSearchParams();

        if (keyword) {
            query.set('q', keyword);
        }

        if (order !== 'terbaru') {
            query.set('urutkan', order);
        }

        if (page > 1) {
            query.set('halaman', String(page));
        }

        const search = query.toString();

        return search ? `${baseUrl}?${search}` : baseUrl;
    };

    const { page, lastPage, from, to, total } = pagination;
    const pageClass =
        'flex size-10 items-center justify-center rounded border text-[13px]';

    return (
        <>
            <Head title={heading} />
            <PageHero
                title={heading}
                description={description}
                breadcrumb={breadcrumb}
            />

            <div
                className={cn(
                    container,
                    'grid gap-8 py-10 lg:grid-cols-[minmax(0,1fr)_368px]',
                )}
            >
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-gray-600">
                            Menampilkan {from}–{to} dari {total} berita
                        </p>
                        <select
                            aria-label="Urutkan berita"
                            value={sort}
                            onChange={(event) =>
                                router.get(
                                    url(1, event.target.value as Sort),
                                    {},
                                    { preserveScroll: true },
                                )
                            }
                            className="cursor-pointer rounded border border-gray-200 bg-white px-3.5 py-2.5 text-[13px]"
                        >
                            <option value="terbaru">Urutkan: Terbaru</option>
                            <option value="terpopuler">
                                Urutkan: Terpopuler
                            </option>
                        </select>
                    </div>

                    {articles.length === 0 ? (
                        <p className="py-16 text-center text-sm text-gray-500">
                            Belum ada berita yang cocok.
                        </p>
                    ) : (
                        articles.map((article) => (
                            <ListCard key={article.slug} article={article} />
                        ))
                    )}

                    {lastPage > 1 && (
                        <nav
                            aria-label="Halaman"
                            className="mt-6 flex flex-wrap justify-center gap-2"
                        >
                            {page > 1 && (
                                <Link
                                    href={url(page - 1)}
                                    aria-label="Halaman sebelumnya"
                                    className={cn(pageClass, 'border-gray-200')}
                                >
                                    <ChevronLeft className="size-4" />
                                </Link>
                            )}
                            {pageNumbers(page, lastPage).map((n, index) =>
                                n === null ? (
                                    <span
                                        key={`gap-${index}`}
                                        className={cn(
                                            pageClass,
                                            'border-gray-200',
                                        )}
                                    >
                                        …
                                    </span>
                                ) : (
                                    <Link
                                        key={n}
                                        href={url(n)}
                                        aria-current={
                                            n === page ? 'page' : undefined
                                        }
                                        className={cn(
                                            pageClass,
                                            n === page
                                                ? 'border-flame bg-flame text-white'
                                                : 'border-gray-200 hover:border-flame',
                                        )}
                                    >
                                        {n}
                                    </Link>
                                ),
                            )}
                            {page < lastPage && (
                                <Link
                                    href={url(page + 1)}
                                    aria-label="Halaman berikutnya"
                                    className={cn(pageClass, 'border-gray-200')}
                                >
                                    <ChevronRight className="size-4" />
                                </Link>
                            )}
                        </nav>
                    )}
                </div>

                <aside className="space-y-8">
                    <Trending articles={trending} />
                    <PopularTags tags={popularTags} active={activeTag} />
                    <AdBox />
                    <NewsletterCard />
                </aside>
            </div>
        </>
    );
}
