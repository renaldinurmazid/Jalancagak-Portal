import { useHttp } from '@inertiajs/react';
import { useState } from 'react';
import { toast } from 'sonner';
import { store } from '@/routes/admin/media';
import type { MediaItem } from '@/types/cms';

/** Unggah satu atau beberapa berkas secara berurutan. */
export function useUpload() {
    const http = useHttp<{ file: File | null }, MediaItem>({ file: null });
    const [uploading, setUploading] = useState(false);

    const upload = async (
        files: File[],
        onUploaded: (media: MediaItem) => void,
    ) => {
        setUploading(true);

        for (const file of files) {
            let reported = false;
            http.transform(() => ({ file }));

            try {
                const media = await http.post(store.url(), {
                    onError: (errors) => {
                        reported = true;
                        toast.error(
                            `${file.name}: ${errors.file ?? 'gagal diunggah.'}`,
                        );
                    },
                });

                if (media?.id) {
                    onUploaded(media);
                }
            } catch {
                if (!reported) {
                    toast.error(
                        `${file.name} gagal diunggah. Periksa format dan ukurannya.`,
                    );
                }
            }
        }

        setUploading(false);
    };

    return { upload, uploading };
}
