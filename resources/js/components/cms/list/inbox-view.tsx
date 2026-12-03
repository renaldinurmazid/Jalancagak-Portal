import { useForm } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import ConfirmDialog from '@/components/cms/confirm-dialog';
import { Filters, SearchForm } from '@/components/cms/list/toolbar';
import type { List } from '@/components/cms/list/use-list';
import { Avatar, IconAction, Pager, Panel } from '@/components/cms/ui';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { controlClass } from '@/lib/cms';
import { cn } from '@/lib/utils';
import { reply } from '@/routes/admin/messages';
import type { ResourcePage, TableRowData } from '@/types/cms';

type Message = {
    name: string;
    initials: string;
    email: string;
    phone: string | null;
    subject: string;
    preview: string;
    body: string;
    time: string;
    date: string;
    unread: boolean;
    status: string;
    reply: string | null;
    repliedAt: string | null;
};

function Detail({ row, list }: { row: TableRowData<Message>; list: List }) {
    const { cells } = row;
    // Balasan terkirim tidak diisikan kembali sebagai draf.
    const form = useForm({ body: cells.repliedAt ? '' : (cells.reply ?? '') });

    const submit = (send: boolean) => {
        form.transform((data) => ({ ...data, send }));
        form.post(reply.url(row.id), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => send && form.setData('body', ''),
        });
    };

    return (
        <Panel
            title={cells.subject}
            action={
                row.canDelete && (
                    <ConfirmDialog
                        title="Hapus pesan?"
                        description="Pesan dihapus permanen."
                        confirmLabel="Hapus"
                        onConfirm={() => list.remove(row.id)}
                        trigger={
                            <IconAction label="Hapus pesan" tone="danger">
                                <Trash2 />
                            </IconAction>
                        }
                    />
                )
            }
        >
            <div className="flex flex-wrap items-center gap-3.5 border-b pb-4">
                <Avatar
                    initials={cells.initials}
                    seed={row.id}
                    className="size-11"
                />
                <div className="min-w-0">
                    <p className="text-sm">{cells.name}</p>
                    <p className="text-xs break-all text-muted-foreground">
                        <a href={`mailto:${cells.email}`}>{cells.email}</a>
                        {cells.phone && ` · ${cells.phone}`}
                    </p>
                </div>
                <p className="ml-auto text-xs text-muted-foreground">
                    {cells.date}
                </p>
            </div>
            <p className="py-5 text-sm leading-6 break-words whitespace-pre-wrap">
                {cells.body}
            </p>

            {cells.repliedAt && (
                <div className="mb-5 rounded-md tone-success p-4">
                    <p className="text-xs font-medium">
                        Dibalas {cells.repliedAt}
                    </p>
                    <p className="mt-1.5 text-sm whitespace-pre-wrap">
                        {cells.reply}
                    </p>
                </div>
            )}

            <label htmlFor="balasan" className="mb-2 block text-[13px]">
                Balasan
            </label>
            <textarea
                id="balasan"
                rows={5}
                value={form.data.body}
                placeholder={`Tulis balasan untuk ${cells.name.split(' ')[0]}...`}
                className={cn(controlClass, 'h-auto py-3')}
                onChange={(event) => form.setData('body', event.target.value)}
            />
            <InputError message={form.errors.body} />
            <div className="mt-3 flex gap-2.5">
                <Button
                    type="button"
                    disabled={form.processing || !form.data.body.trim()}
                    onClick={() => submit(true)}
                >
                    Kirim Balasan
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    disabled={form.processing || !form.data.body.trim()}
                    onClick={() => submit(false)}
                >
                    Simpan Draf
                </Button>
            </div>
        </Panel>
    );
}

export default function InboxView({
    page,
    list,
}: {
    page: ResourcePage;
    list: List;
}) {
    const rows = page.rows as unknown as TableRowData<Message>[];
    const [picked, setPicked] = useState<number | null>(null);
    const current = rows.find((row) => row.id === picked) ?? rows[0];

    const open = (row: TableRowData<Message>) => {
        setPicked(row.id);

        if (row.actions.some((item) => item.key === 'read')) {
            list.run(row.id, 'read');
        }
    };

    return (
        <div className="grid items-start gap-5 xl:grid-cols-[400px_minmax(0,1fr)]">
            <Panel
                title="Kotak Masuk"
                bodyClassName="p-0"
                action={
                    (page.extra.newCount ?? 0) > 0 && (
                        <span className="rounded tone-warning px-2.5 py-1 text-xs">
                            {page.extra.newCount} baru
                        </span>
                    )
                }
            >
                <div className="flex flex-wrap gap-2 border-b p-4">
                    <SearchForm
                        page={page}
                        list={list}
                        className="min-w-40 flex-1"
                    />
                    <Filters page={page} list={list} />
                </div>
                <ul>
                    {rows.length === 0 && (
                        <li className="py-14 text-center text-sm text-muted-foreground">
                            Tidak ada pesan.
                        </li>
                    )}
                    {rows.map((row) => (
                        <li key={row.id} className="border-b last:border-0">
                            <button
                                type="button"
                                aria-current={row.id === current?.id}
                                onClick={() => open(row)}
                                className={cn(
                                    'flex w-full cursor-pointer items-center gap-3 px-4 py-3.5 text-left hover:bg-muted',
                                    row.id === current?.id &&
                                        'bg-accent hover:bg-accent',
                                )}
                            >
                                <Avatar
                                    initials={row.cells.initials}
                                    seed={row.id}
                                />
                                <span className="min-w-0 flex-1">
                                    <span className="flex justify-between gap-2">
                                        <span
                                            className={cn(
                                                'truncate text-sm',
                                                row.cells.unread &&
                                                    'font-semibold',
                                            )}
                                        >
                                            {row.cells.name}
                                        </span>
                                        <span className="shrink-0 text-xs text-muted-foreground">
                                            {row.cells.time}
                                        </span>
                                    </span>
                                    <span className="block truncate text-[13px]">
                                        {row.cells.subject}
                                    </span>
                                    <span className="block truncate text-xs text-muted-foreground">
                                        {row.cells.preview}
                                    </span>
                                </span>
                                {row.cells.unread && (
                                    <span
                                        className="size-2 shrink-0 rounded-full bg-flame"
                                        aria-label="Belum dibaca"
                                    />
                                )}
                            </button>
                        </li>
                    ))}
                </ul>
                {page.pagination.lastPage > 1 && (
                    <Pager
                        className="border-t"
                        pagination={page.pagination}
                        onChange={(number) => list.visit({ halaman: number })}
                    />
                )}
            </Panel>

            {current ? (
                <Detail key={current.id} row={current} list={list} />
            ) : (
                <p className="rounded-lg border bg-card py-20 text-center text-sm text-muted-foreground">
                    Tidak ada pesan untuk ditampilkan.
                </p>
            )}
        </div>
    );
}
