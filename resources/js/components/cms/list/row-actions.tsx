import { Eye, Pencil, RotateCcw, Trash2 } from 'lucide-react';
import ConfirmDialog from '@/components/cms/confirm-dialog';
import type { List } from '@/components/cms/list/use-list';
import { IconAction } from '@/components/cms/ui';
import { edit } from '@/routes/admin/resources';
import type { ResourcePage, TableRowData } from '@/types/cms';

export default function RowActions({
    page: { resource, trashed },
    list,
    row,
}: {
    page: ResourcePage;
    list: List;
    row: TableRowData<unknown>;
}) {
    return (
        <div className="flex gap-1.5">
            {row.viewUrl && (
                <IconAction
                    label="Lihat"
                    tone="info"
                    href={row.viewUrl}
                    external={!row.viewUrl.startsWith('/admin')}
                >
                    <Eye />
                </IconAction>
            )}
            {row.canEdit &&
                (resource.formMode === 'page' ? (
                    <IconAction
                        label="Ubah"
                        tone="success"
                        href={edit.url({ resource: resource.key, id: row.id })}
                    >
                        <Pencil />
                    </IconAction>
                ) : (
                    <IconAction
                        label="Ubah"
                        tone="success"
                        onClick={() => list.openForm(row.id)}
                    >
                        <Pencil />
                    </IconAction>
                ))}
            {row.canRestore && (
                <IconAction
                    label="Pulihkan"
                    tone="success"
                    onClick={() => list.restore(row.id)}
                >
                    <RotateCcw />
                </IconAction>
            )}
            {row.canDelete && (
                <ConfirmDialog
                    title={`Hapus ${resource.singular}?`}
                    description={
                        resource.softDeletes && !trashed
                            ? 'Data dipindahkan ke tempat sampah dan masih bisa dipulihkan.'
                            : 'Data dihapus permanen dan tidak bisa dikembalikan.'
                    }
                    confirmLabel="Hapus"
                    onConfirm={() => list.remove(row.id)}
                    trigger={
                        <IconAction label="Hapus" tone="danger">
                            <Trash2 />
                        </IconAction>
                    }
                />
            )}
        </div>
    );
}
