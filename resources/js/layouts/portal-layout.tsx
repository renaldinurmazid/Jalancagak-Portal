import type { ReactNode } from 'react';
import PortalFooter from '@/components/portal/footer';
import PortalHeader from '@/components/portal/header';

/** Portal publik selalu tampil terang, lepas dari tema admin. */
export default function PortalLayout({ children }: { children: ReactNode }) {
    return (
        <div className="flex min-h-screen flex-col bg-white font-portal text-ink [color-scheme:light]">
            <PortalHeader />
            <main className="flex-1">{children}</main>
            <PortalFooter />
        </div>
    );
}
