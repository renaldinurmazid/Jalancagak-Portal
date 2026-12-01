import { home } from '@/routes';
import { photos, videos } from '@/routes/gallery';
import { category, latest } from '@/routes/news';
import {
    about,
    contact,
    disclaimer,
    editorial,
    guidelines,
    privacy,
} from '@/routes/pages';

export const mainLinks = [
    { key: 'home', label: 'Beranda', href: home() },
    { key: 'jawa-barat', label: 'Jawa Barat', href: category('jawa-barat') },
    { key: 'nasional', label: 'Nasional', href: category('nasional') },
    { key: 'ekonomi', label: 'Ekonomi', href: category('ekonomi') },
    { key: 'olahraga', label: 'Olahraga', href: category('olahraga') },
    { key: 'foto', label: 'Foto', href: photos() },
    { key: 'video', label: 'Video', href: videos() },
];

export const categoryLinks = [
    { label: 'Jawa Barat', href: category('jawa-barat') },
    { label: 'Nasional', href: category('nasional') },
    { label: 'Ekonomi', href: category('ekonomi') },
    { label: 'Olahraga', href: category('olahraga') },
    { label: 'Teknologi', href: category('teknologi') },
    { label: 'Wisata', href: category('wisata') },
];

export const infoLinks = [
    { label: 'Tentang Kami', href: about() },
    { label: 'Redaksi', href: editorial() },
    { label: 'Kontak Kami', href: contact() },
    { label: 'Pedoman Media Siber', href: guidelines() },
    { label: 'Disclaimer', href: disclaimer() },
    { label: 'Kebijakan Privasi', href: privacy() },
];

export const bottomLinks = [
    { label: 'Berita Terbaru', href: latest() },
    { label: 'Galeri Foto', href: photos() },
    { label: 'Galeri Video', href: videos() },
];
