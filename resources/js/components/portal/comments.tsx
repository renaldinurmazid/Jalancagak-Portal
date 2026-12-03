import { useForm } from '@inertiajs/react';
import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { FieldError, Honeypot } from '@/components/portal/form';
import SectionHeading from '@/components/portal/section-heading';
import { buttonClass, inputClass } from '@/lib/portal';
import { cn } from '@/lib/utils';
import { store } from '@/routes/comments';
import type { Comment, Reply } from '@/types/portal';

export function Avatar({
    initials,
    tone,
    small = false,
}: {
    initials: string;
    tone: number;
    small?: boolean;
}) {
    return (
        <span
            className={cn(
                'flex shrink-0 items-center justify-center rounded-full font-semibold text-white',
                small ? 'size-9 text-xs' : 'size-11 text-sm',
                ['bg-brand', 'bg-flame', 'bg-gray-700'][tone % 3],
            )}
        >
            {initials}
        </span>
    );
}

function Entry({
    comment,
    tone,
    small,
    onReply,
}: {
    comment: Reply;
    tone: number;
    small?: boolean;
    onReply?: () => void;
}) {
    return (
        <div className="flex gap-3.5">
            <Avatar initials={comment.initials} tone={tone} small={small} />
            <div className="min-w-0">
                <p className="font-heading text-sm font-bold">
                    {comment.name}
                    <span className="ml-3 font-portal text-xs font-normal text-gray-500">
                        {comment.time}
                    </span>
                </p>
                <p className="mt-1 text-sm leading-6 break-words whitespace-pre-line text-gray-700">
                    {comment.text}
                </p>
                {onReply && (
                    <button
                        type="button"
                        onClick={onReply}
                        className="mt-1 cursor-pointer text-[13px] text-flame hover:underline"
                    >
                        Balas
                    </button>
                )}
            </div>
        </div>
    );
}

type Props = {
    slug: string;
    comments: Comment[];
    total: number;
    open: boolean;
};

export default function Comments({ slug, comments, total, open }: Props) {
    const [replyingTo, setReplyingTo] = useState<Comment | null>(null);
    const field = useRef<HTMLTextAreaElement>(null);
    const form = useForm<{
        name: string;
        email: string;
        message: string;
        parent_id: number | null;
        website: string;
    }>({ name: '', email: '', message: '', parent_id: null, website: '' });
    const errors = form.errors as Record<string, string | undefined>;

    const reply = (comment: Comment | null) => {
        setReplyingTo(comment);
        form.setData('parent_id', comment?.id ?? null);

        if (comment) {
            field.current?.focus();
        }
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post(store.url(slug), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                setReplyingTo(null);
                form.setData((data) => ({
                    ...data,
                    message: '',
                    parent_id: null,
                }));
            },
        });
    };

    return (
        <section className="mt-6">
            <SectionHeading>Komentar ({total})</SectionHeading>
            {comments.length === 0 && (
                <p className="py-5 text-sm text-gray-500">
                    {open
                        ? 'Belum ada komentar. Jadilah yang pertama.'
                        : 'Belum ada komentar.'}
                </p>
            )}
            <ul>
                {comments.map((comment, index) => (
                    <li
                        key={comment.id}
                        className="border-b border-gray-200 py-5"
                    >
                        <Entry
                            comment={comment}
                            tone={index}
                            onReply={open ? () => reply(comment) : undefined}
                        />
                        {comment.replies.length > 0 && (
                            <ul className="mt-4 space-y-4 border-l-2 border-gray-200 pl-4 sm:ml-[58px]">
                                {comment.replies.map((item) => (
                                    <li key={item.id}>
                                        <Entry comment={item} tone={1} small />
                                    </li>
                                ))}
                            </ul>
                        )}
                    </li>
                ))}
            </ul>

            {open ? (
                <form onSubmit={submit} className="mt-6 rounded bg-surface p-6">
                    <h2 className="font-heading text-lg font-bold">
                        Tinggalkan Komentar
                    </h2>
                    {replyingTo && (
                        <p className="mt-2 text-[13px] text-gray-600">
                            Membalas {replyingTo.name}.{' '}
                            <button
                                type="button"
                                onClick={() => reply(null)}
                                className="cursor-pointer text-flame underline"
                            >
                                Batal
                            </button>
                        </p>
                    )}
                    <FieldError message={errors.form ?? errors.parent_id} />
                    <Honeypot
                        value={form.data.website}
                        onChange={(event) =>
                            form.setData('website', event.target.value)
                        }
                    />
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <label className="text-sm">
                            Nama
                            <input
                                name="name"
                                required
                                maxLength={100}
                                value={form.data.name}
                                onChange={(event) =>
                                    form.setData('name', event.target.value)
                                }
                                placeholder="Tulis nama Anda"
                                className={cn(inputClass, 'mt-2')}
                            />
                            <FieldError message={errors.name} />
                        </label>
                        <label className="text-sm">
                            Email
                            <input
                                type="email"
                                name="email"
                                required
                                value={form.data.email}
                                onChange={(event) =>
                                    form.setData('email', event.target.value)
                                }
                                placeholder="nama@contoh.id"
                                className={cn(inputClass, 'mt-2')}
                            />
                            <FieldError message={errors.email} />
                        </label>
                    </div>
                    <label className="mt-4 block text-sm">
                        Komentar
                        <textarea
                            ref={field}
                            name="message"
                            required
                            rows={4}
                            maxLength={2000}
                            value={form.data.message}
                            onChange={(event) =>
                                form.setData('message', event.target.value)
                            }
                            placeholder="Tulis komentar yang santun"
                            className={cn(inputClass, 'mt-2')}
                        />
                        <FieldError message={errors.message} />
                    </label>
                    <button
                        type="submit"
                        disabled={form.processing}
                        className={cn(buttonClass, 'mt-3')}
                    >
                        Kirim Komentar
                    </button>
                </form>
            ) : (
                <p className="mt-6 rounded bg-surface px-6 py-4 text-sm text-gray-600">
                    Komentar untuk berita ini ditutup.
                </p>
            )}
        </section>
    );
}
