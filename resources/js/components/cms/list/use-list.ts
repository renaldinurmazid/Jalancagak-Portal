import { router } from '@inertiajs/react';
import {
    action,
    bulk,
    destroy,
    index,
    reorder,
    restore,
    toggle,
} from '@/routes/admin/resources';
import type { ResourcePage } from '@/types/cms';

const keep = { preserveScroll: true, preserveState: true } as const;

/** Navigasi dan aksi daftar; filter yang dipakai selalu ikut terbawa. */
export function useList(page: ResourcePage) {
    const { resource, tabs, activeTab, search, filters, pagination } = page;
    const key = resource.key;
    const target = (id: number) => ({ resource: key, id });

    const visit = (
        changes: Record<string, string | number>,
        options: { replace?: boolean } = {},
    ) => {
        const current: Record<string, string | number> = {
            tab: activeTab && activeTab !== tabs[0]?.key ? activeTab : '',
            cari: search,
            ...Object.fromEntries(filters.map((f) => [f.name, f.value])),
            halaman: pagination.page > 1 ? pagination.page : '',
        };
        // Ganti tab, filter, atau pencarian kembali ke halaman pertama.
        const resets = Object.keys(changes).some(
            (name) => name !== 'halaman' && name !== 'form',
        );
        const query = Object.fromEntries(
            Object.entries({
                ...current,
                ...(resets && { halaman: '' }),
                ...changes,
            }).filter(([, value]) => value !== ''),
        );

        router.get(index.url(key, { query }), {}, { ...keep, ...options });
    };

    return {
        visit,
        openForm: (id: number | 'tambah') => visit({ form: id }),
        closeForm: () => visit({ form: '' }),
        remove: (id: number) =>
            router.delete(
                destroy.url(target(id), { query: { dari_daftar: 1 } }),
                keep,
            ),
        restore: (id: number) => router.post(restore.url(target(id)), {}, keep),
        run: (id: number, name: string) =>
            router.post(action.url({ ...target(id), action: name }), {}, keep),
        toggle: (id: number, field: string) =>
            router.post(toggle.url({ ...target(id), field }), {}, keep),
        bulk: (name: string, ids: number[], done: () => void) =>
            router.post(
                bulk.url(key),
                { action: name, ids },
                { ...keep, onSuccess: done },
            ),
        reorder: (ids: number[]) =>
            router.post(reorder.url(key), { ids }, keep),
    };
}

export type List = ReturnType<typeof useList>;
