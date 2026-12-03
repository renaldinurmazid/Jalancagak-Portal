import { Link, router, useForm } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { FormEvent } from 'react';
import { toast } from 'sonner';
import ConfirmDialog from '@/components/cms/confirm-dialog';
import Field from '@/components/cms/field';
import { Panel } from '@/components/cms/ui';
import { Button } from '@/components/ui/button';
import { DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import type {
    FieldDefinition,
    FieldValue,
    FormDefinition,
    SubmitButton,
} from '@/types/cms';

type Props = {
    form: FormDefinition;
    /** Halaman penuh, dialog, atau panel di samping daftar. */
    variant: 'page' | 'modal' | 'panel';
    /** Tujuan tombol Kembali dan Batal pada halaman penuh. */
    indexUrl?: string;
    onCancel?: () => void;
    onSaved?: () => void;
};

/** Cegah isian hilang karena pindah halaman tanpa menyimpan. */
function useUnsavedWarning(dirty: boolean) {
    useEffect(() => {
        if (!dirty) {
            return;
        }

        const beforeUnload = (event: BeforeUnloadEvent) =>
            event.preventDefault();
        const removeListener = router.on('before', (event) => {
            const { visit } = event.detail;

            if (
                visit.method === 'get' &&
                !visit.prefetch &&
                !window.confirm('Perubahan belum disimpan. Tinggalkan halaman?')
            ) {
                event.preventDefault();
            }
        });

        window.addEventListener('beforeunload', beforeUnload);

        return () => {
            removeListener();
            window.removeEventListener('beforeunload', beforeUnload);
        };
    }, [dirty]);
}

/** Kelompokkan isian menurut judul kartunya, sesuai urutan kemunculan. */
function groupByCard(fields: FieldDefinition[]) {
    const groups = new Map<string, FieldDefinition[]>();

    fields.forEach((field) => {
        const title = field.card ?? '';
        groups.set(title, [...(groups.get(title) ?? []), field]);
    });

    return [...groups.entries()];
}

export default function RecordForm({
    form: definition,
    variant,
    indexUrl,
    onCancel,
    onSaved,
}: Props) {
    const form = useForm<Record<string, FieldValue>>(definition.values);
    const element = useRef<HTMLFormElement>(null);
    useUnsavedWarning(variant === 'page' && form.isDirty && !form.processing);

    const save = (button: SubmitButton | null) => {
        form.transform((data) => ({ ...data, ...button?.set }));
        form.submit(definition.submit.method, definition.submit.url, {
            preserveScroll: true,
            preserveState: variant === 'page' ? 'errors' : true,
            onSuccess: () => onSaved?.(),
            onError: () => {
                toast.error('Periksa kembali isian yang ditandai.');
            },
        });
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        save(definition.primary);
    };

    const fields = (list: FieldDefinition[]) => (
        <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
            {list.map((field) => (
                <div
                    key={field.name}
                    className={cn(
                        'min-w-0',
                        !field.half && 'sm:col-span-2',
                        field.type === 'hidden' && 'hidden',
                    )}
                >
                    <Field
                        field={field}
                        value={form.data[field.name] ?? null}
                        errors={form.errors}
                        onChange={(value) => {
                            form.setData((data) => ({
                                ...data,
                                [field.name]: value,
                            }));
                            form.clearErrors(field.name);
                        }}
                    />
                </div>
            ))}
        </div>
    );

    const busy = form.processing && <Spinner />;
    const submitButtons = (
        <>
            {definition.secondary && (
                <Button
                    type="button"
                    variant="outline"
                    disabled={form.processing}
                    onClick={() => save(definition.secondary)}
                >
                    {definition.secondary.label}
                </Button>
            )}
            <Button type="submit" disabled={form.processing}>
                {busy}
                {definition.primary?.label ?? definition.submitLabel}
            </Button>
        </>
    );

    const deleteButton = definition.deleteUrl && (
        <ConfirmDialog
            title="Hapus data ini?"
            description={
                definition.softDeletes
                    ? 'Data dipindahkan ke tempat sampah dan masih bisa dipulihkan.'
                    : 'Data dihapus permanen.'
            }
            confirmLabel="Hapus"
            onConfirm={() =>
                router.delete(definition.deleteUrl ?? '', {
                    preserveScroll: true,
                })
            }
            trigger={
                <Button
                    type="button"
                    variant="ghost"
                    className="tone-danger hover:opacity-80"
                >
                    <Trash2 /> Hapus
                </Button>
            }
        />
    );

    if (variant === 'modal') {
        return (
            <form
                onSubmit={submit}
                noValidate
                className="flex min-h-0 flex-col"
            >
                <header className="border-b px-6 py-5">
                    <DialogTitle className="font-heading text-base">
                        {definition.title}
                    </DialogTitle>
                    <DialogDescription className="mt-1 text-[13px]">
                        {definition.subtitle ?? definition.note}
                    </DialogDescription>
                </header>
                <div className="min-h-0 overflow-y-auto px-6 py-5">
                    {fields(definition.fields)}
                </div>
                <footer className="flex flex-wrap items-center gap-2.5 border-t bg-muted px-6 py-4">
                    {deleteButton}
                    <div className="ml-auto flex gap-2.5">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onCancel}
                        >
                            Batal
                        </Button>
                        {submitButtons}
                    </div>
                </footer>
            </form>
        );
    }

    if (variant === 'panel') {
        const editing = definition.submit.method === 'put';

        return (
            <Panel title={definition.title}>
                <form onSubmit={submit} noValidate className="space-y-4">
                    {fields(definition.fields)}
                    <div className="flex gap-2.5">
                        {editing && (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={onCancel}
                            >
                                Batal
                            </Button>
                        )}
                        <Button
                            type="submit"
                            className="h-10 flex-1"
                            disabled={form.processing}
                        >
                            {busy}
                            {definition.submitLabel}
                        </Button>
                    </div>
                </form>
            </Panel>
        );
    }

    const main = definition.fields.filter((field) => !field.side);
    const side = definition.fields.filter((field) => field.side);
    const column = (list: FieldDefinition[]) => (
        <div className="flex min-w-0 flex-col gap-5">
            {groupByCard(list).map(([title, group]) =>
                // Kotak keterangan berdiri sendiri, tanpa kartu pembungkus.
                !title && group.every((field) => field.type === 'note') ? (
                    <div key="catatan">{fields(group)}</div>
                ) : (
                    <Panel key={title || 'utama'} title={title || undefined}>
                        {fields(group)}
                    </Panel>
                ),
            )}
        </div>
    );

    return (
        <form
            ref={element}
            onSubmit={submit}
            noValidate
            className="flex flex-col gap-5 p-4 md:px-7 md:py-5"
        >
            <div className="flex flex-wrap items-center gap-3">
                {indexUrl && (
                    <Button variant="outline" asChild>
                        <Link href={indexUrl}>Kembali</Link>
                    </Button>
                )}
                <p className="text-[13px] text-muted-foreground" role="status">
                    {form.isDirty && definition.submit.method === 'put'
                        ? 'Perubahan belum disimpan'
                        : definition.note}
                </p>
                <div className="ml-auto flex flex-wrap gap-2.5">
                    {deleteButton}
                    {definition.previewUrl && (
                        <Button variant="outline" asChild>
                            <Link href={definition.previewUrl}>Pratinjau</Link>
                        </Button>
                    )}
                    {indexUrl && (
                        <Button variant="outline" asChild>
                            <Link href={indexUrl}>Batal</Link>
                        </Button>
                    )}
                    {submitButtons}
                </div>
            </div>

            <div
                className={cn(
                    'grid items-start gap-5',
                    side.length > 0
                        ? 'xl:grid-cols-[minmax(0,1fr)_360px]'
                        : 'max-w-3xl',
                )}
            >
                {column(main)}
                {side.length > 0 && column(side)}
            </div>
        </form>
    );
}
