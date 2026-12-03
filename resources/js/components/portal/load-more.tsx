import { router } from '@inertiajs/react';
import { useState } from 'react';
import { buttonClass } from '@/lib/portal';

/**
 * Meminta daftar yang lebih panjang dari server lewat ?tampil=, tanpa
 * mengubah posisi gulir. `only` berisi nama prop yang perlu dimuat ulang.
 */
export default function LoadMore({
    next,
    only,
}: {
    next: number | null;
    only: string[];
}) {
    const [loading, setLoading] = useState(false);

    if (next === null) {
        return null;
    }

    const load = () => {
        const url = new URL(window.location.href);
        url.searchParams.set('tampil', String(next));

        router.get(
            url.pathname + url.search,
            {},
            {
                only: [...only, 'nextShown'],
                preserveState: true,
                preserveScroll: true,
                replace: true,
                onStart: () => setLoading(true),
                onFinish: () => setLoading(false),
            },
        );
    };

    return (
        <div className="mt-10 text-center">
            <button
                type="button"
                className={buttonClass}
                disabled={loading}
                onClick={load}
            >
                Muat Lebih Banyak
            </button>
        </div>
    );
}
