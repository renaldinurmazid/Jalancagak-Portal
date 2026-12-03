import { Head, setLayoutProps, useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { toast } from 'sonner';
import Field from '@/components/cms/field';
import { Panel } from '@/components/cms/ui';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { icon } from '@/lib/cms';
import { cn } from '@/lib/utils';
import { edit, update } from '@/routes/admin/settings';
import type { FieldDefinition, FieldValue } from '@/types/cms';

type Tab = {
    key: string;
    label: string;
    icon: string;
    cards: {
        title: string;
        description: string | null;
        fields: FieldDefinition[];
    }[];
};

type Props = {
    tabs: Tab[];
    values: Record<string, FieldValue>;
};

/** Warna merek portal; hanya ditampilkan. */
const COLORS = [
    ['Hijau Utama', '#1F3D2B'],
    ['Oranye Aksen', '#F57C00'],
    ['Latar', '#F8F9FA'],
    ['Teks', '#374151'],
];

function Settings({ tabs, values }: Props) {
    const [active, setActive] = useState(tabs[0].key);
    const form = useForm<Record<string, FieldValue>>(values);
    const current = tabs.find((tab) => tab.key === active) ?? tabs[0];

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.submit('put', update.url(), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => form.setDefaults(),
            onError: (errors) => {
                // Buka tab pertama yang punya isian bermasalah.
                const names = Object.keys(errors).map((k) => k.split('.')[0]);
                const broken = tabs.find((tab) =>
                    tab.cards.some((card) =>
                        card.fields.some((f) => names.includes(f.name)),
                    ),
                );

                if (broken) {
                    setActive(broken.key);
                }

                toast.error('Periksa kembali isian yang ditandai.');
            },
        });
    };

    return (
        <form
            onSubmit={submit}
            noValidate
            className="grid items-start gap-5 p-4 md:px-7 md:py-5 lg:grid-cols-[240px_minmax(0,1fr)]"
        >
            <nav
                aria-label="Bagian pengaturan"
                className="flex gap-1.5 overflow-x-auto rounded-lg border bg-card p-2.5 shadow-xs lg:sticky lg:top-[92px] lg:flex-col"
            >
                {tabs.map((tab) => {
                    const Icon = icon(tab.icon);

                    return (
                        <button
                            key={tab.key}
                            type="button"
                            aria-current={tab.key === current.key}
                            onClick={() => setActive(tab.key)}
                            className={cn(
                                'flex h-[42px] shrink-0 cursor-pointer items-center gap-3 rounded-md px-3.5 text-sm whitespace-nowrap',
                                tab.key === current.key
                                    ? 'bg-primary text-primary-foreground'
                                    : 'text-muted-foreground hover:bg-accent',
                            )}
                        >
                            <Icon className="size-4" />
                            {tab.label}
                        </button>
                    );
                })}
            </nav>

            <div className="flex min-w-0 flex-col gap-5">
                {current.cards.map((card) => (
                    <Panel
                        key={card.title}
                        title={card.title}
                        description={card.description}
                    >
                        <div
                            className={cn(
                                'grid gap-4',
                                card.title === 'Logo'
                                    ? 'sm:grid-cols-3'
                                    : 'sm:grid-cols-2',
                            )}
                        >
                            {card.fields.map((field) => (
                                <div
                                    key={field.name}
                                    className={cn(
                                        'min-w-0',
                                        !field.half &&
                                            field.type !== 'media' &&
                                            'sm:col-span-2',
                                    )}
                                >
                                    {field.type === 'media' && (
                                        <p className="mb-2 text-[13px] font-medium">
                                            {field.label}
                                        </p>
                                    )}
                                    <Field
                                        field={
                                            field.type === 'media'
                                                ? { ...field, card: card.title }
                                                : field
                                        }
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
                        {card.title === 'Logo' && (
                            <ul className="mt-5 grid grid-cols-2 gap-4 border-t pt-5 lg:grid-cols-4">
                                {COLORS.map(([label, color]) => (
                                    <li
                                        key={color}
                                        className="flex items-center gap-3"
                                    >
                                        <span
                                            className="size-9 rounded-md border"
                                            style={{ backgroundColor: color }}
                                        />
                                        <span>
                                            <span className="block text-sm">
                                                {label}
                                            </span>
                                            <span className="block text-xs text-muted-foreground">
                                                {color}
                                            </span>
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </Panel>
                ))}
                <div className="flex justify-end gap-2.5">
                    <Button
                        type="button"
                        variant="outline"
                        disabled={!form.isDirty}
                        onClick={() => form.resetAndClearErrors()}
                    >
                        Batal
                    </Button>
                    <Button type="submit" disabled={form.processing}>
                        {form.processing && <Spinner />}
                        Simpan Perubahan
                    </Button>
                </div>
            </div>
        </form>
    );
}

export default function SettingsPage(props: Props) {
    setLayoutProps({
        breadcrumbs: [
            { title: 'Situs', href: '' },
            { title: 'Pengaturan', href: edit() },
        ],
    });

    return (
        <>
            <Head title="Pengaturan" />
            <Settings {...props} />
        </>
    );
}
