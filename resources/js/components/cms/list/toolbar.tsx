import { Link } from '@inertiajs/react';
import { Download, Plus } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import type { List } from '@/components/cms/list/use-list';
import type { Selection } from '@/components/cms/list/use-selection';
import ConfirmDialog from '@/components/cms/confirm-dialog';
import { FilterSelect, SearchInput } from '@/components/cms/ui';
import { Button } from '@/components/ui/button';
import { create } from '@/routes/admin/resources';
import type { ResourcePage } from '@/types/cms';

export function SearchForm({
    page,
    list,
    className,
}: {
    page: ResourcePage;
    list: List;
    className?: string;
}) {
    const [keyword, setKeyword] = useState(page.search);

    const submit = (event: FormEvent) => {
        event.preventDefault();
        list.visit({ cari: keyword.trim() });
    };

    return (
        <form role="search" onSubmit={submit} className={className}>
            <SearchInput
                value={keyword}
                placeholder={page.resource.searchPlaceholder}
                onChange={(event) => {
                    setKeyword(event.target.value);

                    // Tombol silang pada kolom pencarian.
                    if (event.target.value === '' && page.search !== '') {
                        list.visit({ cari: '' });
                    }
                }}
            />
        </form>
    );
}

export function Filters({ page, list }: { page: ResourcePage; list: List }) {
    return page.filters
        .filter((filter) => !filter.hidden)
        .map((filter) => (
            <FilterSelect
                key={filter.name}
                aria-label={filter.label}
                value={filter.value}
                onChange={(event) =>
                    list.visit({ [filter.name]: event.target.value })
                }
            >
                <option value="">{filter.label}</option>
                {filter.options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </FilterSelect>
        ));
}

export function BulkButtons({
    page,
    list,
    selection,
}: {
    page: ResourcePage;
    list: List;
    selection: Selection;
}) {
    const count = selection.selected.length;
    const run = (name: string) =>
        list.bulk(name, selection.selected, selection.clear);

    return page.bulkActions.map((item) => {
        const button = (
            <Button
                key={item.key}
                type="button"
                variant="outline"
                disabled={count === 0}
                className={item.tone === 'danger' ? 'text-destructive' : ''}
                onClick={
                    item.tone === 'danger' ? undefined : () => run(item.key)
                }
            >
                {item.label}
                {count > 0 && ` (${count})`}
            </Button>
        );

        if (item.tone !== 'danger') {
            return button;
        }

        // Tombol hapus hanya muncul bila ada yang dicentang.
        return count === 0 ? null : (
            <ConfirmDialog
                key={item.key}
                title={`Hapus ${count} data terpilih?`}
                description={
                    page.resource.softDeletes
                        ? 'Data dipindahkan ke tempat sampah dan masih bisa dipulihkan.'
                        : 'Data dihapus permanen. Yang masih dipakai akan dilewati.'
                }
                confirmLabel="Hapus"
                onConfirm={() => run(item.key)}
                trigger={button}
            />
        );
    });
}

export function CreateButton({
    page,
    list,
}: {
    page: ResourcePage;
    list: List;
}) {
    const { resource, canCreate } = page;

    if (!canCreate || resource.formMode === 'panel') {
        return null;
    }

    const content = (
        <>
            <Plus /> {resource.createLabel}
        </>
    );

    return resource.formMode === 'page' ? (
        <Button className="h-10 px-4" asChild>
            <Link href={create(resource.key)}>{content}</Link>
        </Button>
    ) : (
        <Button
            type="button"
            className="h-10 px-4"
            onClick={() => list.openForm('tambah')}
        >
            {content}
        </Button>
    );
}

export default function Toolbar({
    page,
    list,
    selection,
    children,
}: {
    page: ResourcePage;
    list: List;
    selection?: Selection;
    children?: ReactNode;
}) {
    return (
        <div className="flex flex-wrap items-center gap-2.5 p-5">
            <SearchForm
                page={page}
                list={list}
                className="w-full sm:w-[300px]"
            />
            <Filters page={page} list={list} />
            {children}
            <div className="ml-auto flex flex-wrap gap-2.5">
                {selection && (
                    <BulkButtons
                        page={page}
                        list={list}
                        selection={selection}
                    />
                )}
                {page.extra.exportUrl && (
                    <Button variant="outline" asChild>
                        <a href={page.extra.exportUrl}>
                            <Download /> Ekspor CSV
                        </a>
                    </Button>
                )}
                <CreateButton page={page} list={list} />
            </div>
        </div>
    );
}
