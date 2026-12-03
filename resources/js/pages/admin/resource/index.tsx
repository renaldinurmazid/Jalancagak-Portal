import { Head, Link, setLayoutProps } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, Megaphone, Users } from 'lucide-react';
import CommentsView from '@/components/cms/list/comments-view';
import GridView from '@/components/cms/list/grid-view';
import InboxView from '@/components/cms/list/inbox-view';
import TableView from '@/components/cms/list/table-view';
import TeamView from '@/components/cms/list/team-view';
import Toolbar from '@/components/cms/list/toolbar';
import { useList } from '@/components/cms/list/use-list';
import type { List } from '@/components/cms/list/use-list';
import { useSelection } from '@/components/cms/list/use-selection';
import RecordForm from '@/components/cms/record-form';
import { Pager, Panel, StatCards, Tabs } from '@/components/cms/ui';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { index } from '@/routes/admin/resources';
import type { ResourcePage } from '@/types/cms';
import { useState } from 'react';

/** Formulir di samping daftar (rubrik, tag, teks berjalan). */
function SideForm({ page, list }: { page: ResourcePage; list: List }) {
    // Setelah menambah, formulir dikosongkan dengan memasang ulang.
    const [saved, setSaved] = useState(0);

    return (
        page.form && (
            <RecordForm
                key={`${page.form.submit.url}${saved}${JSON.stringify(page.form.values)}`}
                form={page.form}
                variant="panel"
                onCancel={list.closeForm}
                onSaved={() => setSaved((count) => count + 1)}
            />
        )
    );
}

function TickerPreview({ items }: { items: { id: number; title: string }[] }) {
    const [position, setPosition] = useState(0);
    const current = items[position % Math.max(items.length, 1)];
    const step = (by: number) =>
        setPosition((value) => (value + by + items.length) % items.length);

    return (
        <Panel title="Pratinjau di Situs">
            {current ? (
                <div className="flex items-center gap-3.5 rounded-md border bg-muted px-4 py-3.5 text-[13px]">
                    <span className="rounded-sm bg-flame px-3.5 py-1.5 text-[11px] leading-none text-white">
                        BARU!
                    </span>
                    <span className="min-w-0 truncate">{current.title}</span>
                    <span className="ml-auto flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
                        <button
                            type="button"
                            className="cursor-pointer p-1"
                            aria-label="Teks sebelumnya"
                            onClick={() => step(-1)}
                        >
                            <ChevronLeft className="size-3.5" />
                        </button>
                        {(position % items.length) + 1} / {items.length}
                        <button
                            type="button"
                            className="cursor-pointer p-1"
                            aria-label="Teks berikutnya"
                            onClick={() => step(1)}
                        >
                            <ChevronRight className="size-3.5" />
                        </button>
                    </span>
                </div>
            ) : (
                <p className="text-sm text-muted-foreground">
                    Tidak ada teks yang sedang aktif.
                </p>
            )}
        </Panel>
    );
}

function Body({ page }: { page: ResourcePage }) {
    const list = useList(page);
    const selection = useSelection(page.rows.map((row) => row.id));
    const { resource, extra, pagination } = page;
    const pager = (className?: string) => (
        <Pager
            className={className}
            pagination={pagination}
            onChange={(number) => list.visit({ halaman: number })}
        />
    );
    const tabs = page.tabs.length > 0 && (
        <Tabs
            tabs={page.tabs}
            active={page.activeTab ?? ''}
            onSelect={(key) => list.visit({ tab: key })}
        />
    );
    const table = <TableView page={page} list={list} selection={selection} />;
    // Daftar yang disaring dari tautan, mis. berita milik satu penulis.
    const narrowed = page.filters.find(
        (filter) => filter.hidden && filter.value !== '',
    );

    switch (resource.layout) {
        case 'grid':
            return (
                <>
                    <section className="rounded-lg border bg-card shadow-xs">
                        <Toolbar page={page} list={list} />
                    </section>
                    <GridView page={page} list={list} />
                    <section className="rounded-lg border bg-card shadow-xs">
                        {pager()}
                    </section>
                </>
            );
        case 'team':
            return (
                <>
                    <section className="rounded-lg border bg-card shadow-xs">
                        <Toolbar page={page} list={list} />
                    </section>
                    <TeamView page={page} list={list} />
                </>
            );
        case 'inbox':
            return <InboxView page={page} list={list} />;
        case 'comments':
            return (
                <Panel bodyClassName="p-0">
                    {tabs}
                    <Toolbar page={page} list={list} selection={selection} />
                    <CommentsView
                        page={page}
                        list={list}
                        selection={selection}
                    />
                    {pager('border-t')}
                </Panel>
            );
        case 'split':
            return (
                <div className="grid items-start gap-5 xl:grid-cols-[340px_minmax(0,1fr)]">
                    <div className="space-y-5">
                        <SideForm page={page} list={list} />
                        {extra.popularTags && (
                            <Panel title="Tag Populer">
                                <ul className="flex flex-wrap gap-2">
                                    {extra.popularTags.map((tag) => (
                                        <li key={tag.id}>
                                            <button
                                                type="button"
                                                className="cursor-pointer rounded bg-accent px-3 py-2 text-xs hover:opacity-75"
                                                onClick={() =>
                                                    list.openForm(tag.id)
                                                }
                                            >
                                                {tag.name}{' '}
                                                <span className="ml-1 text-muted-foreground">
                                                    {tag.count}
                                                </span>
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </Panel>
                        )}
                    </div>
                    <Panel bodyClassName="p-0">
                        <Toolbar page={page} list={list} selection={selection}>
                            {resource.reorderable && (
                                <p className="order-last ml-auto text-xs text-muted-foreground">
                                    Seret baris untuk mengubah urutan
                                </p>
                            )}
                        </Toolbar>
                        {table}
                        {pager('border-t')}
                    </Panel>
                </div>
            );
        case 'ticker':
            return (
                <>
                    <TickerPreview items={extra.preview ?? []} />
                    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                        <Panel
                            title="Daftar Teks Berjalan"
                            bodyClassName="p-0"
                            action={
                                <span className="text-xs text-muted-foreground">
                                    {extra.preview?.length ?? 0} sedang tayang
                                </span>
                            }
                        >
                            {table}
                            {pager('border-t')}
                        </Panel>
                        <SideForm page={page} list={list} />
                    </div>
                </>
            );
        default:
            return (
                <>
                    {page.stats.length > 0 && <StatCards stats={page.stats} />}
                    {narrowed && (
                        <p className="flex flex-wrap items-center gap-3 rounded-lg tone-info px-4 py-3 text-[13px]">
                            Daftar disaring berdasarkan{' '}
                            {narrowed.label.toLowerCase()}.
                            <Link
                                href={index(resource.key)}
                                className="font-medium underline"
                            >
                                Tampilkan semua
                            </Link>
                        </p>
                    )}
                    <Panel bodyClassName="p-0">
                        {tabs}
                        <Toolbar
                            page={page}
                            list={list}
                            selection={selection}
                        />
                        {table}
                        {pager('border-t')}
                    </Panel>
                    {extra.banner && (
                        <Link
                            href={extra.banner.href}
                            className="flex items-center gap-3 rounded-lg tone-info px-4 py-3.5 text-[13px]"
                        >
                            <Users className="size-4" />
                            {extra.banner.text}
                        </Link>
                    )}
                    {extra.slots && (
                        <Panel title="Posisi Iklan">
                            <ul className="grid gap-3.5 sm:grid-cols-3 xl:grid-cols-5">
                                {extra.slots.map((slot) => (
                                    <li
                                        key={slot.key}
                                        className="flex flex-col items-center gap-1 rounded-md border bg-muted p-4 text-center"
                                    >
                                        <Megaphone
                                            className={cn(
                                                'size-4',
                                                !slot.filled &&
                                                    'text-muted-foreground',
                                            )}
                                        />
                                        <span className="mt-1.5 text-sm">
                                            {slot.label}
                                        </span>
                                        <span className="text-xs text-muted-foreground">
                                            {slot.size}
                                        </span>
                                        <span
                                            className={cn(
                                                'mt-1.5 rounded px-2.5 py-1 text-xs',
                                                slot.filled
                                                    ? 'tone-success'
                                                    : 'tone-neutral',
                                            )}
                                        >
                                            {slot.filled ? 'Terisi' : 'Kosong'}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </Panel>
                    )}
                </>
            );
    }
}

export default function ResourceIndex(page: ResourcePage) {
    const { resource, form } = page;
    const list = useList(page);

    setLayoutProps({
        breadcrumbs: [
            { title: resource.group, href: '' },
            { title: resource.title, href: index(resource.key) },
        ],
    });

    return (
        <>
            <Head title={resource.title} />
            <div className="flex flex-col gap-5 p-4 md:px-7 md:py-5">
                {/* key: pindah modul mengosongkan pencarian dan centang. */}
                <Body key={resource.key} page={page} />
            </div>
            {resource.formMode === 'modal' && (
                <Dialog
                    open={form !== null}
                    onOpenChange={(open) => !open && list.closeForm()}
                >
                    <DialogContent className="flex max-h-[92vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-xl">
                        {form && (
                            <RecordForm
                                key={
                                    form.submit.url +
                                    JSON.stringify(form.values)
                                }
                                form={form}
                                variant="modal"
                                onCancel={list.closeForm}
                            />
                        )}
                    </DialogContent>
                </Dialog>
            )}
        </>
    );
}
