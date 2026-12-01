import { cn } from '@/lib/utils';

export const chipClass = (active: boolean) =>
    cn(
        'block cursor-pointer rounded-full border px-4 py-2 text-[13px] transition-colors',
        active
            ? 'border-flame bg-flame text-white'
            : 'border-gray-200 hover:border-flame hover:text-flame',
    );
