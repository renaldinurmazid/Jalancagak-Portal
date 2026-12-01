import { Head, Link } from '@inertiajs/react';
import { Clock, Mail, MapPin, Smartphone } from 'lucide-react';
import type { FormEvent } from 'react';
import PageHero from '@/components/portal/page-hero';
import SocialLinks from '@/components/portal/social-links';
import { buttonClass, container, demoNotice, inputClass } from '@/lib/portal';
import { cn } from '@/lib/utils';
import { privacy } from '@/routes/pages';

const CHANNELS = [
    {
        icon: MapPin,
        title: 'Alamat Redaksi',
        lines: ['Jl. Contoh Raya No. 10, Jalancagak, Subang, Jawa Barat'],
    },
    {
        icon: Mail,
        title: 'Email',
        lines: ['redaksi@jalancagak.com', 'iklan@jalancagak.com'],
    },
    { icon: Smartphone, title: 'Telepon', lines: ['(0260) 0000 1234'] },
    {
        icon: Clock,
        title: 'Jam Layanan',
        lines: ['Senin–Jumat, 09.00–17.00 WIB'],
    },
];

const SUBJECTS = [
    'Informasi liputan',
    'Hak jawab atau koreksi',
    'Pemasangan iklan',
    'Kerja sama',
];

export default function Contact() {
    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        event.currentTarget.reset();
        demoNotice('Pesan belum dikirim ke redaksi.');
    };

    return (
        <>
            <Head title="Kontak Kami" />
            <PageHero
                title="Kontak Kami"
                description="Hubungi redaksi untuk informasi liputan, hak jawab, koreksi, atau kerja sama."
            />

            <div
                className={cn(
                    container,
                    'grid gap-8 py-10 lg:grid-cols-[420px_minmax(0,1fr)]',
                )}
            >
                <div className="space-y-4">
                    {CHANNELS.map(({ icon: Icon, title, lines }) => (
                        <section
                            key={title}
                            className="flex gap-4 rounded-md border border-gray-200 p-5"
                        >
                            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-cream text-flame">
                                <Icon className="size-5" />
                            </span>
                            <div>
                                <h2 className="font-heading text-base font-bold">
                                    {title}
                                </h2>
                                {lines.map((line) => (
                                    <p
                                        key={line}
                                        className="mt-1 text-sm leading-6 break-words text-gray-700"
                                    >
                                        {line}
                                    </p>
                                ))}
                            </div>
                        </section>
                    ))}
                    <div className="flex items-center justify-between gap-4 px-1 pt-3">
                        <p className="font-heading text-base font-bold">
                            Ikuti kami
                        </p>
                        <SocialLinks size="lg" />
                    </div>
                </div>

                <form
                    onSubmit={submit}
                    className="self-start rounded-md bg-surface p-6 sm:p-8"
                >
                    <h2 className="font-heading text-[28px] font-bold">
                        Kirim Pesan
                    </h2>
                    <p className="mt-2 text-sm text-gray-700">
                        Isi formulir berikut. Kami membalas pada hari kerja.
                    </p>
                    <div className="mt-5 grid gap-5 text-sm sm:grid-cols-2">
                        <label>
                            Nama Lengkap
                            <input
                                name="name"
                                required
                                placeholder="Tulis nama Anda"
                                className={cn(inputClass, 'mt-2')}
                            />
                        </label>
                        <label>
                            Alamat Email
                            <input
                                type="email"
                                name="email"
                                required
                                placeholder="nama@contoh.id"
                                className={cn(inputClass, 'mt-2')}
                            />
                        </label>
                        <label>
                            Nomor Telepon
                            <input
                                type="tel"
                                name="phone"
                                placeholder="08xx xxxx xxxx"
                                className={cn(inputClass, 'mt-2')}
                            />
                        </label>
                        <label>
                            Subjek
                            <select
                                name="subject"
                                required
                                defaultValue=""
                                className={cn(inputClass, 'mt-2')}
                            >
                                <option value="" disabled>
                                    Pilih keperluan Anda
                                </option>
                                {SUBJECTS.map((subject) => (
                                    <option key={subject}>{subject}</option>
                                ))}
                            </select>
                        </label>
                        <label className="sm:col-span-2">
                            Pesan
                            <textarea
                                name="message"
                                required
                                rows={5}
                                placeholder="Tulis pesan Anda di sini"
                                className={cn(inputClass, 'mt-2')}
                            />
                        </label>
                    </div>
                    <label className="mt-4 flex items-start gap-2.5 text-[13px]">
                        <input
                            type="checkbox"
                            name="consent"
                            required
                            className="mt-0.5 size-4 accent-flame"
                        />
                        <span>
                            Saya menyetujui data ini diproses sesuai{' '}
                            <Link href={privacy()} className="underline">
                                Kebijakan Privasi
                            </Link>
                            .
                        </span>
                    </label>
                    <button type="submit" className={cn(buttonClass, 'mt-4')}>
                        Kirim Pesan
                    </button>
                </form>
            </div>

            {/* Peta ilustrasi; ganti dengan peta asli bila alamat sudah pasti. */}
            <div className={cn(container, 'pb-10')}>
                <div className="relative h-80 overflow-hidden rounded-xl bg-[#ebf1ee]">
                    <div className="grid grid-cols-3 gap-x-11 gap-y-6 p-10 md:grid-cols-6">
                        {Array.from({ length: 18 }, (_, i) => (
                            <span
                                key={i}
                                className="h-[76px] rounded bg-[#dce6e0]"
                            />
                        ))}
                    </div>
                    <span className="absolute inset-x-0 top-[206px] h-[18px] bg-white" />
                    <span className="absolute inset-y-0 left-1/2 w-[18px] -translate-x-1/2 bg-white" />
                    <div className="absolute top-24 left-1/2 flex w-max -translate-x-1/3 flex-col items-center">
                        <div className="rounded bg-white px-4 py-2.5 text-center shadow-lg">
                            <p className="font-heading text-sm font-bold">
                                Kantor Redaksi jalancagak.com
                            </p>
                            <p className="text-xs text-gray-500">
                                Jalancagak, Subang
                            </p>
                        </div>
                        <span className="mt-2 flex size-11 items-center justify-center rounded-full bg-flame text-white">
                            <MapPin className="size-5" />
                        </span>
                    </div>
                </div>
            </div>
        </>
    );
}
