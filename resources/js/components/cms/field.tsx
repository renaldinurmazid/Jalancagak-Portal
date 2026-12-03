import { router } from '@inertiajs/react';
import { Check, Info, Lock, Plus, Trash2, Video } from 'lucide-react';
import { GalleryField, MediaField } from '@/components/cms/media-fields';
import RichTextEditor from '@/components/cms/rich-text-editor';
import TagsField from '@/components/cms/tags-field';
import { FilterSelect, Switch } from '@/components/cms/ui';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { controlClass } from '@/lib/cms';
import { cn } from '@/lib/utils';
import type { FieldDefinition, FieldValue, RowValue } from '@/types/cms';

type Props = {
    field: FieldDefinition;
    value: FieldValue;
    onChange: (value: FieldValue) => void;
    errors: Partial<Record<string, string>>;
    /** Kunci error dan id elemen, mis. "corrections.0.note". */
    path?: string;
};

const INPUT_TYPES: Partial<Record<FieldDefinition['type'], string>> = {
    text: 'text',
    email: 'email',
    url: 'url',
    password: 'password',
    number: 'number',
    datetime: 'datetime-local',
};

const youtubeId = (url: string) =>
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/.exec(
        url,
    )?.[1];

function YouTube({
    id,
    value,
    field,
    onChange,
}: {
    id: string;
    value: string;
    field: FieldDefinition;
    onChange: (value: string) => void;
}) {
    const video = youtubeId(value);

    return (
        <div className="space-y-3">
            <input
                id={id}
                type="url"
                value={value}
                placeholder={field.placeholder}
                className={controlClass}
                onChange={(event) => onChange(event.target.value)}
            />
            {video ? (
                <iframe
                    title="Pratinjau video"
                    src={`https://www.youtube-nocookie.com/embed/${video}`}
                    allow="encrypted-media; picture-in-picture"
                    allowFullScreen
                    className="aspect-video w-full rounded-md border-0"
                />
            ) : (
                <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-input bg-muted px-4 py-14 text-center">
                    <span className="flex size-11 items-center justify-center rounded-full bg-accent">
                        <Video className="size-[18px]" />
                    </span>
                    <p className="text-sm">
                        Pratinjau video muncul setelah tautan diisi
                    </p>
                </div>
            )}
        </div>
    );
}

function Repeater({
    field,
    value,
    onChange,
    errors,
    path,
}: Props & { path: string }) {
    const rows = value as RowValue[];
    const fields = field.fields ?? [];

    const addRow = () => {
        const row: RowValue = {};

        fields.forEach((sub) => {
            row[sub.name] =
                sub.type === 'hidden' ? null : String(sub.default ?? '');
        });
        onChange([...rows, row]);
    };

    return (
        <div className="space-y-3">
            {rows.map((row, index) => (
                <div key={index} className="space-y-3 rounded-md border p-3">
                    {fields.map((sub) => (
                        <Field
                            key={sub.name}
                            field={sub}
                            path={`${path}.${index}.${sub.name}`}
                            value={row[sub.name] ?? ''}
                            errors={errors}
                            onChange={(next) =>
                                onChange(
                                    rows.map((item, i) =>
                                        i === index
                                            ? {
                                                  ...item,
                                                  [sub.name]: next as string,
                                              }
                                            : item,
                                    ),
                                )
                            }
                        />
                    ))}
                    <button
                        type="button"
                        className="inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-md tone-danger px-3 text-xs font-medium"
                        onClick={() =>
                            onChange(rows.filter((_, i) => i !== index))
                        }
                    >
                        <Trash2 className="size-3.5" /> Hapus baris
                    </button>
                </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={addRow}>
                <Plus /> Tambah
            </Button>
        </div>
    );
}

export default function Field(props: Props) {
    const { field, value, onChange, errors } = props;
    const path = props.path ?? field.name;
    const id = `field-${path}`;
    // Error daftar (mis. "tags.0") ditampilkan di bawah isiannya.
    const error =
        errors[path] ??
        (field.type === 'tags'
            ? Object.entries(errors).find(([key]) =>
                  key.startsWith(`${path}.`),
              )?.[1]
            : undefined);
    const text =
        typeof value === 'string' || typeof value === 'number'
            ? String(value)
            : '';

    if (field.type === 'hidden') {
        return null;
    }

    if (field.type === 'note') {
        return (
            <p
                className={cn(
                    'flex items-start gap-3 rounded-md px-4 py-3 text-[13px]',
                    `tone-${field.tone ?? 'info'}`,
                )}
            >
                <Info className="mt-0.5 size-4 shrink-0" />
                {field.label}
            </p>
        );
    }

    if (field.type === 'metrics') {
        return (
            <dl className="divide-y">
                {field.items?.map((item) => (
                    <div
                        key={item.label}
                        className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                    >
                        <dt className="text-[13px]">{item.label}</dt>
                        <dd className="font-heading text-base font-bold">
                            {item.value}
                        </dd>
                    </div>
                ))}
            </dl>
        );
    }

    if (field.type === 'action') {
        return (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border p-3.5">
                <div>
                    <p className="text-[13px] font-medium">{field.label}</p>
                    <p className="text-xs text-muted-foreground">
                        {field.help}
                    </p>
                </div>
                <button
                    type="button"
                    className="inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-md tone-info px-3.5 text-xs font-medium"
                    onClick={() =>
                        router.post(
                            field.url ?? '',
                            {},
                            { preserveScroll: true, preserveState: true },
                        )
                    }
                >
                    <Lock className="size-3.5" /> {field.button}
                </button>
            </div>
        );
    }

    if (field.type === 'checkbox') {
        return (
            <div>
                <div className="flex items-center justify-between gap-4">
                    <label htmlFor={id} className="cursor-pointer">
                        <span className="block text-[13px]">{field.label}</span>
                        {field.help && (
                            <span className="block text-xs text-muted-foreground">
                                {field.help}
                            </span>
                        )}
                    </label>
                    <Switch
                        id={id}
                        label={field.label}
                        checked={value === true}
                        onChange={onChange}
                    />
                </div>
                <InputError message={error} />
            </div>
        );
    }

    const common = {
        id,
        'aria-invalid': error ? true : undefined,
        required: field.required,
        placeholder: field.placeholder,
        maxLength: field.maxLength,
    };

    const control = () => {
        switch (field.type) {
            case 'readonly':
                return (
                    <p
                        id={id}
                        className="rounded-md bg-muted px-3.5 py-2.5 text-sm break-words whitespace-pre-wrap"
                    >
                        {text || '—'}
                    </p>
                );
            case 'textarea':
                return (
                    <textarea
                        {...common}
                        rows={field.rows ?? 4}
                        value={text}
                        className={cn(controlClass, 'h-auto py-3')}
                        onChange={(event) => onChange(event.target.value)}
                    />
                );
            case 'select':
                return (
                    <FilterSelect
                        id={id}
                        value={text}
                        className="block [&>select]:h-[42px] [&>select]:max-w-none [&>select]:text-sm"
                        aria-invalid={error ? true : undefined}
                        onChange={(event) => onChange(event.target.value)}
                    >
                        {field.options?.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </FilterSelect>
                );
            case 'segmented':
                return (
                    <div
                        role="radiogroup"
                        aria-label={field.label}
                        className="grid auto-cols-fr grid-flow-col gap-1 rounded-md border bg-muted p-1"
                    >
                        {field.options?.map((option) => (
                            <button
                                key={option.value}
                                type="button"
                                role="radio"
                                aria-checked={text === option.value}
                                className={cn(
                                    'h-[34px] cursor-pointer rounded text-[13px]',
                                    text === option.value &&
                                        'bg-primary font-medium text-primary-foreground',
                                )}
                                onClick={() => onChange(option.value)}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>
                );
            case 'radio_cards': {
                // Pilihan dengan keterangan pendek (ukuran iklan) tampil berjajar.
                const compact = field.name === 'placement';

                return (
                    <div
                        role="radiogroup"
                        aria-label={field.label}
                        className={cn(
                            'grid gap-2.5',
                            compact
                                ? 'grid-cols-2 sm:grid-cols-3 xl:grid-cols-5'
                                : 'sm:grid-cols-2',
                        )}
                    >
                        {field.options?.map((option) => {
                            const checked = text === option.value;

                            return (
                                <label
                                    key={option.value}
                                    className={cn(
                                        'flex cursor-pointer items-center gap-3 rounded-md border p-3.5 focus-within:ring-[3px] focus-within:ring-ring/30',
                                        compact && 'flex-col gap-2 text-center',
                                        checked && 'border-primary bg-accent',
                                    )}
                                >
                                    <input
                                        type="radio"
                                        name={id}
                                        value={option.value}
                                        checked={checked}
                                        className="size-4 accent-(--primary)"
                                        onChange={() => onChange(option.value)}
                                    />
                                    <span>
                                        <span className="block text-[13px]">
                                            {option.label}
                                        </span>
                                        <span className="block text-xs text-muted-foreground">
                                            {option.description}
                                        </span>
                                    </span>
                                </label>
                            );
                        })}
                    </div>
                );
            }
            case 'swatches':
                return (
                    <div
                        role="radiogroup"
                        aria-label={field.label}
                        className="flex flex-wrap gap-2"
                    >
                        {field.colors?.map((color) => (
                            <button
                                key={color}
                                type="button"
                                role="radio"
                                aria-checked={text === color}
                                aria-label={color}
                                style={{ backgroundColor: color }}
                                className="flex size-[30px] cursor-pointer items-center justify-center rounded-md text-white"
                                onClick={() => onChange(color)}
                            >
                                {text === color && (
                                    <Check className="size-3.5" />
                                )}
                            </button>
                        ))}
                    </div>
                );
            case 'youtube':
                return (
                    <YouTube
                        id={id}
                        field={field}
                        value={text}
                        onChange={onChange}
                    />
                );
            case 'richtext':
                return (
                    <RichTextEditor id={id} value={text} onChange={onChange} />
                );
            case 'media':
                return (
                    <MediaField
                        label={field.label}
                        variant={field.variant}
                        help={field.help}
                        fallback={field.fallback}
                        value={value === null ? null : Number(value)}
                        previews={field.previews ?? []}
                        onChange={onChange}
                    />
                );
            case 'gallery':
                return (
                    <GalleryField
                        value={value as RowValue[]}
                        previews={field.previews ?? []}
                        errors={Object.fromEntries(
                            (value as RowValue[]).flatMap((_, index) => {
                                const message =
                                    errors[`${path}.${index}.media_id`] ??
                                    errors[`${path}.${index}.caption`];

                                return message ? [[index, message]] : [];
                            }),
                        )}
                        onChange={onChange}
                    />
                );
            case 'tags':
                return (
                    <TagsField
                        id={id}
                        value={value as string[]}
                        suggestions={field.suggestions ?? []}
                        onChange={onChange}
                    />
                );
            case 'repeater':
                return <Repeater {...props} path={path} />;
            default: {
                const input = (
                    <input
                        {...common}
                        type={INPUT_TYPES[field.type] ?? 'text'}
                        autoComplete={
                            field.type === 'password' ? 'new-password' : 'off'
                        }
                        list={field.suggestions && `${id}-saran`}
                        value={text}
                        className={cn(
                            controlClass,
                            field.prefix && 'rounded-l-none',
                        )}
                        onChange={(event) => onChange(event.target.value)}
                    />
                );

                return (
                    <>
                        {field.prefix ? (
                            <div className="flex">
                                <span className="flex items-center rounded-l-md border border-r-0 border-input bg-muted px-3 text-[13px] text-muted-foreground">
                                    {field.prefix}
                                </span>
                                {input}
                            </div>
                        ) : (
                            input
                        )}
                        {field.suggestions && (
                            <datalist id={`${id}-saran`}>
                                {field.suggestions.map((item) => (
                                    <option key={item} value={item} />
                                ))}
                            </datalist>
                        )}
                    </>
                );
            }
        }
    };

    // Judul kartu sudah menjelaskan isian ini.
    const hideLabel =
        field.type === 'gallery' ||
        (field.type === 'media' && field.card !== undefined) ||
        (field.type === 'radio_cards' && field.card === field.label);
    const showHelp = field.help && field.type !== 'media';

    return (
        <div className="space-y-2">
            {!hideLabel && field.variant !== 'avatar' && (
                <label htmlFor={id} className="block text-[13px]">
                    {field.label}
                    {field.required && ' *'}
                </label>
            )}
            {control()}
            {showHelp && (
                <p className="text-xs text-muted-foreground">{field.help}</p>
            )}
            <InputError message={error} />
        </div>
    );
}
