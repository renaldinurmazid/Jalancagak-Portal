import { toast } from 'sonner';
import type { SocialNetwork } from '@/types/portal';

/** Membagikan halaman yang sedang dibuka. */
export function share(network: SocialNetwork, title: string): void {
    const url = window.location.href;
    const targets: Partial<Record<SocialNetwork, string>> = {
        facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
        x: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
    };
    const target = targets[network];

    if (target) {
        window.open(target, '_blank', 'noopener,noreferrer');

        return;
    }

    // Instagram dan YouTube tidak punya tautan berbagi, jadi salin alamatnya.
    if (!navigator.clipboard) {
        toast.error('Peramban tidak mengizinkan penyalinan tautan.');

        return;
    }

    navigator.clipboard.writeText(url).then(
        () => toast.success('Tautan disalin.'),
        () => toast.error('Tautan gagal disalin.'),
    );
}
