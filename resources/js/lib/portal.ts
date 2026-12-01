import { toast } from 'sonner';

/** Lebar konten portal: 1200px ditambah jarak tepi. */
export const container = 'mx-auto w-full max-w-[1232px] px-4';

export const buttonClass =
    'inline-flex cursor-pointer items-center justify-center gap-2 rounded bg-flame px-7 py-3 text-[13px] font-medium text-white transition-colors hover:bg-flame-dark';

export const inputClass =
    'w-full rounded border border-gray-300 bg-white px-4 py-3 text-sm text-ink placeholder:text-gray-400 focus:border-flame focus:ring-2 focus:ring-flame/20 focus:outline-none';

/** Pemberitahuan untuk fitur yang belum tersambung ke backend. */
export function demoNotice(message: string): void {
    toast.info('Mode demo', { description: message });
}
