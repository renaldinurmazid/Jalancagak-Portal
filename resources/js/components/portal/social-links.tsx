import { usePage } from '@inertiajs/react';
import { Instagram, Youtube } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { SocialNetwork } from '@/types/portal';

const NETWORKS: Record<SocialNetwork, { name: string; icon: React.ReactNode }> =
    {
        facebook: {
            name: 'Facebook',
            icon: <span className="font-bold">f</span>,
        },
        x: { name: 'X', icon: <span className="font-bold">X</span> },
        instagram: {
            name: 'Instagram',
            icon: <Instagram className="size-[45%]" />,
        },
        youtube: { name: 'YouTube', icon: <Youtube className="size-[45%]" /> },
    };

type Size = 'sm' | 'md' | 'lg';

/** Warna lingkaran selain YouTube. */
type Tone = 'dark' | 'light';

const circleClass = (network: SocialNetwork, size: Size, tone: Tone) =>
    cn(
        'flex cursor-pointer items-center justify-center rounded-full text-xs text-white transition-opacity hover:opacity-80',
        size === 'sm' && 'size-[26px]',
        size === 'md' && 'size-[34px]',
        size === 'lg' && 'size-9',
        tone === 'dark' ? 'bg-brand' : 'bg-brand-light',
        network === 'youtube' && 'bg-flame',
    );

/** Akun resmi dari Pengaturan; yang belum diisi tidak ditampilkan. */
export default function SocialLinks({
    size = 'md',
    tone = 'dark',
}: {
    size?: Size;
    tone?: Tone;
}) {
    const { socials } = usePage().props.portal;

    if (socials.length === 0) {
        return null;
    }

    return (
        <ul className="flex items-center gap-2">
            {socials.map(({ network, url }) => (
                <li key={network}>
                    <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={NETWORKS[network].name}
                        className={circleClass(network, size, tone)}
                    >
                        {NETWORKS[network].icon}
                    </a>
                </li>
            ))}
        </ul>
    );
}

export function ShareButtons({
    size = 'md',
    onSelect,
}: {
    size?: Size;
    onSelect: (network: SocialNetwork) => void;
}) {
    return (
        <ul className="flex items-center gap-2">
            {(Object.keys(NETWORKS) as SocialNetwork[]).map((network) => (
                <li key={network}>
                    <button
                        type="button"
                        aria-label={`Bagikan lewat ${NETWORKS[network].name}`}
                        className={circleClass(network, size, 'dark')}
                        onClick={() => onSelect(network)}
                    >
                        {NETWORKS[network].icon}
                    </button>
                </li>
            ))}
        </ul>
    );
}
