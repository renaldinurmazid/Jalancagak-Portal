import { useState } from 'react';

/** Baris yang dicentang; yang sudah tidak tampil otomatis diabaikan. */
export function useSelection(visible: number[]) {
    const [picked, setPicked] = useState<number[]>([]);
    const selected = picked.filter((id) => visible.includes(id));

    return {
        selected,
        has: (id: number) => selected.includes(id),
        all: visible.length > 0 && selected.length === visible.length,
        toggle: (id: number) =>
            setPicked((list) =>
                list.includes(id)
                    ? list.filter((item) => item !== id)
                    : [...list, id],
            ),
        toggleAll: () =>
            setPicked(selected.length === visible.length ? [] : visible),
        clear: () => setPicked([]),
    };
}

export type Selection = ReturnType<typeof useSelection>;
