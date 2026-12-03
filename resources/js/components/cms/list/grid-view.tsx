import { Image, Play } from 'lucide-react';
import RowActions from '@/components/cms/list/row-actions';
import type { List } from '@/components/cms/list/use-list';
import { Pill } from '@/components/cms/ui';
import type { Badge, ResourcePage, TableRowData } from '@/types/cms';

type Card = {
    title: string;
    image: string | null;
    overlay: string;
    video: boolean;
    status: Badge;
    info: string | null;
    date: string;
};

export default function GridView({
    page,
    list,
}: {
    page: ResourcePage;
    list: List;
}) {
    const rows = page.rows as unknown as TableRowData<Card>[];

    if (rows.length === 0) {
        return (
            <p className="rounded-lg border bg-card py-16 text-center text-sm text-muted-foreground">
                Tidak ada data.
            </p>
        );
    }

    return (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {rows.map(({ cells, ...row }) => (
                <li
                    key={row.id}
                    className="flex flex-col overflow-hidden rounded-lg border bg-card shadow-xs"
                >
                    <div className="relative aspect-[16/10] bg-muted">
                        {cells.image && (
                            <img
                                src={cells.image}
                                alt=""
                                loading="lazy"
                                className="absolute inset-0 size-full object-cover"
                            />
                        )}
                        {cells.video && (
                            <span className="absolute top-1/2 left-1/2 flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-flame text-white">
                                <Play className="size-3.5 fill-current" />
                            </span>
                        )}
                        <span
                            className={`absolute bottom-2.5 flex items-center gap-1.5 rounded bg-black/70 px-2 py-1 text-xs text-white ${cells.video ? 'right-2.5' : 'left-2.5'}`}
                        >
                            {!cells.video && <Image className="size-3" />}
                            {cells.overlay}
                        </span>
                    </div>
                    <div className="flex flex-1 flex-col p-3.5">
                        <h2 className="line-clamp-2 min-h-9 font-heading text-[13px] leading-[18px] font-bold">
                            {cells.title}
                        </h2>
                        <div className="mt-3 flex items-center gap-2.5">
                            <Pill badge={cells.status} />
                            <span className="truncate text-xs text-muted-foreground">
                                {cells.info}
                            </span>
                        </div>
                        <div className="mt-3 flex items-center justify-between border-t pt-3">
                            <span className="text-xs text-muted-foreground">
                                {cells.date}
                            </span>
                            <RowActions
                                page={page}
                                list={list}
                                row={{ ...row, cells }}
                            />
                        </div>
                    </div>
                </li>
            ))}
        </ul>
    );
}
