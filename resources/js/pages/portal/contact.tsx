import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Clock, Mail, MapPin, Smartphone } from 'lucide-react';
import type { ChangeEvent, FormEvent } from 'react';
import { FieldError, Honeypot } from '@/components/portal/form';
import PageHero from '@/components/portal/page-hero';
import SocialLinks from '@/components/portal/social-links';
import { buttonClass, container, inputClass } from '@/lib/portal';
import { cn } from '@/lib/utils';
import { store } from '@/routes/contact';
import { privacy } from '@/routes/pages';
import type { Contact, PageIntro } from '@/types/portal';

type Props = {
    page: PageIntro;
    contact: Contact;
    subjects: string[];
};

export default function ContactPage({ page, contact, subjects }: Props) {
    const { site, socials } = usePage().props.portal;
    const channels = [
        { icon: MapPin, title: 'Alamat Redaksi', lines: [contact.address] },
        { icon: Mail, title: 'Email', lines: contact.emails },
        { icon: Smartphone, title: 'Telepon', lines: [contact.phone] },
        { icon: Clock, title: 'Jam Layanan', lines: [contact.hours] },
    ].filter((channel) => channel.lines.some(Boolean));
    const form = useForm({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
        consent: false,
        website: '',
    });
    const errors = form.errors as Record<string, string | undefined>;
    const bind = (
        name: 'name' | 'email' | 'phone' | 'subject' | 'message',
    ) => ({
        name,
        value: form.data[name],
        onChange: (
            event: ChangeEvent<
                HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
            >,
        ) => form.setData(name, event.target.value),
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post(store.url(), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => form.reset(),
        });
    };

    return (
        <>
            <Head title={page.title} />
            <PageHero title={page.title} description={page.description} />

            <div
                className={cn(
                    container,
                    'grid gap-8 py-10 lg:grid-cols-[420px_minmax(0,1fr)]',
                )}
            >
                <div className="space-y-4">
                    {channels.map(({ icon: Icon, title, lines }) => (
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
                    {socials.length > 0 && (
                        <div className="flex items-center justify-between gap-4 px-1 pt-3">
                            <p className="font-heading text-base font-bold">
                                Ikuti kami
                            </p>
                            <SocialLinks size="lg" />
                        </div>
                    )}
                </div>

                <form
                    onSubmit={submit}
                    className="self-start rounded-md bg-surface p-6 sm:p-8"
                >
                    <h2 className="font-heading text-[28px] font-bold">
                        Kirim Pesan
                    </h2>
                    {page.html ? (
                        <div
                            className="mt-2 space-y-2 text-sm text-gray-700 [&_a]:underline"
                            dangerouslySetInnerHTML={{ __html: page.html }}
                        />
                    ) : (
                        <p className="mt-2 text-sm text-gray-700">
                            Isi formulir berikut. Kami membalas pada hari kerja.
                        </p>
                    )}
                    <FieldError message={errors.form} />
                    <Honeypot
                        value={form.data.website}
                        onChange={(event) =>
                            form.setData('website', event.target.value)
                        }
                    />
                    <div className="mt-5 grid gap-5 text-sm sm:grid-cols-2">
                        <label>
                            Nama Lengkap
                            <input
                                {...bind('name')}
                                required
                                maxLength={100}
                                placeholder="Tulis nama Anda"
                                className={cn(inputClass, 'mt-2')}
                            />
                            <FieldError message={errors.name} />
                        </label>
                        <label>
                            Alamat Email
                            <input
                                {...bind('email')}
                                type="email"
                                required
                                placeholder="nama@contoh.id"
                                className={cn(inputClass, 'mt-2')}
                            />
                            <FieldError message={errors.email} />
                        </label>
                        <label>
                            Nomor Telepon
                            <input
                                {...bind('phone')}
                                type="tel"
                                maxLength={30}
                                placeholder="08xx xxxx xxxx"
                                className={cn(inputClass, 'mt-2')}
                            />
                            <FieldError message={errors.phone} />
                        </label>
                        <label>
                            Subjek
                            <select
                                {...bind('subject')}
                                required
                                className={cn(inputClass, 'mt-2')}
                            >
                                <option value="" disabled>
                                    Pilih keperluan Anda
                                </option>
                                {subjects.map((subject) => (
                                    <option key={subject}>{subject}</option>
                                ))}
                            </select>
                            <FieldError message={errors.subject} />
                        </label>
                        <label className="sm:col-span-2">
                            Pesan
                            <textarea
                                {...bind('message')}
                                required
                                rows={5}
                                maxLength={5000}
                                placeholder="Tulis pesan Anda di sini"
                                className={cn(inputClass, 'mt-2')}
                            />
                            <FieldError message={errors.message} />
                        </label>
                    </div>
                    <label className="mt-4 flex items-start gap-2.5 text-[13px]">
                        <input
                            type="checkbox"
                            name="consent"
                            required
                            checked={form.data.consent}
                            onChange={(event) =>
                                form.setData('consent', event.target.checked)
                            }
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
                    <FieldError message={errors.consent} />
                    <button
                        type="submit"
                        disabled={form.processing}
                        className={cn(buttonClass, 'mt-4')}
                    >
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
                                Kantor Redaksi {site.name}
                            </p>
                            <p className="max-w-[320px] text-xs text-gray-500">
                                {contact.address}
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
