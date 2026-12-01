import { Head, Link } from '@inertiajs/react';
import { ArrowRight, MapPin, Newspaper, ShieldCheck, Zap } from 'lucide-react';
import PageHero from '@/components/portal/page-hero';
import SectionHeading from '@/components/portal/section-heading';
import { buttonClass, container } from '@/lib/portal';
import { cn } from '@/lib/utils';
import { contact } from '@/routes/pages';

const MISSIONS = [
    'Menyajikan fakta yang terverifikasi dan berimbang.',
    'Memberi ruang bagi cerita dari seluruh daerah Jawa Barat.',
    'Membangun literasi digital pembaca.',
];

// Angka "20XX" dan "00" mengikuti desain; isi dengan data sebenarnya.
const STATS = [
    { value: '20XX', label: 'Tahun berdiri' },
    { value: '00', label: 'Jurnalis dan editor' },
    { value: '27', label: 'Kabupaten/kota di Jawa Barat' },
    { value: '00 rb', label: 'Pembaca bulanan' },
];

const VALUES = [
    {
        icon: ShieldCheck,
        title: 'Akurat & Terpercaya',
        text: 'Fakta diperiksa ke sumber yang jelas sebelum dipublikasikan.',
    },
    {
        icon: Zap,
        title: 'Cepat & Aktual',
        text: 'Informasi terkini disampaikan segera setelah terverifikasi.',
    },
    {
        icon: MapPin,
        title: 'Lokal & Dekat',
        text: 'Kami meliput hal yang berdampak langsung pada warga Jawa Barat.',
    },
    {
        icon: Newspaper,
        title: 'Informatif & Relevan',
        text: 'Berita disusun jernih agar mudah dipahami dan berguna.',
    },
];

export default function About() {
    return (
        <>
            <Head title="Tentang Kami" />
            <PageHero
                title="Tentang Kami"
                description="Mengenal jalancagak.com: arah, karakter, dan nilai yang kami pegang."
            />

            <div className={cn(container, 'py-10')}>
                <img
                    src="/assets/images/dummy/kantor.webp"
                    alt="Ilustrasi ruang redaksi"
                    className="aspect-[1190/420] min-h-[200px] w-full rounded-lg object-cover"
                />
                <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_492px] lg:gap-12">
                    <section>
                        <h2 className="font-heading text-[28px] font-bold">
                            Siapa Kami
                        </h2>
                        <div className="mt-4 space-y-4 text-base leading-7 text-gray-700">
                            <p>
                                jalancagak.com adalah portal berita yang
                                menyajikan informasi terkini seputar Jawa Barat,
                                dengan cepat, akurat dan terpercaya.
                            </p>
                            <p>
                                Setiap laporan melewati proses verifikasi dan
                                penyuntingan. Ketika terjadi kekeliruan, kami
                                memperbaikinya secara terbuka dan menyediakan
                                ruang hak jawab.
                            </p>
                        </div>
                        <p className="mt-4 font-heading text-xl font-bold text-flame">
                            Berita Jawa Barat, Lebih Dekat
                        </p>
                    </section>
                    <div className="space-y-4">
                        <section className="rounded-xl bg-flame p-6 text-white">
                            <h2 className="font-heading text-xl font-bold">
                                Visi
                            </h2>
                            <p className="mt-2 text-sm leading-6">
                                Menjadi rujukan berita Jawa Barat yang tepercaya
                                dan dekat dengan pembacanya.
                            </p>
                        </section>
                        <section className="rounded-xl bg-brand p-6 text-white">
                            <h2 className="font-heading text-xl font-bold">
                                Misi
                            </h2>
                            <ul className="mt-2 list-disc space-y-2 pl-4 text-sm leading-6">
                                {MISSIONS.map((mission) => (
                                    <li key={mission}>{mission}</li>
                                ))}
                            </ul>
                        </section>
                    </div>
                </div>
            </div>

            <dl
                className={cn(
                    'grid grid-cols-2 gap-8 bg-surface px-4 py-11 text-center lg:grid-cols-4 lg:px-[max(1rem,calc((100%-1200px)/2))]',
                )}
            >
                {STATS.map((stat) => (
                    <div key={stat.label} className="flex flex-col-reverse">
                        <dt className="mt-1 text-sm text-gray-600">
                            {stat.label}
                        </dt>
                        <dd className="font-heading text-[40px] font-bold text-brand">
                            {stat.value}
                        </dd>
                    </div>
                ))}
            </dl>

            <div className={cn(container, 'py-12')}>
                <SectionHeading>Karakter Kami</SectionHeading>
                <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {VALUES.map(({ icon: Icon, title, text }) => (
                        <article
                            key={title}
                            className="rounded-md border border-gray-200 p-7"
                        >
                            <span className="flex size-14 items-center justify-center rounded-full bg-cream text-flame">
                                <Icon className="size-6" />
                            </span>
                            <h3 className="mt-4 font-heading text-base font-bold">
                                {title}
                            </h3>
                            <p className="mt-3 text-sm leading-6 text-gray-600">
                                {text}
                            </p>
                        </article>
                    ))}
                </div>

                <section className="mt-16 flex flex-wrap items-center justify-between gap-6 rounded-lg bg-gradient-to-r from-brand-dark to-brand-light p-8 text-white sm:px-11">
                    <div>
                        <h2 className="font-heading text-2xl font-bold sm:text-[28px]">
                            Punya informasi untuk redaksi?
                        </h2>
                        <p className="mt-1 text-sm">
                            Kirim cerita, siaran pers, atau koreksi melalui
                            halaman kontak kami.
                        </p>
                    </div>
                    <Link href={contact()} className={buttonClass}>
                        Hubungi Kami <ArrowRight className="size-4" />
                    </Link>
                </section>
            </div>
        </>
    );
}
