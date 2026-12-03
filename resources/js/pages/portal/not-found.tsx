import { Head, Link, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import type { FormEvent } from 'react';
import { GridCard } from '@/components/portal/article-cards';
import SectionHeading from '@/components/portal/section-heading';
import { buttonClass, container, inputClass } from '@/lib/portal';
import { cn } from '@/lib/utils';
import { home } from '@/routes';
import { latest, search } from '@/routes/news';
import type { ArticleCard } from '@/types/portal';

export default function NotFound({
    suggestions,
}: {
    suggestions: ArticleCard[];
}) {
    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const q = new FormData(event.currentTarget).get('q');
        router.get(search.url(), { q: typeof q === 'string' ? q : '' });
    };

    return (
        <>
            <Head title="Berita tidak ditemukan" />
            <div className={cn(container, 'py-16 text-center')}>
                <p className="font-heading text-[110px] leading-none font-bold text-flame sm:text-[170px]">
                    404
                </p>
                <h1 className="mt-6 font-heading text-3xl font-bold sm:text-[40px]">
                    Berita tidak ditemukan
                </h1>
                <p className="mx-auto mt-4 max-w-[620px] text-base leading-7 text-gray-700">
                    Tautan yang Anda buka mungkin sudah dipindahkan, dihapus,
                    atau salah ketik. Coba cari dengan kata kunci lain.
                </p>
                <form
                    onSubmit={submit}
                    role="search"
                    className="mx-auto mt-5 flex max-w-[528px] gap-2"
                >
                    <label className="relative flex-1">
                        <span className="sr-only">Kata kunci</span>
                        <Search className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-gray-500" />
                        <input
                            type="search"
                            name="q"
                            required
                            maxLength={100}
                            placeholder="Cari judul atau topik berita"
                            className={cn(inputClass, 'pl-11')}
                        />
                    </label>
                    <button
                        type="submit"
                        className="cursor-pointer rounded bg-brand px-7 text-[13px] text-white hover:bg-brand-light"
                    >
                        Cari
                    </button>
                </form>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                    <Link href={home()} className={buttonClass}>
                        Kembali ke Beranda
                    </Link>
                    <Link
                        href={latest()}
                        className="inline-flex items-center rounded border border-gray-300 px-7 py-3 text-[13px] font-medium hover:border-flame hover:text-flame"
                    >
                        Lihat Berita Terbaru
                    </Link>
                </div>
            </div>

            {suggestions.length > 0 && (
                <div className="bg-surface py-11">
                    <div className={container}>
                        <SectionHeading>Mungkin Anda Mencari</SectionHeading>
                        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                            {suggestions.map((article) => (
                                <GridCard
                                    key={article.slug}
                                    article={article}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
