import { Instagram, Youtube } from 'lucide-react';
import { cn } from '@/lib/utils';

const networks = [
    { name: 'Facebook', icon: <span className="font-bold">f</span> },
    { name: 'X', icon: <span className="font-bold">X</span> },
    { name: 'Instagram', icon: <Instagram className="size-[45%]" /> },
    { name: 'YouTube', icon: <Youtube className="size-[45%]" /> },
] as const;

export type Network = (typeof networks)[number]['name'];

type Props = {
    size?: 'sm' | 'md' | 'lg';
    /** Warna lingkaran selain YouTube. */
    tone?: 'dark' | 'light';
    /** Bila diisi, ikon menjadi tombol (mis. untuk membagikan artikel). */
    onSelect?: (network: Network) => void;
};

export default function SocialLinks({
    size = 'md',
    tone = 'dark',
    onSelect,
}: Props) {
    return (
        <ul className="flex items-center gap-2">
            {networks.map(({ name, icon }) => {
                const className = cn(
                    'flex cursor-pointer items-center justify-center rounded-full text-xs text-white transition-opacity hover:opacity-80',
                    size === 'sm' && 'size-[26px]',
                    size === 'md' && 'size-[34px]',
                    size === 'lg' && 'size-9',
                    tone === 'dark' ? 'bg-brand' : 'bg-brand-light',
                    name === 'YouTube' && 'bg-flame',
                );

                return (
                    <li key={name}>
                        {onSelect ? (
                            <button
                                type="button"
                                className={className}
                                aria-label={`Bagikan lewat ${name}`}
                                onClick={() => onSelect(name)}
                            >
                                {icon}
                            </button>
                        ) : (
                            // Ganti "#" dengan alamat akun resmi.
                            <a href="#" className={className} aria-label={name}>
                                {icon}
                            </a>
                        )}
                    </li>
                );
            })}
        </ul>
    );
}
