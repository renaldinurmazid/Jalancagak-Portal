import { Head } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import PageHero from '@/components/portal/page-hero';
import { container } from '@/lib/portal';
import { cn } from '@/lib/utils';

type Page = {
    title: string;
    description: string;
    notice: string;
    updatedAt: string;
    metaTitle: string;
    metaDescription: string;
    /** HTML dari CMS yang sudah dibersihkan di server. */
    html: string;
    toc: { id: string; title: string }[];
};

function Content({ page }: { page: Page }) {
    const [active, setActive] = useState(0);
    const clickedAt = useRef(0);

    // Tandai bagian yang sedang dibaca pada daftar isi.
    useEffect(() => {
        const update = () => {
            // Abaikan guliran akibat klik daftar isi: bagian terakhir
            // tidak selalu bisa mencapai tepi atas layar.
            if (Date.now() - clickedAt.current < 500) {
                return;
            }

            // Bagian aktif adalah judul terakhir yang sudah lewat di bawah
            // bilah navigasi.
            const passed = page.toc.filter((item) => {
                const heading = window.document.getElementById(item.id);

                return heading && heading.getBoundingClientRect().top <= 120;
            }).length;

            setActive(Math.max(0, passed - 1));
        };

        window.addEventListener('scroll', update, { passive: true });

        return () => window.removeEventListener('scroll', update);
    }, [page.toc]);

    const hasToc = page.toc.length > 0;

    return (
        <div
            className={cn(
                container,
                'grid items-start gap-8 py-10',
                hasToc && 'lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-12',
            )}
        >
            {hasToc && (
                <nav
                    aria-label="Daftar isi"
                    className="rounded-md border border-gray-200 p-5 lg:sticky lg:top-20"
                >
                    <h2 className="font-heading text-base font-bold">
                        Daftar Isi
                    </h2>
                    <ol className="mt-2 space-y-1">
                        {page.toc.map((item, index) => (
                            <li key={item.id}>
                                <a
                                    href={`#${item.id}`}
                                    onClick={() => {
                                        clickedAt.current = Date.now();
                                        setActive(index);
                                    }}
                                    className={cn(
                                        'block rounded px-3 py-2.5 text-sm leading-6',
                                        index === active
                                            ? 'bg-cream text-flame'
                                            : 'hover:text-flame',
                                    )}
                                >
                                    {item.title}
                                </a>
                            </li>
                        ))}
                    </ol>
                </nav>
            )}

            <div className={cn('min-w-0', !hasToc && 'max-w-[860px]')}>
                <div className="border-l-4 border-flame bg-cream px-6 py-6">
                    {page.notice && (
                        <p className="mb-2 text-sm leading-6">{page.notice}</p>
                    )}
                    <p className="text-xs text-gray-500">
                        Terakhir diperbarui: {page.updatedAt}
                    </p>
                </div>
                <div
                    className="page-html mt-6"
                    dangerouslySetInnerHTML={{ __html: page.html }}
                />
            </div>
        </div>
    );
}

export default function Document({ document }: { document: Page }) {
    return (
        <>
            <Head title={document.metaTitle}>
                <meta name="description" content={document.metaDescription} />
            </Head>
            <PageHero
                title={document.title}
                description={document.description}
            />
            {/* key mengatur ulang daftar isi saat pindah dokumen. */}
            <Content key={document.title} page={document} />
        </>
    );
}
