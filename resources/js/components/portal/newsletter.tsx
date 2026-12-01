import { Mail } from 'lucide-react';
import type { FormEvent } from 'react';
import { buttonClass, demoNotice, inputClass } from '@/lib/portal';
import { cn } from '@/lib/utils';

export function NewsletterForm({
    variant = 'card',
}: {
    variant?: 'card' | 'footer';
}) {
    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        event.currentTarget.reset();
        demoNotice('Alamat email belum disimpan.');
    };

    return (
        <form onSubmit={submit} className="space-y-3">
            <label className="relative block">
                <span className="sr-only">Alamat email</span>
                {variant === 'footer' && (
                    <Mail className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-gray-400" />
                )}
                <input
                    type="email"
                    name="email"
                    required
                    placeholder="Alamat email Anda"
                    className={cn(
                        inputClass,
                        variant === 'footer' &&
                            'border-transparent bg-brand-dark pl-10 text-white',
                    )}
                />
            </label>
            <button type="submit" className={cn(buttonClass, 'w-full')}>
                Berlangganan
            </button>
        </form>
    );
}

export function NewsletterCard() {
    return (
        <section className="rounded-md bg-brand p-6 text-white">
            <h2 className="font-heading text-xl font-bold">Jangan Lewatkan</h2>
            <p className="mt-2 mb-4 text-sm leading-6 text-gray-200">
                Dapatkan ringkasan berita pilihan di kotak masuk Anda setiap
                pagi.
            </p>
            <NewsletterForm />
        </section>
    );
}
