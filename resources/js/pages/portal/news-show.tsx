import { Head } from '@inertiajs/react';
import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { toast } from 'sonner';
import { Badge, GridCard, Meta } from '@/components/portal/article-cards';
import { NewsletterCard } from '@/components/portal/newsletter';
import { Breadcrumb } from '@/components/portal/page-hero';
import SectionHeading from '@/components/portal/section-heading';
import {
    AdBox,
    PopularTags,
    TagList,
    Trending,
} from '@/components/portal/sidebar';
import SocialLinks from '@/components/portal/social-links';
import type { Network } from '@/components/portal/social-links';
import { buttonClass, container, demoNotice, inputClass } from '@/lib/portal';
import { cn } from '@/lib/utils';
import { category } from '@/routes/news';
import type {
    ArticleBlock,
    ArticleCard,
    ArticleDetail,
    Comment,
    Tag,
} from '@/types/portal';

type Props = {
    article: ArticleDetail;
    related: ArticleCard[];
    trending: ArticleCard[];
    popularTags: Tag[];
};

function share(network: Network, title: string): void {
    const url = window.location.href;
    const targets: Partial<Record<Network, string>> = {
        Facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
        X: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
    };
    const target = targets[network];

    if (target) {
        window.open(target, '_blank', 'noopener,noreferrer');

        return;
    }

    // Instagram dan YouTube tidak punya tautan berbagi, jadi salin alamatnya.
    if (!navigator.clipboard) {
        toast.error('Peramban tidak mengizinkan penyalinan tautan.');

        return;
    }

    navigator.clipboard.writeText(url).then(
        () => toast.success('Tautan artikel disalin.'),
        () => toast.error('Tautan gagal disalin.'),
    );
}

function Block({ block }: { block: ArticleBlock }) {
    switch (block.type) {
        case 'heading':
            return (
                <h2 className="font-heading text-2xl font-bold text-ink">
                    {block.text}
                </h2>
            );
        case 'quote':
            return (
                <blockquote className="border-l-4 border-flame bg-cream px-7 py-6">
                    <p className="font-heading text-lg leading-7 font-bold text-ink">
                        “{block.text}”
                    </p>
                    <footer className="mt-2 text-xs text-flame">
                        {block.source}
                    </footer>
                </blockquote>
            );
        case 'list':
            return (
                <ol className="list-decimal space-y-2 pl-5">
                    {block.items.map((item) => (
                        <li key={item}>{item}</li>
                    ))}
                </ol>
            );
        default:
            return <p>{block.text}</p>;
    }
}

function Avatar({ initials, tone }: { initials: string; tone: number }) {
    return (
        <span
            className={cn(
                'flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white',
                ['bg-brand', 'bg-flame', 'bg-gray-700'][tone % 3],
            )}
        >
            {initials}
        </span>
    );
}

function Comments({ comments }: { comments: Comment[] }) {
    const [message, setMessage] = useState('');
    const field = useRef<HTMLTextAreaElement>(null);

    const reply = (name: string) => {
        setMessage(`@${name} `);
        field.current?.focus();
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        event.currentTarget.reset();
        setMessage('');
        demoNotice('Komentar belum disimpan.');
    };

    return (
        <section className="mt-6">
            <SectionHeading>Komentar ({comments.length})</SectionHeading>
            {comments.length === 0 && (
                <p className="py-5 text-sm text-gray-500">
                    Belum ada komentar. Jadilah yang pertama.
                </p>
            )}
            <ul>
                {comments.map((comment, index) => (
                    <li
                        key={comment.name}
                        className="flex gap-3.5 border-b border-gray-200 py-5"
                    >
                        <Avatar initials={comment.initials} tone={index} />
                        <div>
                            <p className="font-heading text-sm font-bold">
                                {comment.name}
                                <span className="ml-3 font-portal text-xs font-normal text-gray-500">
                                    {comment.time}
                                </span>
                            </p>
                            <p className="mt-1 text-sm leading-6 text-gray-700">
                                {comment.text}
                            </p>
                            <button
                                type="button"
                                onClick={() => reply(comment.name)}
                                className="mt-1 cursor-pointer text-[13px] text-flame hover:underline"
                            >
                                Balas
                            </button>
                        </div>
                    </li>
                ))}
            </ul>

            <form onSubmit={submit} className="mt-6 rounded bg-surface p-6">
                <h2 className="font-heading text-lg font-bold">
                    Tinggalkan Komentar
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <label className="text-sm">
                        Nama
                        <input
                            name="name"
                            required
                            placeholder="Tulis nama Anda"
                            className={cn(inputClass, 'mt-2')}
                        />
                    </label>
                    <label className="text-sm">
                        Email
                        <input
                            type="email"
                            name="email"
                            required
                            placeholder="nama@contoh.id"
                            className={cn(inputClass, 'mt-2')}
                        />
                    </label>
                </div>
                <label className="mt-4 block text-sm">
                    Komentar
                    <textarea
                        ref={field}
                        name="message"
                        required
                        rows={4}
                        value={message}
                        onChange={(event) => setMessage(event.target.value)}
                        placeholder="Tulis komentar yang santun"
                        className={cn(inputClass, 'mt-2')}
                    />
                </label>
                <button type="submit" className={cn(buttonClass, 'mt-3')}>
                    Kirim Komentar
                </button>
            </form>
        </section>
    );
}

export default function NewsShow({
    article,
    related,
    trending,
    popularTags,
}: Props) {
    return (
        <>
            <Head title={article.title}>
                <meta name="description" content={article.excerpt} />
            </Head>
            <div
                className={cn(
                    container,
                    'grid gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_368px]',
                )}
            >
                <div className="min-w-0">
                    <article>
                        <Breadcrumb
                            items={[
                                {
                                    label: article.section.name,
                                    href: category.url(article.section.slug),
                                },
                                { label: article.category },
                            ]}
                        />
                        <div className="mt-4">
                            <Badge>{article.category}</Badge>
                        </div>
                        <h1 className="mt-3 font-heading text-3xl font-bold sm:text-[40px] sm:leading-[50px]">
                            {article.title}
                        </h1>
                        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <Avatar
                                    initials={article.author.initials}
                                    tone={0}
                                />
                                <div>
                                    <p className="font-heading text-sm font-bold">
                                        {article.author.name}
                                    </p>
                                    <div className="flex flex-wrap gap-x-3.5 text-gray-500">
                                        <Meta icon="date">
                                            {article.fullDate}
                                        </Meta>
                                        <Meta icon="time">
                                            {article.readingMinutes} menit baca
                                        </Meta>
                                        <Meta icon="comments">
                                            {article.commentList.length}{' '}
                                            komentar
                                        </Meta>
                                    </div>
                                </div>
                            </div>
                            <SocialLinks
                                onSelect={(network) =>
                                    share(network, article.title)
                                }
                            />
                        </div>
                        <figure className="mt-5">
                            <img
                                src={article.image}
                                alt=""
                                className="aspect-[7/4] w-full rounded object-cover object-top"
                            />
                            <figcaption className="mt-2 text-xs text-gray-500">
                                {article.caption}
                            </figcaption>
                        </figure>
                        <div className="mt-5 space-y-5 text-base leading-7 text-gray-700">
                            {article.body.map((block, index) => (
                                <Block key={index} block={block} />
                            ))}
                        </div>
                        <div className="mt-8 flex flex-wrap items-center gap-3">
                            <span className="text-sm">Tag:</span>
                            <TagList
                                tags={article.tags}
                                active={article.tags[0]?.slug}
                            />
                        </div>
                        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded bg-surface px-6 py-4">
                            <p className="font-heading text-sm font-bold">
                                Bagikan artikel ini
                            </p>
                            <SocialLinks
                                size="lg"
                                onSelect={(network) =>
                                    share(network, article.title)
                                }
                            />
                        </div>
                    </article>

                    <section className="mt-6">
                        <SectionHeading>Berita Terkait</SectionHeading>
                        <div className="mt-6 grid gap-6 sm:grid-cols-3">
                            {related.map((item) => (
                                <GridCard key={item.slug} article={item} />
                            ))}
                        </div>
                    </section>

                    {/* key mengosongkan formulir saat pindah artikel. */}
                    <Comments
                        key={article.slug}
                        comments={article.commentList}
                    />
                </div>

                <aside className="space-y-8">
                    <Trending articles={trending} />
                    <PopularTags
                        tags={popularTags}
                        active={article.tags[0]?.slug}
                    />
                    <AdBox />
                    <NewsletterCard />
                </aside>
            </div>
        </>
    );
}
