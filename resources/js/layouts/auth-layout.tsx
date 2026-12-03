import { Link } from '@inertiajs/react';
import { home } from '@/routes';

/** Halaman masuk dan pemulihan akun: panel merek di kiri, formulir di kanan. */
export default function AuthLayout({
    title = '',
    description = '',
    children,
}: {
    title?: string;
    description?: string;
    children: React.ReactNode;
}) {
    const year = new Date().getFullYear();

    return (
        <div className="grid min-h-svh lg:grid-cols-[4fr_5fr]">
            <aside
                className="hidden flex-col justify-between p-[72px] pt-16 pb-16 text-white lg:flex"
                style={{
                    background:
                        'repeating-linear-gradient(120deg, transparent 0 70px, rgb(255 255 255 / 0.035) 70px 140px), linear-gradient(150deg, #172a1f, #234734 45%, #3c6e4f)',
                }}
            >
                <Link href={home()} className="self-start">
                    <img
                        src="/assets/images/jalancagak-logo-compact-white.svg"
                        alt="jalancagak.com"
                        className="h-[52px]"
                    />
                </Link>
                <div className="max-w-md">
                    <p className="font-heading text-[40px] leading-[50px] font-bold">
                        Berita Jawa Barat,
                        <br />
                        Lebih Dekat
                    </p>
                    <p className="mt-5 text-base leading-7 text-white/85">
                        Kelola berita, media, dan interaksi pembaca
                        jalancagak.com dari satu dasbor.
                    </p>
                    <span className="mt-6 block h-[5px] w-16 rounded-full bg-flame" />
                </div>
                <p className="text-[13px] text-white/75">
                    Akurat & Terpercaya · Cepat & Aktual · Lokal & Dekat
                </p>
            </aside>
            <main className="flex flex-col items-center justify-center bg-background p-6">
                <div className="w-full max-w-[400px]">
                    <Link
                        href={home()}
                        className="mb-10 inline-block lg:hidden"
                    >
                        <img
                            src="/assets/images/jalancagak-logo-compact.svg"
                            alt="jalancagak.com"
                            className="h-10 dark:hidden"
                        />
                        <img
                            src="/assets/images/jalancagak-logo-compact-white.svg"
                            alt="jalancagak.com"
                            className="hidden h-10 dark:block"
                        />
                    </Link>
                    <h1 className="font-heading text-[28px] leading-9 font-bold">
                        {title}
                    </h1>
                    <p className="mt-3 mb-8 text-sm text-muted-foreground">
                        {description}
                    </p>
                    {children}
                    <p className="mt-5 text-center text-xs text-muted-foreground">
                        © {year} jalancagak.com
                    </p>
                </div>
            </main>
        </div>
    );
}
