import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { buttonClass, container } from '@/lib/portal';
import { cn } from '@/lib/utils';
import { home } from '@/routes';

type Props = {
    action: 'confirm' | 'unsubscribe';
    email: string;
    status: 'pending' | 'active' | 'unsubscribed';
    submitUrl: string;
};

function describe({ action, status, email }: Props) {
    if (action === 'confirm') {
        if (status === 'pending') {
            return {
                title: 'Konfirmasi Langganan',
                text: `Aktifkan buletin untuk ${email}.`,
                button: 'Ya, aktifkan',
            };
        }

        return status === 'active'
            ? {
                  title: 'Langganan Aktif',
                  text: `${email} akan menerima buletin kami.`,
              }
            : {
                  title: 'Tautan Tidak Berlaku',
                  text: 'Alamat ini sudah berhenti berlangganan. Daftar lagi lewat formulir buletin.',
              };
    }

    return status === 'unsubscribed'
        ? {
              title: 'Langganan Dihentikan',
              text: `${email} tidak akan menerima buletin lagi.`,
          }
        : {
              title: 'Berhenti Berlangganan',
              text: `Hentikan buletin untuk ${email}.`,
              button: 'Ya, berhenti',
          };
}

export default function Newsletter(props: Props) {
    const [processing, setProcessing] = useState(false);
    const { title, text, button } = describe(props);

    return (
        <>
            <Head title={title} />
            <div className={cn(container, 'py-24 text-center')}>
                <h1 className="font-heading text-3xl font-bold">{title}</h1>
                <p className="mx-auto mt-4 max-w-[520px] text-base leading-7 break-words text-gray-700">
                    {text}
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                    {button && (
                        <button
                            type="button"
                            className={buttonClass}
                            disabled={processing}
                            onClick={() =>
                                router.post(
                                    props.submitUrl,
                                    {},
                                    {
                                        onStart: () => setProcessing(true),
                                        onFinish: () => setProcessing(false),
                                    },
                                )
                            }
                        >
                            {button}
                        </button>
                    )}
                    <Link
                        href={home()}
                        className="inline-flex items-center rounded border border-gray-300 px-7 py-3 text-[13px] font-medium hover:border-flame hover:text-flame"
                    >
                        Kembali ke Beranda
                    </Link>
                </div>
            </div>
        </>
    );
}
