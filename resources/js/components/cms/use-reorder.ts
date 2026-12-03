import { useState } from 'react';
import type { DragEvent, KeyboardEvent } from 'react';

/** Pindahkan satu elemen dari posisi lama ke posisi baru. */
export function moveItem<T>(items: T[], from: number, to: number): T[] {
    const next = [...items];
    next.splice(to, 0, ...next.splice(from, 1));

    return next;
}

/**
 * Seret baris lewat pegangannya; tombol panah juga bisa dipakai saat
 * pegangan sedang fokus.
 */
export function useReorder(
    length: number,
    onMove: (from: number, to: number) => void,
) {
    const [armed, setArmed] = useState<number | null>(null);
    const [source, setSource] = useState<number | null>(null);

    const reset = () => {
        setArmed(null);
        setSource(null);
    };

    return {
        item: (index: number) => ({
            draggable: armed === index,
            onDragStart: (event: DragEvent) => {
                event.dataTransfer.effectAllowed = 'move';
                setSource(index);
            },
            onDragOver: (event: DragEvent) => {
                if (source !== null) {
                    event.preventDefault();
                }
            },
            onDrop: (event: DragEvent) => {
                if (source !== null) {
                    event.preventDefault();

                    if (source !== index) {
                        onMove(source, index);
                    }
                }

                reset();
            },
            onDragEnd: reset,
        }),
        handle: (index: number) => ({
            onMouseDown: () => setArmed(index),
            onMouseUp: () => setArmed(null),
            onKeyDown: (event: KeyboardEvent) => {
                const step =
                    event.key === 'ArrowUp' || event.key === 'ArrowLeft'
                        ? -1
                        : event.key === 'ArrowDown' ||
                            event.key === 'ArrowRight'
                          ? 1
                          : 0;

                if (step && index + step >= 0 && index + step < length) {
                    event.preventDefault();
                    onMove(index, index + step);
                }
            },
        }),
    };
}
