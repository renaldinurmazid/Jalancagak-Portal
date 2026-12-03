import { Head } from '@inertiajs/react';
import { Wrench } from 'lucide-react';

export default function Maintenance({ siteName }: { siteName: string }) {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center bg-white px-6 text-center font-portal text-ink [color-scheme:light]">
            <Head title="Sedang dalam pemeliharaan" />
            <span className="flex size-16 items-center justify-center rounded-full bg-cream text-flame">
                <Wrench className="size-7" />
            </span>
            <h1 className="mt-6 font-heading text-3xl font-bold">
                Sedang dalam pemeliharaan
            </h1>
            <p className="mt-3 max-w-[480px] text-base leading-7 text-gray-700">
                {siteName} sementara tidak dapat diakses. Silakan kembali lagi
                beberapa saat lagi.
            </p>
        </main>
    );
}
