import { Link, router, usePage } from '@inertiajs/react';
import { ChevronRight, Clock, Menu, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import AdImage from '@/components/portal/ad';
import { usePortalLinks } from '@/components/portal/links';
import SocialLinks from '@/components/portal/social-links';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { container, inputClass } from '@/lib/portal';
import { cn } from '@/lib/utils';
import { home } from '@/routes';
import { search } from '@/routes/news';
import { contact } from '@/routes/pages';

const TICKER_INTERVAL = 6000;

/** Teks berjalan "BARU!"; bergantian bila ada lebih dari satu. */
function Ticker() {
    const { tickers } = usePage().props.portal;
    const [index, setIndex] = useState(0);

    useEffect(() => {
        if (tickers.length < 2) {
            return;
        }

        const timer = window.setInterval(
            () => setIndex((value) => value + 1),
            TICKER_INTERVAL,
        );

        return () => window.clearInterval(timer);
    }, [tickers.length]);

    if (tickers.length === 0) {
        return <span />;
    }

    const ticker = tickers[index % tickers.length];
    const linkClass =
        'hidden shrink-0 items-center gap-1 text-flame hover:underline sm:inline-flex';
    const more = (
        <>
            Selengkapnya <ChevronRight className="size-3.5" />
        </>
    );

    return (
        <div className="flex min-w-0 items-center gap-3.5 text-[13px]">
            <span className="shrink-0 rounded-sm bg-flame px-3 py-1.5 text-[11px] leading-none font-medium text-white">
                BARU!
            </span>
            <span className="truncate">{ticker.title}</span>
            {ticker.href &&
                (ticker.href.startsWith('/') ? (
                    <Link href={ticker.href} className={linkClass}>
                        {more}
                    </Link>
                ) : (
                    <a
                        href={ticker.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={linkClass}
                    >
                        {more}
                    </a>
                ))}
        </div>
    );
}

function TopBar() {
    const { tickers, socials } = usePage().props.portal;

    // Tanpa teks berjalan dan akun media sosial, bilah ini tidak diperlukan.
    if (tickers.length === 0 && socials.length === 0) {
        return null;
    }

    return (
        <div className={container}>
            <div className="flex h-[54px] items-center justify-between gap-4 border-b border-gray-200">
                <Ticker />
                <div className="hidden md:block">
                    <SocialLinks size="sm" />
                </div>
            </div>
        </div>
    );
}

function Masthead() {
    const { logo, site, headerAd } = usePage().props.portal;

    return (
        <div
            className={cn(
                container,
                'flex items-center justify-between gap-8 py-[18px]',
            )}
        >
            <Link href={home()} className="shrink-0">
                <img
                    src={logo.light}
                    alt={site.name}
                    width={328}
                    height={58}
                    className="h-11 w-auto sm:h-[58px]"
                />
            </Link>
            {headerAd ? (
                <AdImage
                    ad={headerAd}
                    className="hidden h-[90px] w-[728px] lg:block"
                />
            ) : (
                <aside className="hidden h-[90px] w-[728px] items-center justify-between rounded-md bg-gradient-to-r from-brand-dark to-brand-light px-7 text-white lg:flex">
                    <div>
                        <span className="block text-[11px] text-gray-400">
                            IKLAN
                        </span>
                        <span className="block font-heading text-xl font-bold">
                            Ruang Iklan 728 × 90
                        </span>
                        <span className="block text-[13px]">
                            Jangkau pembaca di seluruh Jawa Barat
                        </span>
                    </div>
                    <Link
                        href={contact()}
                        className="rounded-full bg-flame px-[22px] py-2.5 text-[13px] hover:bg-flame-dark"
                    >
                        Pasang Iklan
                    </Link>
                </aside>
            )}
        </div>
    );
}

function MenuDrawer() {
    const [open, setOpen] = useState(false);
    const { mainLinks, categoryLinks, infoLinks } = usePortalLinks();
    const groups = [
        { title: 'Menu', links: mainLinks },
        { title: 'Kategori', links: categoryLinks },
        { title: 'Informasi', links: infoLinks },
    ];

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
                className="flex w-[68px] shrink-0 cursor-pointer items-center justify-center bg-brand text-white"
                aria-label="Buka menu"
            >
                <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent
                side="left"
                className="overflow-y-auto border-0 bg-brand p-6 font-portal text-white"
            >
                <SheetTitle className="sr-only">Menu navigasi</SheetTitle>
                <SheetDescription className="sr-only">
                    Tautan ke seluruh halaman portal.
                </SheetDescription>
                {groups.map((group) => (
                    <div key={group.title}>
                        <p className="mb-2 font-heading text-sm font-bold text-flame">
                            {group.title}
                        </p>
                        <ul>
                            {group.links.map((link) => (
                                <li key={link.label}>
                                    <Link
                                        href={link.href}
                                        onClick={() => setOpen(false)}
                                        className="block py-1.5 text-sm text-gray-200 hover:text-white"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </SheetContent>
        </Sheet>
    );
}

/** Bernilai true saat penanda sudah tergulung melewati tepi atas layar. */
function useScrolledPast() {
    const marker = useRef<HTMLDivElement>(null);
    const [past, setPast] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) =>
            setPast(entry.boundingClientRect.top < 0),
        );

        if (marker.current) {
            observer.observe(marker.current);
        }

        return () => observer.disconnect();
    }, []);

    return [marker, past] as const;
}

function Navbar() {
    const { props } = usePage<{ activeNav?: string }>();
    const [marker, stuck] = useScrolledPast();
    const [searching, setSearching] = useState(false);
    const { mainLinks } = usePortalLinks();

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const q = new FormData(event.currentTarget).get('q');
        setSearching(false);
        router.get(search.url(), { q: typeof q === 'string' ? q : '' });
    };

    return (
        <>
            <div ref={marker} aria-hidden="true" />
            <div
                className={cn(
                    'sticky top-0 z-40 bg-white transition-shadow',
                    stuck && 'shadow-md',
                )}
            >
                <div className={container}>
                    <div className="flex h-[60px] items-stretch bg-mist">
                        <MenuDrawer />
                        <nav
                            aria-label="Utama"
                            className="flex min-w-0 [scrollbar-width:none] overflow-x-auto"
                        >
                            {mainLinks.map((link) => (
                                <Link
                                    key={link.key}
                                    href={link.href}
                                    aria-current={
                                        props.activeNav === link.key
                                            ? 'page'
                                            : undefined
                                    }
                                    className={cn(
                                        'flex items-center border-t-2 px-[17px] text-sm whitespace-nowrap',
                                        props.activeNav === link.key
                                            ? 'border-flame bg-white text-flame'
                                            : 'border-transparent hover:text-flame',
                                    )}
                                >
                                    {link.label}
                                </Link>
                            ))}
                        </nav>
                        <button
                            type="button"
                            className="shrink-0 cursor-pointer px-4 hover:text-flame"
                            aria-label="Cari berita"
                            aria-expanded={searching}
                            onClick={() => setSearching((value) => !value)}
                        >
                            <Search className="size-4" />
                        </button>
                        <div className="ml-auto hidden items-center gap-2 px-4 text-xs whitespace-nowrap lg:flex">
                            <Clock className="size-3.5 text-flame" />
                            {props.portal.today}
                        </div>
                        <span className="hidden items-center bg-flame px-5 text-[13px] text-white md:flex">
                            Indonesia
                        </span>
                    </div>
                    {searching && (
                        <form
                            onSubmit={submit}
                            role="search"
                            className="flex gap-3 border-t border-gray-200 bg-mist p-3"
                        >
                            <input
                                type="search"
                                name="q"
                                autoFocus
                                required
                                maxLength={100}
                                aria-label="Kata kunci"
                                placeholder="Cari judul atau topik berita"
                                className={inputClass}
                            />
                            <button
                                type="submit"
                                className="cursor-pointer rounded bg-brand px-7 text-[13px] text-white"
                            >
                                Cari
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </>
    );
}

export default function PortalHeader() {
    return (
        <>
            <header>
                <TopBar />
                <Masthead />
            </header>
            <Navbar />
        </>
    );
}
