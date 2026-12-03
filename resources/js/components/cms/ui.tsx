/** Komponen kecil yang dipakai di seluruh halaman admin. */
import { Link } from '@inertiajs/react';
import {
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Search,
    TrendingDown,
    TrendingUp,
} from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { avatarTone, formatNumber, icon } from '@/lib/cms';
import { cn } from '@/lib/utils';
import type { Badge, PageInfo, Stat, StatColor, Tone } from '@/types/cms';

export function Panel({
    title,
    description,
    action,
    children,
    className,
    bodyClassName,
}: {
    title?: ReactNode;
    description?: string | null;
    action?: ReactNode;
    children: ReactNode;
    className?: string;
    bodyClassName?: string;
}) {
    return (
        <section
            className={cn('rounded-lg border bg-card shadow-xs', className)}
        >
            {title && (
                <header className="flex items-center justify-between gap-3 border-b px-5 py-4">
                    <div>
                        <h2 className="font-heading text-sm font-bold">
                            {title}
                        </h2>
                        {description && (
                            <p className="mt-0.5 text-[13px] text-muted-foreground">
                                {description}
                            </p>
                        )}
                    </div>
                    {action}
                </header>
            )}
            <div className={cn('p-5', bodyClassName)}>{children}</div>
        </section>
    );
}

export function Pill({ badge }: { badge: Badge }) {
    return (
        <span
            className={cn(
                'inline-block rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap',
                `tone-${badge.tone}`,
            )}
        >
            {badge.label}
        </span>
    );
}

export function Avatar({
    initials,
    seed,
    image,
    className,
}: {
    initials: string;
    seed: number;
    image?: string | null;
    className?: string;
}) {
    return image ? (
        <img
            src={image}
            alt=""
            className={cn(
                'size-9 shrink-0 rounded-full object-cover',
                className,
            )}
        />
    ) : (
        <span
            aria-hidden="true"
            className={cn(
                'flex size-9 shrink-0 items-center justify-center rounded-full text-[13px] font-medium',
                avatarTone(seed),
                className,
            )}
        >
            {initials}
        </span>
    );
}

export function Switch({
    checked,
    onChange,
    label,
    id,
    disabled,
}: {
    checked: boolean;
    onChange: (checked: boolean) => void;
    label: string;
    id?: string;
    disabled?: boolean;
}) {
    return (
        <button
            id={id}
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            disabled={disabled}
            onClick={() => onChange(!checked)}
            className={cn(
                'relative h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:cursor-default disabled:opacity-50',
                checked ? 'bg-chart-1' : 'bg-input',
            )}
        >
            <span
                className={cn(
                    'absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow transition-transform',
                    checked && 'translate-x-4',
                )}
            />
        </button>
    );
}

type IconActionProps = {
    label: string;
    tone: Tone;
    children: ReactNode;
    href?: string;
    /** Buka di tab baru (halaman di luar admin). */
    external?: boolean;
} & ComponentProps<'button'>;

/** Tombol ikon berwarna pada baris: lihat, ubah, hapus. */
export function IconAction({
    label,
    tone,
    children,
    href,
    external,
    className,
    ...props
}: IconActionProps) {
    const classes = cn(
        'inline-flex size-[30px] shrink-0 cursor-pointer items-center justify-center rounded-md transition-opacity hover:opacity-75 [&_svg]:size-3.5',
        `tone-${tone}`,
        className,
    );

    if (href && external) {
        return (
            <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className={classes}
                aria-label={label}
                title={label}
            >
                {children}
            </a>
        );
    }

    if (href) {
        return (
            <Link
                href={href}
                className={classes}
                aria-label={label}
                title={label}
                preserveScroll
            >
                {children}
            </Link>
        );
    }

    return (
        <button
            type="button"
            className={classes}
            aria-label={label}
            title={label}
            {...props}
        >
            {children}
        </button>
    );
}

export function SearchInput({ className, ...props }: ComponentProps<'input'>) {
    return (
        <label className={cn('relative block', className)}>
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
                type="search"
                aria-label={props.placeholder}
                className="h-[38px] w-full rounded-md border border-input bg-background pr-3 pl-10 text-[13px] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/25"
                {...props}
            />
        </label>
    );
}

export function FilterSelect({
    className,
    children,
    ...props
}: ComponentProps<'select'>) {
    return (
        <span className={cn('relative inline-block', className)}>
            <select
                className="h-[38px] w-full max-w-60 cursor-pointer appearance-none rounded-md border border-input bg-background pr-9 pl-3.5 text-[13px] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/25 [&>option]:bg-popover"
                {...props}
            >
                {children}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
        </span>
    );
}

export function Tabs({
    tabs,
    active,
    onSelect,
}: {
    tabs: { key: string; label: string; count: number }[];
    active: string;
    onSelect: (key: string) => void;
}) {
    return (
        <div
            role="tablist"
            className="flex [scrollbar-width:none] gap-7 overflow-x-auto border-b px-5"
        >
            {tabs.map((tab) => {
                const selected = tab.key === active;

                return (
                    <button
                        key={tab.key}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => onSelect(tab.key)}
                        className={cn(
                            '-mb-px flex cursor-pointer items-center gap-2 border-b-2 px-1 py-3.5 text-[13px] whitespace-nowrap',
                            selected
                                ? 'border-flame font-medium'
                                : 'border-transparent text-muted-foreground hover:text-foreground',
                        )}
                    >
                        {tab.label}
                        <span
                            className={cn(
                                'rounded-full px-2 py-0.5 text-[11px]',
                                selected
                                    ? 'bg-primary text-primary-foreground'
                                    : 'tone-neutral',
                            )}
                        >
                            {formatNumber(tab.count)}
                        </span>
                    </button>
                );
            })}
        </div>
    );
}

export function Pager({
    pagination: { page, lastPage, from, to, total },
    onChange,
    className,
}: {
    pagination: PageInfo;
    onChange: (page: number) => void;
    className?: string;
}) {
    // Tiga nomor halaman di sekitar halaman aktif.
    const first = Math.max(1, Math.min(page - 1, lastPage - 2));
    const pages = Array.from(
        { length: Math.min(3, lastPage) },
        (_, index) => first + index,
    );
    const button =
        'flex size-8 cursor-pointer items-center justify-center rounded-md border border-input text-[13px] disabled:cursor-default disabled:opacity-40';

    return (
        <div
            className={cn(
                'flex flex-wrap items-center justify-between gap-3 px-5 py-4',
                className,
            )}
        >
            <p className="text-[13px] text-muted-foreground">
                Menampilkan {formatNumber(from)}–{formatNumber(to)} dari{' '}
                {formatNumber(total)}
            </p>
            <nav aria-label="Halaman" className="flex gap-1.5">
                <button
                    type="button"
                    className={button}
                    aria-label="Halaman sebelumnya"
                    disabled={page <= 1}
                    onClick={() => onChange(page - 1)}
                >
                    <ChevronLeft className="size-3.5" />
                </button>
                {pages.map((number) => (
                    <button
                        key={number}
                        type="button"
                        aria-current={number === page ? 'page' : undefined}
                        className={cn(
                            button,
                            number === page &&
                                'border-primary bg-primary text-primary-foreground',
                        )}
                        onClick={() => onChange(number)}
                    >
                        {number}
                    </button>
                ))}
                <button
                    type="button"
                    className={button}
                    aria-label="Halaman berikutnya"
                    disabled={page >= lastPage}
                    onClick={() => onChange(page + 1)}
                >
                    <ChevronRight className="size-3.5" />
                </button>
            </nav>
        </div>
    );
}

const STAT_STYLES: Record<StatColor, { tile: string; icon: string }> = {
    green: {
        tile: 'from-[#e8f5ee] dark:from-[#2e7d4f]/25',
        icon: 'bg-[#2e7d4f]',
    },
    orange: {
        tile: 'from-[#fff1e0] dark:from-[#f57c00]/20',
        icon: 'bg-flame',
    },
    blue: {
        tile: 'from-[#e8f0fe] dark:from-[#3b82f6]/20',
        icon: 'bg-[#3b82f6]',
    },
    purple: {
        tile: 'from-[#f1eafe] dark:from-[#8b5cf6]/20',
        icon: 'bg-[#8b5cf6]',
    },
    red: {
        tile: 'from-[#fdecec] dark:from-[#dc2626]/20',
        icon: 'bg-[#dc2626]',
    },
};

export function StatCards({ stats }: { stats: Stat[] }) {
    return (
        <div className="grid gap-4 rounded-lg border bg-card p-5 shadow-xs sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
                const Icon = icon(stat.icon);
                const Hint =
                    stat.trend === 'up'
                        ? TrendingUp
                        : stat.trend === 'down'
                          ? TrendingDown
                          : Icon;
                const style = STAT_STYLES[stat.tone];
                const body = (
                    <div
                        className={cn(
                            'relative h-full rounded-md bg-gradient-to-r to-transparent p-5',
                            style.tile,
                        )}
                    >
                        <span className="absolute top-0 right-0 rounded-bl-xl bg-card pb-2 pl-2">
                            <span
                                className={cn(
                                    'flex size-11 items-center justify-center rounded-lg text-white',
                                    style.icon,
                                )}
                            >
                                <Icon className="size-5" />
                            </span>
                        </span>
                        <p className="pt-1.5 pr-14 text-[13px]">{stat.label}</p>
                        <p className="mt-1.5 font-heading text-[26px] leading-8 font-bold">
                            {typeof stat.value === 'number'
                                ? formatNumber(stat.value)
                                : stat.value}
                        </p>
                        <p className="mt-2 flex items-center gap-1.5 text-xs">
                            <Hint
                                className={cn(
                                    'size-3.5 shrink-0',
                                    stat.trend === 'up' && 'text-chart-1',
                                    stat.trend === 'down' && 'text-destructive',
                                )}
                            />
                            {stat.hint}
                        </p>
                    </div>
                );

                return stat.href ? (
                    <Link
                        key={stat.label}
                        href={stat.href}
                        className="rounded-md hover:opacity-85"
                    >
                        {body}
                    </Link>
                ) : (
                    <div key={stat.label}>{body}</div>
                );
            })}
        </div>
    );
}
