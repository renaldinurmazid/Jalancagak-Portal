import { GripVertical } from 'lucide-react';
import type { ComponentProps } from 'react';

export default function DragHandle(props: ComponentProps<'button'>) {
    return (
        <button
            type="button"
            title="Seret untuk mengurutkan (atau pakai tombol panah)"
            aria-label="Ubah urutan"
            className="cursor-grab rounded p-1 text-muted-foreground/70 hover:text-foreground active:cursor-grabbing"
            {...props}
        >
            <GripVertical className="size-4" />
        </button>
    );
}
