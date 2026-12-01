import { Head } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import PageHero from '@/components/portal/page-hero';
import { container } from '@/lib/portal';
import { cn } from '@/lib/utils';

type Props = {
    document: {
        title: string;
        description: string;
        notice: string;
        updatedAt: string;
        sections: {
            title: string;
            paragraphs: string[];
            bullets: string[];
        }[];
    };
};

const sectionId = (index: number) => `bagian-${index + 1}`;

function Content({ document: page }: Props) {
    const [active, setActive] = useState(0);
    const clickedAt = useRef(0);

    // Tandai bagian yang sedang dibaca pada daftar isi.
    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries.find((entry) => entry.isIntersecting);

                // Abaikan guliran akibat klik daftar isi: bagian terakhir
                // tidak selalu bisa mencapai tepi atas layar.
                if (visible && Date.now() - clickedAt.current > 500) {
                    setActive(Number(visible.target.id.split('-')[1]) - 1);
                }
            },
            { rootMargin: '-90px 0px -70% 0px' },
        );

        window.document
            .querySelectorAll('[id^="bagian-"]')
            .forEach((element) => observer.observe(element));

        return () => observer.disconnect();
    }, []);

    return (
        <div
            className={cn(
                container,
                'grid items-start gap-8 py-10 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-12',
            )}
        >
            <nav
                aria-label="Daftar isi"
                className="rounded-md border border-gray-200 p-5 lg:sticky lg:top-20"
            >
                <h2 className="font-heading text-base font-bold">Daftar Isi</h2>
                <ol className="mt-2 space-y-1">
                    {page.sections.map((section, index) => (
                        <li key={section.title}>
                            <a
                                href={`#${sectionId(index)}`}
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
                                {index + 1}. {section.title}
                            </a>
                        </li>
                    ))}
                </ol>
            </nav>

            <div className="min-w-0">
                <div className="border-l-4 border-flame bg-cream px-6 py-6">
                    <p className="text-sm leading-6">{page.notice}</p>
                    <p className="mt-2 text-xs text-gray-500">
                        Terakhir diperbarui: {page.updatedAt}
                    </p>
                </div>
                {page.sections.map((section, index) => (
                    <section
                        key={section.title}
                        id={sectionId(index)}
                        className="scroll-mt-20 border-b border-gray-200 py-6"
                    >
                        <h2 className="font-heading text-[22px] font-bold">
                            {index + 1}. {section.title}
                        </h2>
                        <div className="mt-3 space-y-3 text-base leading-7 text-gray-700">
                            {section.paragraphs.map((paragraph) => (
                                <p key={paragraph}>{paragraph}</p>
                            ))}
                            {section.bullets.length > 0 && (
                                <ul className="list-disc space-y-1 pl-5 marker:text-flame">
                                    {section.bullets.map((bullet) => (
                                        <li key={bullet}>{bullet}</li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </section>
                ))}
            </div>
        </div>
    );
}

export default function Document({ document }: Props) {
    return (
        <>
            <Head title={document.title} />
            <PageHero
                title={document.title}
                description={document.description}
            />
            {/* key mengatur ulang daftar isi saat pindah dokumen. */}
            <Content key={document.title} document={document} />
        </>
    );
}
