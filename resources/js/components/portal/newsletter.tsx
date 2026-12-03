import { useForm, usePage } from '@inertiajs/react';
import { Mail } from 'lucide-react';
import type { FormEvent } from 'react';
import { FieldError, Honeypot } from '@/components/portal/form';
import { buttonClass, inputClass } from '@/lib/portal';
import { cn } from '@/lib/utils';
import { store } from '@/routes/newsletter';

/** Halaman asal pendaftaran, untuk laporan di CMS. */
export type NewsletterSource = 'beranda' | 'footer' | 'detail' | 'daftar';

export function NewsletterForm({
    variant = 'card',
    source,
}: {
    variant?: 'card' | 'footer';
    source: NewsletterSource;
}) {
    const form = useForm({ email: '', source, website: '' });
    const errors = form.errors as Record<string, string | undefined>;

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post(store.url(), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => form.reset(),
        });
    };

    return (
        <form onSubmit={submit} className="space-y-3">
            <Honeypot
                value={form.data.website}
                onChange={(event) =>
                    form.setData('website', event.target.value)
                }
            />
            <label className="relative block">
                <span className="sr-only">Alamat email</span>
                {variant === 'footer' && (
                    <Mail className="absolute top-[22px] left-3.5 size-4 -translate-y-1/2 text-gray-400" />
                )}
                <input
                    type="email"
                    name="email"
                    required
                    value={form.data.email}
                    onChange={(event) =>
                        form.setData('email', event.target.value)
                    }
                    placeholder="Alamat email Anda"
                    className={cn(
                        inputClass,
                        variant === 'footer' &&
                            'border-transparent bg-brand-dark pl-10 text-white',
                    )}
                />
                <FieldError message={errors.email ?? errors.form} />
            </label>
            <button
                type="submit"
                disabled={form.processing}
                className={cn(buttonClass, 'w-full')}
            >
                Berlangganan
            </button>
        </form>
    );
}

export function NewsletterCard({ source }: { source: NewsletterSource }) {
    if (!usePage().props.portal.newsletterForm) {
        return null;
    }

    return (
        <section className="rounded-md bg-brand p-6 text-white">
            <h2 className="font-heading text-xl font-bold">Jangan Lewatkan</h2>
            <p className="mt-2 mb-4 text-sm leading-6 text-gray-200">
                Dapatkan ringkasan berita pilihan di kotak masuk Anda setiap
                pagi.
            </p>
            <NewsletterForm source={source} />
        </section>
    );
}
