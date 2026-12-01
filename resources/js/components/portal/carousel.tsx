import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Children, useRef } from 'react';
import type { ReactNode } from 'react';
import SectionHeading from '@/components/portal/section-heading';
import { cn } from '@/lib/utils';

type Props = {
    title: string;
    children: ReactNode;
    /** Kelas lebar tiap item. */
    itemClassName: string;
};

export default function Carousel({ title, children, itemClassName }: Props) {
    const track = useRef<HTMLUListElement>(null);

    const scroll = (direction: -1 | 1) => {
        const element = track.current;

        element?.scrollBy({
            left: direction * element.clientWidth,
            behavior: 'smooth',
        });
    };

    const buttonClass =
        'flex size-[30px] cursor-pointer items-center justify-center rounded border border-gray-200 bg-white hover:border-flame hover:text-flame';

    return (
        <section>
            <SectionHeading
                action={
                    <div className="flex gap-2">
                        <button
                            type="button"
                            className={buttonClass}
                            aria-label="Sebelumnya"
                            onClick={() => scroll(-1)}
                        >
                            <ChevronLeft className="size-4" />
                        </button>
                        <button
                            type="button"
                            className={buttonClass}
                            aria-label="Berikutnya"
                            onClick={() => scroll(1)}
                        >
                            <ChevronRight className="size-4" />
                        </button>
                    </div>
                }
            >
                {title}
            </SectionHeading>
            <ul
                ref={track}
                className="mt-4 flex snap-x snap-mandatory [scrollbar-width:none] gap-6 overflow-x-auto"
            >
                {Children.map(children, (child) => (
                    <li className={cn('shrink-0 snap-start', itemClassName)}>
                        {child}
                    </li>
                ))}
            </ul>
        </section>
    );
}
