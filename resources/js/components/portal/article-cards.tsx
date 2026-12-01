import { Link } from '@inertiajs/react';
import { ArrowRight, Calendar, Clock, MessageSquare } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { show } from '@/routes/news';
import type { ArticleCard } from '@/types/portal';

export function Badge({ children }: { children: ReactNode }) {
    return (
        <span className="inline-block rounded-sm bg-flame px-2.5 py-1 text-[11px] leading-none font-medium tracking-wide text-white uppercase">
            {children}
        </span>
    );
}

export function Meta({
    icon,
    children,
}: {
    icon: 'date' | 'time' | 'comments';
    children: ReactNode;
}) {
    const Icon = { date: Calendar, time: Clock, comments: MessageSquare }[icon];

    return (
        <span className="inline-flex items-center gap-1.5 text-xs">
            <Icon className="size-3" />
            {children}
        </span>
    );
}

export function ReadMore({ label = 'Baca Selengkapnya' }: { label?: string }) {
    return (
        <span className="inline-flex items-center gap-2 text-[13px] font-medium group-hover:text-flame">
            {label}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </span>
    );
}

function Cover({ src, className }: { src: string; className?: string }) {
    return (
        <div className={cn('overflow-hidden rounded bg-mist', className)}>
            <img
                src={src}
                alt=""
                loading="lazy"
                className="size-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
            />
        </div>
    );
}

/** Kartu tegak: gambar di atas, judul di bawah. */
export function GridCard({ article }: { article: ArticleCard }) {
    return (
        <Link href={show(article.slug)} className="group block">
            <Cover src={article.image} className="aspect-[16/10]" />
            <div className="mt-3 flex flex-wrap items-center gap-3 text-gray-500">
                <Badge>{article.category}</Badge>
                <Meta icon="date">{article.date}</Meta>
            </div>
            <h3 className="mt-2 font-heading text-sm leading-5 font-bold group-hover:text-flame">
                {article.title}
            </h3>
        </Link>
    );
}

/** Baris besar: gambar di kiri, ringkasan di kanan. */
export function ListCard({ article }: { article: ArticleCard }) {
    return (
        <Link
            href={show(article.slug)}
            className="group flex flex-col gap-4 border-b border-gray-200 py-6 sm:flex-row sm:items-center sm:gap-6"
        >
            <Cover
                src={article.image}
                className="aspect-[3/2] shrink-0 sm:w-[272px]"
            />
            <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3 text-gray-500">
                    <Badge>{article.category}</Badge>
                    <Meta icon="date">{article.date}</Meta>
                    <Meta icon="comments">{article.comments}</Meta>
                </div>
                <h3 className="mt-3 font-heading text-lg leading-7 font-bold group-hover:text-flame sm:text-[22px]">
                    {article.title}
                </h3>
                <p className="mt-2 mb-3 text-sm leading-6 text-gray-600">
                    {article.excerpt}
                </p>
                <ReadMore />
            </div>
        </Link>
    );
}

/** Baris kecil dengan wilayah, dipakai di beranda. */
export function CompactCard({ article }: { article: ArticleCard }) {
    return (
        <Link
            href={show(article.slug)}
            className="group flex items-center gap-3"
        >
            <Cover src={article.image} className="h-20 w-[108px] shrink-0" />
            <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2.5 text-gray-500">
                    <span className="text-[11px] font-medium text-flame uppercase">
                        {article.region}
                    </span>
                    <Meta icon="time">{article.date}</Meta>
                </div>
                <h3 className="mt-1.5 font-heading text-[13px] leading-[18px] font-bold group-hover:text-flame">
                    {article.title}
                </h3>
            </div>
        </Link>
    );
}

/** Judul di atas gambar dengan lapisan gelap. */
export function OverlayCard({
    article,
    large = false,
    className,
}: {
    article: ArticleCard;
    large?: boolean;
    className?: string;
}) {
    return (
        <Link
            href={show(article.slug)}
            className={cn(
                'group relative flex flex-col justify-end overflow-hidden rounded text-white',
                className,
            )}
        >
            <img
                src={article.image}
                alt=""
                loading="lazy"
                className="absolute inset-0 size-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
            {large && (
                <div className="absolute top-4 left-4">
                    <Badge>{article.region}</Badge>
                </div>
            )}
            <div className={cn('relative', large ? 'p-5' : 'p-4')}>
                <div className="flex gap-4">
                    <Meta icon={large ? 'date' : 'time'}>{article.date}</Meta>
                    {large && <Meta icon="comments">{article.comments}</Meta>}
                </div>
                <h3
                    className={cn(
                        'mt-2 mb-2 font-heading font-bold',
                        large
                            ? 'text-[22px] leading-7'
                            : 'text-[13px] leading-5',
                    )}
                >
                    {article.title}
                </h3>
                <ReadMore label={large ? 'Baca Selengkapnya' : 'Baca'} />
            </div>
        </Link>
    );
}
