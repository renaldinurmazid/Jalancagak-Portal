import { Search, X } from 'lucide-react';
import { useState } from 'react';
import { controlClass } from '@/lib/cms';
import { cn } from '@/lib/utils';

export default function TagsField({
    id,
    value,
    suggestions,
    onChange,
}: {
    id: string;
    value: string[];
    suggestions: string[];
    onChange: (tags: string[]) => void;
}) {
    const [draft, setDraft] = useState('');

    const add = (raw: string) => {
        const tag = raw.trim().replace(/^#/, '');
        const exists = value.some(
            (item) => item.toLowerCase() === tag.toLowerCase(),
        );

        if (tag && !exists) {
            onChange([...value, tag]);
        }

        setDraft('');
    };

    return (
        <div className="space-y-2">
            {value.length > 0 && (
                <ul className="flex flex-wrap gap-2">
                    {value.map((tag) => (
                        <li
                            key={tag}
                            className="flex items-center gap-1.5 rounded bg-accent py-1.5 pr-2 pl-2.5 text-xs"
                        >
                            {tag}
                            <button
                                type="button"
                                aria-label={`Hapus tag ${tag}`}
                                className="cursor-pointer opacity-60 hover:opacity-100"
                                onClick={() =>
                                    onChange(
                                        value.filter((item) => item !== tag),
                                    )
                                }
                            >
                                <X className="size-3" />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
            <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                    id={id}
                    value={draft}
                    list={`${id}-saran`}
                    placeholder="Tambah tag, lalu tekan Enter"
                    className={cn(controlClass, 'pl-10')}
                    onChange={(event) => setDraft(event.target.value)}
                    onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ',') {
                            event.preventDefault();
                            add(draft);
                        }
                    }}
                    // Teks yang belum di-Enter tetap tersimpan.
                    onBlur={() => add(draft)}
                />
            </div>
            <datalist id={`${id}-saran`}>
                {suggestions.map((suggestion) => (
                    <option key={suggestion} value={suggestion} />
                ))}
            </datalist>
        </div>
    );
}
