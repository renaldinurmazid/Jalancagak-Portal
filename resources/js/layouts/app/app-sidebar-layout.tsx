import { Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';
import { Fragment } from 'react';
import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import CmsTopbar from '@/components/cms/topbar';
import { toUrl } from '@/lib/utils';
import type { AppLayoutProps, BreadcrumbItem } from '@/types';

/** Judul halaman di kiri, jejak navigasi di kanan. */
function PageTitle({ breadcrumbs }: { breadcrumbs: BreadcrumbItem[] }) {
    const current = breadcrumbs.at(-1);

    if (!current) {
        return null;
    }

    return (
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-6 md:px-7">
            <h1 className="font-heading text-lg font-bold">{current.title}</h1>
            <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-2 text-[13px] text-muted-foreground"
            >
                {breadcrumbs.map((item, index) => (
                    <Fragment key={item.title + index}>
                        {index > 0 && <ChevronRight className="size-3.5" />}
                        {index === breadcrumbs.length - 1 ? (
                            <span className="text-foreground">
                                {item.title}
                            </span>
                        ) : toUrl(item.href) === '' ? (
                            <span>{item.title}</span>
                        ) : (
                            <Link
                                href={item.href}
                                className="hover:text-foreground"
                            >
                                {item.title}
                            </Link>
                        )}
                    </Fragment>
                ))}
            </nav>
        </div>
    );
}

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
}: AppLayoutProps) {
    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent
                variant="sidebar"
                className="min-w-0 overflow-x-clip bg-muted"
            >
                <CmsTopbar />
                <PageTitle breadcrumbs={breadcrumbs} />
                {children}
            </AppContent>
        </AppShell>
    );
}
