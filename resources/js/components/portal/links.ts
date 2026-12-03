import { usePage } from '@inertiajs/react';
import { home } from '@/routes';
import { photos, videos } from '@/routes/gallery';
import { category, latest } from '@/routes/news';

/** Jumlah rubrik di bilah navigasi dan di footer; sisanya ada di menu samping. */
const NAV_CATEGORIES = 4;
const FOOTER_CATEGORIES = 6;

/** Tautan navigasi dari rubrik dan halaman yang diatur di CMS. */
export function usePortalLinks() {
    const { categories, pages } = usePage().props.portal;
    const categoryLinks = categories.map((item) => ({
        key: item.slug,
        label: item.name,
        href: category.url(item.slug),
    }));

    return {
        mainLinks: [
            { key: 'home', label: 'Beranda', href: home.url() },
            ...categoryLinks.slice(0, NAV_CATEGORIES),
            { key: 'foto', label: 'Foto', href: photos.url() },
            { key: 'video', label: 'Video', href: videos.url() },
        ],
        categoryLinks,
        footerCategoryLinks: categoryLinks.slice(0, FOOTER_CATEGORIES),
        infoLinks: pages,
        bottomLinks: [
            { label: 'Berita Terbaru', href: latest.url() },
            { label: 'Galeri Foto', href: photos.url() },
            { label: 'Galeri Video', href: videos.url() },
        ],
    };
}
