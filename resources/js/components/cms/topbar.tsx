import { Link, router, usePage } from '@inertiajs/react';
import {
    Bell,
    ExternalLink,
    Mail,
    Moon,
    Search,
    Settings,
    Sun,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useAppearance } from '@/hooks/use-appearance';
import { search as searchRoute } from '@/routes/admin';
import { index } from '@/routes/admin/resources';
import { edit as settings } from '@/routes/admin/settings';

type Groups = {
    title: string;
    items: { label: string; href: string }[];
}[];

const iconButton =
    'relative flex size-9 cursor-pointer items-center justify-center rounded-md text-foreground hover:bg-accent';

function GlobalSearch() {
    const [keyword, setKeyword] = useState('');
    const [result, setResult] = useState<{ q: string; groups: Groups }>();
    const [open, setOpen] = useState(false);
    const box = useRef<HTMLDivElement>(null);
    const q = keyword.trim();

    // Cari setelah pengguna berhenti mengetik.
    useEffect(() => {
        if (q.length < 2) {
            return;
        }

        const controller = new AbortController();
        const timer = window.setTimeout(() => {
            fetch(searchRoute.url({ query: { q } }), {
                headers: { Accept: 'application/json' },
                signal: controller.signal,
            })
                .then((response) => response.json())
                .then((data: { groups: Groups }) =>
                    setResult({ q, groups: data.groups }),
                )
                .catch(() => {});
        }, 250);

        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [q]);

    const visible = open && q.length >= 2;

    return (
        <div
            ref={box}
            className="relative max-w-md min-w-0 flex-1"
            onBlur={(event) => {
                if (!box.current?.contains(event.relatedTarget)) {
                    setOpen(false);
                }
            }}
            onKeyDown={(event) => event.key === 'Escape' && setOpen(false)}
        >
            <label className="flex items-center gap-3">
                <Search className="size-4 shrink-0 text-muted-foreground" />
                <input
                    type="search"
                    value={keyword}
                    aria-label="Cari di dashboard"
                    placeholder="Cari berita, tag, atau pengguna..."
                    className="h-9 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                    onFocus={() => setOpen(true)}
                    onChange={(event) => {
                        setKeyword(event.target.value);
                        setOpen(true);
                    }}
                />
            </label>
            {visible && (
                <div className="absolute top-11 left-0 z-30 max-h-[70vh] w-full min-w-72 overflow-y-auto rounded-lg border bg-popover p-2 shadow-lg">
                    {result?.q !== q ? (
                        <p className="p-2 text-sm text-muted-foreground">
                            Mencari…
                        </p>
                    ) : result.groups.length === 0 ? (
                        <p className="p-2 text-sm text-muted-foreground">
                            Tidak ada hasil.
                        </p>
                    ) : (
                        result.groups.map((group) => (
                            <div key={group.title}>
                                <p className="px-2 pt-2 pb-1 text-[11px] font-medium text-muted-foreground uppercase">
                                    {group.title}
                                </p>
                                {group.items.map((item) => (
                                    <button
                                        key={item.href}
                                        type="button"
                                        className="block w-full cursor-pointer truncate rounded px-2 py-1.5 text-left text-sm hover:bg-accent"
                                        onClick={() => {
                                            setOpen(false);
                                            setKeyword('');
                                            router.visit(item.href);
                                        }}
                                    >
                                        {item.label}
                                    </button>
                                ))}
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}

export default function CmsTopbar() {
    const { cms } = usePage().props;
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const dark = resolvedAppearance === 'dark';

    return (
        <header className="sticky top-0 z-20 flex h-[72px] shrink-0 items-center gap-3 border-b bg-card px-4 md:px-7">
            <SidebarTrigger className="size-9" />
            {cms ? <GlobalSearch /> : <span className="flex-1" />}
            <div className="ml-auto flex items-center gap-1 sm:gap-2">
                {cms?.canSettings && (
                    <Link
                        href={settings()}
                        className={`${iconButton} max-sm:hidden`}
                        aria-label="Pengaturan"
                        title="Pengaturan"
                    >
                        <Settings className="size-[18px]" />
                    </Link>
                )}
                <button
                    type="button"
                    className={iconButton}
                    aria-label={dark ? 'Mode terang' : 'Mode gelap'}
                    title={dark ? 'Mode terang' : 'Mode gelap'}
                    onClick={() => updateAppearance(dark ? 'light' : 'dark')}
                >
                    {dark ? (
                        <Sun className="size-[18px]" />
                    ) : (
                        <Moon className="size-[18px]" />
                    )}
                </button>
                {cms && cms.messages !== null && (
                    <Link
                        href={index('pesan')}
                        className={iconButton}
                        aria-label={`Pesan masuk, ${cms.messages} baru`}
                        title="Pesan masuk"
                    >
                        <Mail className="size-[18px]" />
                        {cms.messages > 0 && (
                            <span className="absolute top-0 right-0 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] text-white">
                                {cms.messages}
                            </span>
                        )}
                    </Link>
                )}
                {cms && cms.messages !== null && (
                    <DropdownMenu>
                        <DropdownMenuTrigger
                            className={iconButton}
                            aria-label="Pemberitahuan"
                        >
                            <Bell className="size-[18px]" />
                            {cms.notices.length > 0 && (
                                <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-emerald-500" />
                            )}
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-72">
                            <DropdownMenuLabel>Pemberitahuan</DropdownMenuLabel>
                            {cms.notices.length === 0 && (
                                <p className="px-2 py-3 text-sm text-muted-foreground">
                                    Semua sudah ditangani.
                                </p>
                            )}
                            {cms.notices.map((notice) => (
                                <DropdownMenuItem key={notice.href} asChild>
                                    <Link
                                        href={notice.href}
                                        className="w-full cursor-pointer"
                                    >
                                        {notice.label}
                                    </Link>
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                )}
                <a
                    href="/"
                    target="_blank"
                    rel="noreferrer"
                    className="flex h-[38px] items-center gap-2 rounded-md border border-input px-3 text-[13px] hover:bg-accent sm:px-4"
                >
                    <ExternalLink className="size-4" />
                    <span className="max-sm:sr-only">Lihat Situs</span>
                </a>
            </div>
        </header>
    );
}
