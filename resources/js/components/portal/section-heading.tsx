import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Props = {
    children: ReactNode;
    action?: ReactNode;
    inverted?: boolean;
    className?: string;
};

export default function SectionHeading({
    children,
    action,
    inverted = false,
    className,
}: Props) {
    return (
        <div
            className={cn(
                'flex min-h-[50px] items-center justify-between gap-4 border-b pb-3',
                inverted ? 'border-white/15' : 'border-gray-200',
                className,
            )}
        >
            <h2
                className={cn(
                    'flex items-center gap-3 font-heading text-xl font-bold',
                    inverted ? 'text-white' : 'text-ink',
                )}
            >
                <span className="h-[22px] w-[5px] rounded-full bg-flame" />
                {children}
            </h2>
            {action}
        </div>
    );
}
