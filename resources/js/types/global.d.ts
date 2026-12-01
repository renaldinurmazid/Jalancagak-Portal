import type { Auth } from '@/types/auth';
import type { PortalShared } from '@/types/portal';

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            sidebarOpen: boolean;
            portal: PortalShared;
            [key: string]: unknown;
        };
    }
}
