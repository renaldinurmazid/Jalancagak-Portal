import {
    CircleUser,
    Eye,
    FileText,
    Image,
    Images,
    Link2,
    Lock,
    Mail,
    MapPin,
    Megaphone,
    MessageSquare,
    Newspaper,
    PenLine,
    Plus,
    Radio,
    Search,
    Send,
    Settings,
    Tag,
    Tags,
    TrendingUp,
    UserCog,
    Users,
    Video,
    X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export const controlClass =
    'h-[42px] w-full rounded-md border border-input bg-background px-3.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/25 disabled:opacity-60 aria-invalid:border-destructive';

/** Ikon yang namanya dikirim dari server. */
export const ICONS: Record<string, LucideIcon> = {
    ad: Megaphone,
    album: Images,
    article: Newspaper,
    category: Tags,
    close: X,
    comment: MessageSquare,
    edit: PenLine,
    eye: Eye,
    link: Link2,
    lock: Lock,
    media: Image,
    message: Mail,
    page: FileText,
    plus: Plus,
    region: MapPin,
    search: Search,
    send: Send,
    setting: Settings,
    subscriber: Users,
    tag: Tag,
    team: Users,
    ticker: Radio,
    trend: TrendingUp,
    user: UserCog,
    video: Video,
};

export const icon = (name: string): LucideIcon => ICONS[name] ?? CircleUser;

export const formatNumber = (value: number): string =>
    value.toLocaleString('id-ID');

/** Ringkas untuk sumbu dan daftar, mis. 12,4 rb. */
export const formatCompact = (value: number): string =>
    value < 1000
        ? formatNumber(value)
        : `${(value / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} rb`;

export const formatBytes = (bytes: number): string =>
    bytes < 1024 * 1024
        ? `${Math.max(1, Math.round(bytes / 1024))} KB`
        : `${(bytes / 1024 / 1024).toLocaleString('id-ID', { maximumFractionDigits: 1 })} MB`;

const AVATAR_TONES = [
    'tone-success',
    'tone-warning',
    'tone-info',
    'tone-purple',
] as const;

export const avatarTone = (seed: number): string =>
    AVATAR_TONES[seed % AVATAR_TONES.length];
