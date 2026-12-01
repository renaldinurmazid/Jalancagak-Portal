import { Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';
import { Fragment } from 'react';
import { container } from '@/lib/portal';
import { home } from '@/routes';

export type Crumb = { label: string; href?: string };

export function Breadcrumb({ items }: { items: Crumb[] }) {
    return (
        <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs text-gray-500"
        >
            <Link href={home()} className="hover:text-flame">
                Beranda
            </Link>
            {items.map((item, index) => (
                <Fragment key={item.label}>
                    <ChevronRight className="size-3" />
                    {item.href ? (
                        <Link href={item.href} className="hover:text-flame">
                            {item.label}
                        </Link>
                    ) : (
                        <span
                            className={
                                index === items.length - 1 ? 'text-flame' : ''
                            }
                        >
                            {item.label}
                        </span>
                    )}
                </Fragment>
            ))}
        </nav>
    );
}

type Props = {
    title: string;
    description: string;
    breadcrumb?: string;
};

export default function PageHero({ title, description, breadcrumb }: Props) {
    return (
        <div className="mt-2 bg-surface py-9">
            <div className={container}>
                <Breadcrumb items={[{ label: breadcrumb ?? title }]} />
                <h1 className="mt-3 font-heading text-3xl font-bold break-words sm:text-[40px] sm:leading-tight">
                    {title}
                </h1>
                <p className="mt-2 text-sm text-gray-700">{description}</p>
            </div>
        </div>
    );
}
