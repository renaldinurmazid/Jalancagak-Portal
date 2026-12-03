import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowRight, MessageSquare, PenLine, Upload } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import ReadersChart from '@/components/cms/readers-chart';
import { Avatar, Panel, Pill, StatCards } from '@/components/cms/ui';
import { formatCompact, formatNumber } from '@/lib/cms';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';
import { index as media } from '@/routes/admin/media';
import { create, index } from '@/routes/admin/resources';
import type { Badge, Stat } from '@/types/cms';

type Overview = {
    stats: Stat[];
    latest: {
        id: number;
        title: string;
        image: string | null;
        date: string;
        status: Badge;
        href: string;
    }[];
    chart: {
        days: number;
        range: string;
        points: { label: string; mobile: number; desktop: number }[];
    };
    popular: {
        id: number;
        title: string;
        image: string | null;
        category: string | null;
        views: number;
        change: number | null;
        href: string;
    }[];
    comments:
        | {
              id: number;
              name: string;
              initials: string;
              time: string;
              body: string;
              status: Badge;
          }[]
        | null;
    categories: { name: string; count: number }[];
    pendingComments: number | null;
    review: number | null;
};

function SeeAll({ href }: { href: string }) {
    return (
        <Link
            href={href}
            className="flex items-center gap-2 text-[13px] hover:underline"
        >
            Lihat Semua <ArrowRight className="size-3.5" />
        </Link>
    );
}

function Thumb({ src, className }: { src: string | null; className: string }) {
    return src ? (
        <img
            src={src}
            alt=""
            loading="lazy"
            className={cn('shrink-0 rounded-md object-cover', className)}
        />
    ) : (
        <span className={cn('shrink-0 rounded-md bg-muted', className)} />
    );
}

function Welcome() {
    return (
        <section
            className="relative overflow-hidden rounded-lg p-9 text-white"
            style={{
                background:
                    'repeating-linear-gradient(120deg, transparent 0 46px, rgb(255 255 255 / 0.04) 46px 92px), linear-gradient(115deg, #1a2f22, #234733 45%, #3c6c4e)',
            }}
        >
            <div className="relative z-10 max-w-md">
                <h2 className="font-heading text-2xl font-bold sm:text-[30px] sm:leading-[39px]">
                    Selamat datang di
                    <br />
                    Ruang Redaksi
                </h2>
                <p className="mt-4 text-sm">
                    Kelola berita Jawa Barat dengan cepat, akurat, dan
                    terpercaya.
                </p>
                <Link
                    href={create('berita')}
                    className="mt-7 inline-flex h-10 items-center gap-2.5 rounded-md bg-white px-5 text-[13px] text-[#14261b] hover:bg-white/90"
                >
                    Tulis Berita Baru <ArrowRight className="size-3.5" />
                </Link>
            </div>
            <span className="pointer-events-none absolute top-1/2 right-9 hidden size-[188px] -translate-y-1/2 items-center justify-center rounded-full bg-white/5 md:flex">
                {/* Ikon logo tanpa latar. */}
                <img
                    src="/assets/images/jalancagak-mark-white.svg"
                    alt=""
                    className="w-[150px]"
                />
            </span>
        </section>
    );
}

function QuickAction({
    href,
    icon: Icon,
    tone,
    tag,
    children,
}: {
    href: string;
    icon: typeof Upload;
    tone: string;
    tag: string;
    children: ReactNode;
}) {
    return (
        <Link
            href={href}
            className={cn(
                'flex h-11 items-center gap-3 rounded-md px-3.5 text-sm hover:opacity-80',
                tone,
            )}
        >
            <Icon className="size-4" />
            {children}
            <span className="ml-auto rounded bg-card px-2 py-1 text-[11px] uppercase">
                {tag}
            </span>
        </Link>
    );
}

function Content({ overview }: { overview: Overview }) {
    const [table, setTable] = useState(false);
    const { chart } = overview;
    const largest = Math.max(1, ...overview.categories.map((c) => c.count));
    const rangeButton = (days: number) => (
        <button
            type="button"
            aria-pressed={chart.days === days}
            className={cn(
                'h-8 cursor-pointer rounded-md px-3.5 text-[13px]',
                chart.days === days
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-accent',
            )}
            onClick={() =>
                router.get(
                    dashboard.url({ query: { hari: days } }),
                    {},
                    {
                        preserveScroll: true,
                        preserveState: true,
                        only: ['overview'],
                    },
                )
            }
        >
            {days} Hari
        </button>
    );

    return (
        <>
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                <Welcome />
                <Panel>
                    <h2 className="font-heading text-sm font-bold">
                        Aksi Cepat
                    </h2>
                    <p className="mt-1 mb-3.5 text-[13px] text-muted-foreground">
                        Pekerjaan redaksi harian
                    </p>
                    <div className="space-y-2.5">
                        <QuickAction
                            href={create.url('berita')}
                            icon={PenLine}
                            tone="tone-success"
                            tag="Berita"
                        >
                            Tulis Berita
                        </QuickAction>
                        <QuickAction
                            href={media.url()}
                            icon={Upload}
                            tone="tone-purple"
                            tag="Media"
                        >
                            Unggah Media
                        </QuickAction>
                        {overview.pendingComments !== null ? (
                            <QuickAction
                                href={index.url('komentar', {
                                    query: { tab: 'menunggu' },
                                })}
                                icon={MessageSquare}
                                tone="tone-warning"
                                tag={`${overview.pendingComments} baru`}
                            >
                                Moderasi Komentar
                            </QuickAction>
                        ) : (
                            <QuickAction
                                href={index.url('berita', {
                                    query: { tab: 'draf' },
                                })}
                                icon={PenLine}
                                tone="tone-warning"
                                tag="Draf"
                            >
                                Lanjutkan Draf
                            </QuickAction>
                        )}
                        {(overview.review ?? 0) > 0 && (
                            <QuickAction
                                href={index.url('berita', {
                                    query: { tab: 'review' },
                                })}
                                icon={PenLine}
                                tone="tone-info"
                                tag={`${overview.review} antre`}
                            >
                                Tinjau Naskah
                            </QuickAction>
                        )}
                    </div>
                </Panel>
            </div>

            <StatCards stats={overview.stats} />

            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                <div className="flex min-w-0 flex-col gap-5">
                    <section>
                        <div className="mb-3 flex items-center justify-between">
                            <h2 className="font-heading text-sm font-bold">
                                Berita Terbaru
                            </h2>
                            <SeeAll href={index.url('berita')} />
                        </div>
                        <ul className="grid gap-5 md:grid-cols-2">
                            {overview.latest.map((article) => (
                                <li key={article.id}>
                                    <Link
                                        href={article.href}
                                        className="flex items-center gap-3 rounded-lg border bg-card p-3 hover:border-ring"
                                    >
                                        <Thumb
                                            src={article.image}
                                            className="size-14"
                                        />
                                        <span className="min-w-0 flex-1">
                                            <span className="block truncate text-sm">
                                                {article.title}
                                            </span>
                                            <span className="mt-1 block text-xs text-muted-foreground">
                                                {article.date}
                                            </span>
                                        </span>
                                        <Pill badge={article.status} />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <Panel
                        title="Statistik Pembaca"
                        description={`Tayangan halaman per hari, ${chart.range}`}
                        action={
                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    aria-pressed={table}
                                    className="h-8 cursor-pointer rounded-md px-2 text-[13px] underline underline-offset-4"
                                    onClick={() => setTable((value) => !value)}
                                >
                                    {table ? 'Grafik' : 'Tabel'}
                                </button>
                                {rangeButton(12)}
                                {rangeButton(30)}
                            </div>
                        }
                    >
                        <ReadersChart points={chart.points} table={table} />
                    </Panel>
                </div>

                <Panel title="Berita Terpopuler" bodyClassName="p-0">
                    <ol className="divide-y">
                        {overview.popular.map((article) => (
                            <li key={article.id}>
                                <Link
                                    href={article.href}
                                    className="flex items-center gap-3 px-5 py-4 hover:bg-muted"
                                >
                                    <Thumb
                                        src={article.image}
                                        className="size-10"
                                    />
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-sm">
                                            {article.title}
                                        </span>
                                        <span className="block text-xs text-muted-foreground">
                                            {article.category}
                                        </span>
                                    </span>
                                    <span className="shrink-0 text-right">
                                        <span className="block text-sm">
                                            {formatCompact(article.views)}
                                        </span>
                                        {article.change !== null && (
                                            <span
                                                title="Dibanding 7 hari sebelumnya"
                                                className={cn(
                                                    'block text-xs',
                                                    article.change >= 0
                                                        ? 'text-chart-1'
                                                        : 'text-destructive',
                                                )}
                                            >
                                                {article.change > 0 && '+'}
                                                {article.change.toLocaleString(
                                                    'id-ID',
                                                )}
                                                %
                                            </span>
                                        )}
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ol>
                </Panel>
            </div>

            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                {overview.comments && (
                    <Panel
                        title="Komentar Terbaru"
                        bodyClassName="p-0"
                        action={<SeeAll href={index.url('komentar')} />}
                    >
                        <ul className="divide-y">
                            {overview.comments.map((comment) => (
                                <li
                                    key={comment.id}
                                    className="flex items-center gap-3 px-5 py-4"
                                >
                                    <Avatar
                                        initials={comment.initials}
                                        seed={comment.id}
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm">
                                            {comment.name}
                                            <span className="ml-2.5 text-xs text-muted-foreground">
                                                {comment.time}
                                            </span>
                                        </p>
                                        <p className="truncate text-[13px]">
                                            {comment.body}
                                        </p>
                                    </div>
                                    <Pill badge={comment.status} />
                                </li>
                            ))}
                        </ul>
                    </Panel>
                )}
                <Panel title="Berita per Rubrik">
                    <ul className="space-y-2.5">
                        {overview.categories.map((category) => (
                            <li
                                key={category.name}
                                className="grid grid-cols-[96px_1fr_40px] items-center gap-3 text-[13px]"
                            >
                                <span className="truncate">
                                    {category.name}
                                </span>
                                <span aria-hidden="true">
                                    <span
                                        className="block h-2.5 rounded-r bg-chart-1"
                                        style={{
                                            width: `${(category.count / largest) * 100}%`,
                                        }}
                                    />
                                </span>
                                <span className="text-right tabular-nums">
                                    {formatNumber(category.count)}
                                </span>
                            </li>
                        ))}
                    </ul>
                </Panel>
            </div>
        </>
    );
}

export default function Dashboard({ overview }: { overview: Overview | null }) {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="Dashboard" />
            <div className="flex flex-col gap-5 p-4 md:px-7 md:py-5">
                {overview === null ? (
                    <Panel title={`Halo, ${auth.user.name}`}>
                        <p className="text-sm">
                            Akun ini belum punya akses CMS. Minta admin memberi
                            peran lewat menu Pengguna.
                        </p>
                    </Panel>
                ) : (
                    <Content overview={overview} />
                )}
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        { title: 'Beranda', href: dashboard() },
        { title: 'Dashboard', href: dashboard() },
    ],
};
