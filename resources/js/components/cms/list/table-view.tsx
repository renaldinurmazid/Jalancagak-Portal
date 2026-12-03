import { FileText, Mail, MapPin } from 'lucide-react';
import DragHandle from '@/components/cms/drag-handle';
import RowActions from '@/components/cms/list/row-actions';
import type { List } from '@/components/cms/list/use-list';
import type { Selection } from '@/components/cms/list/use-selection';
import { Avatar, Pill, Switch } from '@/components/cms/ui';
import { moveItem, useReorder } from '@/components/cms/use-reorder';
import { formatNumber } from '@/lib/cms';
import { cn } from '@/lib/utils';
import type {
    Badge,
    Column,
    ResourcePage,
    TableRowData,
    TitleCell,
} from '@/types/cms';

function Cell({
    column,
    row,
    list,
}: {
    column: Column;
    row: TableRowData;
    list: List;
}) {
    const value = row.cells[column.key];

    if (column.type === 'toggle') {
        return (
            <Switch
                label={column.label}
                checked={value === true}
                disabled={!row.toggles.includes(column.key)}
                onChange={() => list.toggle(row.id, column.key)}
            />
        );
    }

    if (value === null || value === undefined || value === '') {
        return <span className="text-muted-foreground">—</span>;
    }

    if (column.type === 'badge') {
        return <Pill badge={value as Badge} />;
    }

    if (column.type === 'number') {
        return (
            <span className="tabular-nums">{formatNumber(Number(value))}</span>
        );
    }

    if (column.type === 'pin' || column.type === 'email') {
        const Icon = column.type === 'pin' ? MapPin : Mail;

        return (
            <span className="flex items-center gap-2.5 text-sm">
                <Icon
                    className={cn(
                        'size-4 shrink-0',
                        column.type === 'pin'
                            ? 'text-flame'
                            : 'text-muted-foreground',
                    )}
                />
                {String(value as string)}
            </span>
        );
    }

    if (typeof value === 'object') {
        const cell = value as TitleCell;

        return (
            <div className="flex items-center gap-3">
                {column.type === 'media' &&
                    (cell.image ? (
                        <img
                            src={cell.image}
                            alt=""
                            loading="lazy"
                            className="h-10 w-14 shrink-0 rounded object-cover"
                        />
                    ) : (
                        <span className="h-10 w-14 shrink-0 rounded bg-muted" />
                    ))}
                {column.type === 'avatar' && (
                    <Avatar initials={cell.initials ?? ''} seed={row.id} />
                )}
                {column.type === 'document' && (
                    <span className="flex size-[38px] shrink-0 items-center justify-center rounded-md bg-accent">
                        <FileText className="size-4" />
                    </span>
                )}
                {column.type === 'swatch' && (
                    <span
                        className="size-2.5 shrink-0 rounded-[3px]"
                        style={{ backgroundColor: cell.color }}
                    />
                )}
                <div className="max-w-md min-w-40">
                    <p className="text-sm break-words">{cell.title}</p>
                    {cell.subtitle && (
                        <p className="mt-0.5 text-xs break-words text-muted-foreground">
                            {cell.subtitle}
                        </p>
                    )}
                </div>
            </div>
        );
    }

    return <span className="whitespace-nowrap">{String(value as string)}</span>;
}

export default function TableView({
    page,
    list,
    selection,
}: {
    page: ResourcePage;
    list: List;
    selection: Selection;
}) {
    const { columns, rows, resource } = page;
    const selectable = page.bulkActions.length > 0;
    const reorder = useReorder(rows.length, (from, to) =>
        list.reorder(
            moveItem(
                rows.map((row) => row.id),
                from,
                to,
            ),
        ),
    );
    const actions = rows.some(
        (row) => row.viewUrl || row.canEdit || row.canDelete || row.canRestore,
    );
    const checkbox = 'size-4 cursor-pointer accent-(--primary)';

    return (
        <div className="overflow-x-auto border-t">
            <table className="w-full text-left text-[13px]">
                <thead className="border-b bg-muted">
                    <tr>
                        {resource.reorderable && (
                            <th scope="col" className="w-10 pl-4">
                                <span className="sr-only">Urutan</span>
                            </th>
                        )}
                        {selectable && (
                            <th scope="col" className="w-10 pl-5">
                                <input
                                    type="checkbox"
                                    className={checkbox}
                                    aria-label="Pilih semua"
                                    checked={selection.all}
                                    onChange={selection.toggleAll}
                                />
                            </th>
                        )}
                        {columns.map((column) => (
                            <th
                                key={column.key}
                                scope="col"
                                className="h-11 px-4 font-medium whitespace-nowrap first:pl-5"
                            >
                                {column.label}
                            </th>
                        ))}
                        {actions && (
                            <th scope="col" className="px-4 font-medium">
                                Aksi
                            </th>
                        )}
                    </tr>
                </thead>
                <tbody>
                    {rows.length === 0 && (
                        <tr>
                            <td
                                colSpan={columns.length + 3}
                                className="py-14 text-center text-muted-foreground"
                            >
                                Tidak ada data.
                            </td>
                        </tr>
                    )}
                    {rows.map((row, index) => (
                        <tr
                            key={row.id}
                            {...(resource.reorderable
                                ? reorder.item(index)
                                : {})}
                            className={cn(
                                'h-14 border-b last:border-0 hover:bg-muted/60',
                                selection.has(row.id) && 'bg-accent/40',
                            )}
                        >
                            {resource.reorderable && (
                                <td className="pl-4">
                                    <DragHandle {...reorder.handle(index)} />
                                </td>
                            )}
                            {selectable && (
                                <td className="pl-5">
                                    <input
                                        type="checkbox"
                                        className={checkbox}
                                        aria-label="Pilih baris"
                                        checked={selection.has(row.id)}
                                        onChange={() =>
                                            selection.toggle(row.id)
                                        }
                                    />
                                </td>
                            )}
                            {columns.map((column) => (
                                <td
                                    key={column.key}
                                    className="px-4 py-3 first:pl-5"
                                >
                                    <Cell
                                        column={column}
                                        row={row}
                                        list={list}
                                    />
                                </td>
                            ))}
                            {actions && (
                                <td className="w-px px-4 py-3">
                                    <RowActions
                                        page={page}
                                        list={list}
                                        row={row}
                                    />
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
