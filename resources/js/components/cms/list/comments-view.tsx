import { useForm } from '@inertiajs/react';
import {
    Check,
    CircleSlash,
    Newspaper,
    Reply,
    RotateCcw,
    Trash2,
    TriangleAlert,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import ConfirmDialog from '@/components/cms/confirm-dialog';
import type { List } from '@/components/cms/list/use-list';
import type { Selection } from '@/components/cms/list/use-selection';
import { Avatar, Pill } from '@/components/cms/ui';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { controlClass } from '@/lib/cms';
import { cn } from '@/lib/utils';
import { reply } from '@/routes/admin/comments';
import type { Badge, ResourcePage, TableRowData, Tone } from '@/types/cms';

type CommentCells = {
    name: string;
    email: string;
    initials: string;
    time: string;
    body: string;
    article: string | null;
    isReply: boolean;
    pending: boolean;
    status: Badge;
};

const ACTION_ICONS: Record<string, LucideIcon> = {
    approve: Check,
    spam: TriangleAlert,
    reject: CircleSlash,
};

function ActionButton({
    tone,
    icon: Icon,
    children,
    ...props
}: {
    tone: Tone;
    icon: LucideIcon;
    children: string;
    onClick?: () => void;
}) {
    return (
        <button
            type="button"
            className={cn(
                'inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-md px-3 text-xs font-medium hover:opacity-75',
                `tone-${tone}`,
            )}
            {...props}
        >
            <Icon className="size-3.5" /> {children}
        </button>
    );
}

function ReplyForm({ id, close }: { id: number; close: () => void }) {
    const form = useForm({ body: '' });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post(reply.url(id), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: close,
        });
    };

    return (
        <form onSubmit={submit} className="mt-3 max-w-2xl space-y-2">
            <textarea
                autoFocus
                rows={3}
                value={form.data.body}
                aria-label="Balasan"
                placeholder="Tulis balasan..."
                className={cn(controlClass, 'h-auto py-2.5')}
                onChange={(event) => form.setData('body', event.target.value)}
            />
            <InputError message={form.errors.body} />
            <div className="flex gap-2">
                <Button type="submit" size="sm" disabled={form.processing}>
                    Kirim Balasan
                </Button>
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={close}
                >
                    Batal
                </Button>
            </div>
        </form>
    );
}

export default function CommentsView({
    page,
    list,
    selection,
}: {
    page: ResourcePage;
    list: List;
    selection: Selection;
}) {
    const rows = page.rows as unknown as TableRowData<CommentCells>[];
    const [replying, setReplying] = useState<number | null>(null);

    return (
        <ul className="border-t">
            {rows.length === 0 && (
                <li className="py-14 text-center text-sm text-muted-foreground">
                    Tidak ada komentar.
                </li>
            )}
            {rows.map(({ cells, ...row }) => (
                <li
                    key={row.id}
                    className={cn(
                        'flex gap-3.5 border-b px-5 py-4.5 last:border-0',
                        cells.pending && 'bg-flame/5',
                    )}
                >
                    {page.bulkActions.length > 0 && (
                        <input
                            type="checkbox"
                            aria-label={`Pilih komentar ${cells.name}`}
                            className="mt-1.5 size-4 shrink-0 cursor-pointer accent-(--primary)"
                            checked={selection.has(row.id)}
                            onChange={() => selection.toggle(row.id)}
                        />
                    )}
                    <Avatar
                        initials={cells.initials}
                        seed={row.id}
                        className="size-10"
                    />
                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                            <p className="text-sm">
                                {cells.name}
                                <span className="ml-2.5 text-xs text-muted-foreground">
                                    {cells.email} · {cells.time}
                                    {cells.isReply && ' · balasan'}
                                </span>
                            </p>
                            <Pill badge={cells.status} />
                        </div>
                        <p className="mt-1.5 text-sm leading-6 break-words whitespace-pre-wrap">
                            {cells.body}
                        </p>
                        <p className="mt-1.5 flex items-center gap-2 text-xs">
                            <Newspaper className="size-3.5 shrink-0 text-muted-foreground" />
                            {cells.article}
                        </p>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                            {row.actions.map((item) => (
                                <ActionButton
                                    key={item.key}
                                    tone={item.tone ?? 'neutral'}
                                    icon={ACTION_ICONS[item.key] ?? Check}
                                    onClick={() => list.run(row.id, item.key)}
                                >
                                    {item.label}
                                </ActionButton>
                            ))}
                            {row.canEdit && (
                                <ActionButton
                                    tone="info"
                                    icon={Reply}
                                    onClick={() => setReplying(row.id)}
                                >
                                    Balas
                                </ActionButton>
                            )}
                            {row.canRestore && (
                                <ActionButton
                                    tone="success"
                                    icon={RotateCcw}
                                    onClick={() => list.restore(row.id)}
                                >
                                    Pulihkan
                                </ActionButton>
                            )}
                            {row.canDelete && (
                                <ConfirmDialog
                                    title="Hapus komentar?"
                                    description={
                                        page.trashed
                                            ? 'Komentar dihapus permanen.'
                                            : 'Komentar dipindahkan ke tab Sampah.'
                                    }
                                    confirmLabel="Hapus"
                                    onConfirm={() => list.remove(row.id)}
                                    trigger={
                                        <button
                                            type="button"
                                            aria-label="Hapus"
                                            className="inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-md tone-danger px-3 text-xs font-medium hover:opacity-75"
                                        >
                                            <Trash2 className="size-3.5" />{' '}
                                            Hapus
                                        </button>
                                    }
                                />
                            )}
                        </div>
                        {replying === row.id && (
                            <ReplyForm
                                id={row.id}
                                close={() => setReplying(null)}
                            />
                        )}
                    </div>
                </li>
            ))}
        </ul>
    );
}
