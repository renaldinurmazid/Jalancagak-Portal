import { cn } from '@/lib/utils';
import type { Ad } from '@/types/portal';

/** Materi iklan dari CMS. Tautannya lewat server agar klik tercatat. */
export default function AdImage({
    ad,
    className,
}: {
    ad: Ad;
    className?: string;
}) {
    return (
        <a
            href={ad.href}
            target="_blank"
            rel="sponsored noopener"
            title={ad.title}
            className={cn(
                'relative block overflow-hidden rounded bg-surface',
                className,
            )}
        >
            <img
                src={ad.image}
                alt={ad.alt}
                className="size-full object-cover"
            />
            <span className="absolute top-1.5 left-1.5 rounded-sm bg-black/60 px-1.5 py-0.5 text-[10px] text-white">
                IKLAN
            </span>
        </a>
    );
}
