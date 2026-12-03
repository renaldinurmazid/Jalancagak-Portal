import Image from '@tiptap/extension-image';
import { EditorContent, Node, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
    Bold,
    Heading2,
    ImagePlus,
    Italic,
    Link2,
    List,
    ListOrdered,
    Quote,
    Redo2,
    Strikethrough,
    Underline,
    Undo2,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Fragment } from 'react';
import MediaPicker from '@/components/cms/media-picker';
import { cn } from '@/lib/utils';

/** Sumber kutipan: <blockquote><p>…</p><footer>…</footer></blockquote>. */
const QuoteSource = Node.create({
    name: 'quoteSource',
    group: 'block',
    content: 'inline*',
    parseHTML: () => [{ tag: 'footer' }],
    renderHTML: () => ['footer', 0],
});

type Props = {
    id: string;
    value: string;
    onChange: (html: string) => void;
};

const buttonClass =
    'flex size-8 cursor-pointer items-center justify-center rounded text-muted-foreground hover:bg-accent hover:text-accent-foreground disabled:cursor-default disabled:opacity-40';

export default function RichTextEditor({ id, value, onChange }: Props) {
    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                heading: { levels: [2, 3] },
                link: { openOnClick: false },
            }),
            Image,
            QuoteSource,
        ],
        content: value,
        editorProps: {
            attributes: {
                id,
                class: 'cms-prose min-h-80 px-5 py-4 outline-none',
                role: 'textbox',
                'aria-multiline': 'true',
            },
        },
        onUpdate: ({ editor: current }) => {
            onChange(current.isEmpty ? '' : current.getHTML());
        },
    });

    // Perbarui tombol yang aktif saat kursor berpindah.
    const active = useEditorState({
        editor,
        selector: ({ editor: current }) => ({
            bold: current.isActive('bold'),
            italic: current.isActive('italic'),
            underline: current.isActive('underline'),
            strike: current.isActive('strike'),
            h2: current.isActive('heading', { level: 2 }),
            h3: current.isActive('heading', { level: 3 }),
            bullet: current.isActive('bulletList'),
            ordered: current.isActive('orderedList'),
            quote: current.isActive('blockquote'),
            link: current.isActive('link'),
            canUndo: current.can().undo(),
            canRedo: current.can().redo(),
        }),
    });

    const chain = () => editor.chain().focus();

    const editLink = () => {
        const current = editor.getAttributes('link').href as string | undefined;
        const href = window.prompt(
            'Alamat tautan (kosongkan untuk menghapus)',
            current ?? 'https://',
        );

        if (href === null) {
            return;
        }

        if (href.trim() === '' || href === 'https://') {
            chain().extendMarkRange('link').unsetLink().run();
        } else {
            chain()
                .extendMarkRange('link')
                .setLink({ href: href.trim() })
                .run();
        }
    };

    type Tool = [string, LucideIcon, () => void, boolean?, boolean?];
    const groups: Tool[][] = [
        [
            [
                'Judul bagian',
                Heading2,
                () => chain().toggleHeading({ level: 2 }).run(),
                active.h2,
            ],
            ['Tebal', Bold, () => chain().toggleBold().run(), active.bold],
            [
                'Miring',
                Italic,
                () => chain().toggleItalic().run(),
                active.italic,
            ],
            [
                'Garis bawah',
                Underline,
                () => chain().toggleUnderline().run(),
                active.underline,
            ],
            [
                'Coret',
                Strikethrough,
                () => chain().toggleStrike().run(),
                active.strike,
            ],
        ],
        [
            [
                'Daftar poin',
                List,
                () => chain().toggleBulletList().run(),
                active.bullet,
            ],
            [
                'Daftar nomor',
                ListOrdered,
                () => chain().toggleOrderedList().run(),
                active.ordered,
            ],
            [
                'Kutipan',
                Quote,
                () => chain().toggleBlockquote().run(),
                active.quote,
            ],
            ['Tautan', Link2, editLink, active.link],
        ],
        [
            [
                'Urungkan',
                Undo2,
                () => chain().undo().run(),
                false,
                !active.canUndo,
            ],
            [
                'Ulangi',
                Redo2,
                () => chain().redo().run(),
                false,
                !active.canRedo,
            ],
        ],
    ];
    const block = active.h2 ? '2' : active.h3 ? '3' : '0';

    return (
        <div className="overflow-hidden rounded-md border border-input focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/25">
            <div
                role="toolbar"
                aria-label="Format teks"
                className="flex flex-wrap items-center gap-0.5 border-b bg-muted px-3 py-2"
            >
                <select
                    aria-label="Gaya paragraf"
                    value={block}
                    className="mr-1 h-8 cursor-pointer rounded-md border border-input bg-background px-2 text-[13px] outline-none"
                    onChange={(event) => {
                        const level = Number(event.target.value);

                        if (level === 2 || level === 3) {
                            chain().setHeading({ level }).run();
                        } else {
                            chain().setParagraph().run();
                        }
                    }}
                >
                    <option value="0">Paragraf</option>
                    <option value="2">Judul</option>
                    <option value="3">Subjudul</option>
                </select>
                {groups.map((tools, index) => (
                    <Fragment key={index}>
                        {index > 0 && (
                            <span className="mx-2 h-5 w-px bg-input" />
                        )}
                        {tools.map(([label, Icon, run, pressed, disabled]) => (
                            <button
                                key={label}
                                type="button"
                                title={label}
                                aria-label={label}
                                aria-pressed={pressed}
                                disabled={disabled}
                                onClick={run}
                                className={cn(
                                    buttonClass,
                                    pressed &&
                                        'bg-accent text-accent-foreground',
                                )}
                            >
                                <Icon className="size-4" />
                            </button>
                        ))}
                        {index === 1 && (
                            <MediaPicker
                                onSelect={(media) =>
                                    chain()
                                        .setImage({
                                            src: media.url,
                                            alt: media.alt ?? '',
                                        })
                                        .run()
                                }
                                trigger={
                                    <button
                                        type="button"
                                        title="Sisipkan gambar"
                                        aria-label="Sisipkan gambar"
                                        className={buttonClass}
                                    >
                                        <ImagePlus className="size-4" />
                                    </button>
                                }
                            />
                        )}
                    </Fragment>
                ))}
            </div>
            <EditorContent editor={editor} />
        </div>
    );
}
