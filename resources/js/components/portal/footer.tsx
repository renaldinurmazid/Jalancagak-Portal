import { Link, usePage } from '@inertiajs/react';
import { usePortalLinks } from '@/components/portal/links';
import { NewsletterForm } from '@/components/portal/newsletter';
import SocialLinks from '@/components/portal/social-links';
import { container } from '@/lib/portal';

const headingClass = 'mb-4 font-heading text-base font-bold';

export default function PortalFooter() {
    const { year, site, logo, newsletterForm } = usePage().props.portal;
    const { footerCategoryLinks, infoLinks, bottomLinks } = usePortalLinks();
    const columns = [
        { title: 'Kategori', links: footerCategoryLinks },
        { title: 'Informasi', links: infoLinks },
    ];

    return (
        <footer className="bg-brand pt-14 text-white">
            <div className={container}>
                <div className="grid gap-10 pb-10 sm:grid-cols-2 lg:grid-cols-[1.45fr_1fr_1fr_1.17fr]">
                    <div>
                        <img
                            src={logo.dark}
                            alt={site.name}
                            width={328}
                            height={58}
                            className="h-[52px] w-auto"
                        />
                        <p className="mt-5 mb-6 max-w-[340px] text-sm leading-6 text-gray-300">
                            {site.description}
                        </p>
                        <SocialLinks tone="light" />
                    </div>
                    {columns.map((column) => (
                        <nav key={column.title} aria-label={column.title}>
                            <h2 className={headingClass}>{column.title}</h2>
                            <ul className="space-y-3.5">
                                {column.links.map((link) => (
                                    <li key={link.label}>
                                        <Link
                                            href={link.href}
                                            className="text-sm text-gray-300 hover:text-flame"
                                        >
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </nav>
                    ))}
                    {newsletterForm && (
                        <div>
                            <h2 className={headingClass}>Buletin Harian</h2>
                            <p className="mb-4 text-sm leading-6 text-gray-300">
                                Ringkasan berita Jawa Barat, dikirim setiap
                                pagi.
                            </p>
                            <NewsletterForm variant="footer" source="footer" />
                        </div>
                    )}
                </div>
                <div className="flex flex-col gap-4 border-t border-white/15 py-8 text-[13px] text-gray-400 sm:flex-row sm:items-center sm:justify-between">
                    <p>
                        © {year} {site.name}. Seluruh hak cipta dilindungi.
                    </p>
                    <ul className="flex flex-wrap gap-6">
                        {bottomLinks.map((link) => (
                            <li key={link.label}>
                                <Link
                                    href={link.href}
                                    className="text-gray-300 hover:text-flame"
                                >
                                    {link.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </footer>
    );
}
