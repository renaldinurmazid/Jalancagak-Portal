import DragHandle from '@/components/cms/drag-handle';
import RowActions from '@/components/cms/list/row-actions';
import type { List } from '@/components/cms/list/use-list';
import { Avatar } from '@/components/cms/ui';
import { moveItem, useReorder } from '@/components/cms/use-reorder';
import { avatarTone } from '@/lib/cms';
import { cn } from '@/lib/utils';
import type { ResourcePage, TableRowData } from '@/types/cms';

type Member = {
    name: string;
    initials: string;
    position: string;
    email: string | null;
    photo: string | null;
    group: string;
    active: boolean;
};

function Group({
    title,
    members,
    page,
    list,
}: {
    title: string;
    members: TableRowData<Member>[];
    page: ResourcePage;
    list: List;
}) {
    const reorder = useReorder(members.length, (from, to) =>
        list.reorder(
            moveItem(
                members.map((member) => member.id),
                from,
                to,
            ),
        ),
    );

    return (
        <section>
            <h2 className="mb-3 font-heading text-sm font-bold">{title}</h2>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                {members.map((row, index) => (
                    <li
                        key={row.id}
                        {...(page.resource.reorderable
                            ? reorder.item(index)
                            : {})}
                        className={cn(
                            'flex flex-col items-center rounded-lg border bg-card p-4 text-center shadow-xs',
                            !row.cells.active && 'opacity-60',
                        )}
                    >
                        <Avatar
                            initials={row.cells.initials}
                            image={row.cells.photo}
                            seed={index}
                            className="size-[76px] font-heading text-lg font-bold"
                        />
                        <h3 className="mt-3.5 font-heading text-[15px] font-bold">
                            {row.cells.name}
                        </h3>
                        <span
                            className={cn(
                                'mt-2 rounded px-2.5 py-1 text-xs',
                                avatarTone(index),
                            )}
                        >
                            {row.cells.position}
                        </span>
                        <p className="mt-2.5 text-xs break-all text-muted-foreground">
                            {row.cells.email ?? '—'}
                        </p>
                        {!row.cells.active && (
                            <p className="mt-1 text-xs">Disembunyikan</p>
                        )}
                        <div className="mt-3.5 flex w-full items-center justify-between border-t pt-3">
                            {page.resource.reorderable ? (
                                <DragHandle {...reorder.handle(index)} />
                            ) : (
                                <span />
                            )}
                            <RowActions page={page} list={list} row={row} />
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export default function TeamView({
    page,
    list,
}: {
    page: ResourcePage;
    list: List;
}) {
    const rows = page.rows as unknown as TableRowData<Member>[];
    const groups = [...new Set(rows.map((row) => row.cells.group))];

    if (rows.length === 0) {
        return (
            <p className="rounded-lg border bg-card py-16 text-center text-sm text-muted-foreground">
                Tidak ada anggota.
            </p>
        );
    }

    return groups.map((group) => (
        <Group
            key={group}
            title={group}
            members={rows.filter((row) => row.cells.group === group)}
            page={page}
            list={list}
        />
    ));
}
