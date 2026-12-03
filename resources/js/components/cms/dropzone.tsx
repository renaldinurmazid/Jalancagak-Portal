import { Upload } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';

export const IMAGE_TYPES = 'image/jpeg,image/png,image/webp,image/gif';

/** Area seret-lepas; klik juga membuka pemilih berkas. */
export default function Dropzone({
    title,
    hint,
    icon: Icon = Upload,
    accept = IMAGE_TYPES,
    multiple = false,
    busy = false,
    onFiles,
    className,
}: {
    title: string;
    hint?: string;
    icon?: LucideIcon;
    accept?: string;
    multiple?: boolean;
    busy?: boolean;
    onFiles: (files: File[]) => void;
    className?: string;
}) {
    const [over, setOver] = useState(false);
    const send = (list: FileList | null) => {
        const files = Array.from(list ?? []);

        if (files.length && !busy) {
            onFiles(multiple ? files : files.slice(0, 1));
        }
    };

    return (
        <label
            className={cn(
                'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-input bg-muted px-4 py-9 text-center focus-within:ring-[3px] focus-within:ring-ring/30 hover:border-ring',
                over && 'border-ring bg-accent',
                className,
            )}
            onDragOver={(event) => {
                if (event.dataTransfer.types.includes('Files')) {
                    event.preventDefault();
                    setOver(true);
                }
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(event) => {
                if (event.dataTransfer.files.length) {
                    event.preventDefault();
                    setOver(false);
                    send(event.dataTransfer.files);
                }
            }}
        >
            <input
                type="file"
                accept={accept}
                multiple={multiple}
                disabled={busy}
                className="sr-only"
                onChange={(event) => {
                    send(event.target.files);
                    event.target.value = '';
                }}
            />
            <span className="flex size-11 items-center justify-center rounded-full bg-accent">
                {busy ? <Spinner /> : <Icon className="size-[18px]" />}
            </span>
            <span className="text-sm">{busy ? 'Mengunggah…' : title}</span>
            {hint && (
                <span className="text-xs text-muted-foreground">{hint}</span>
            )}
        </label>
    );
}
