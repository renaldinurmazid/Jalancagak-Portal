export type PortalShared = {
    today: string;
    year: number;
    ticker: { title: string; slug: string };
};

export type ArticleCard = {
    slug: string;
    title: string;
    excerpt: string;
    category: string;
    region: string;
    image: string;
    date: string;
    time: string;
    dayKey: string;
    comments: number;
};

export type Tag = { name: string; slug: string };

export type ArticleBlock =
    | { type: 'paragraph'; text: string }
    | { type: 'heading'; text: string }
    | { type: 'quote'; text: string; source: string }
    | { type: 'list'; items: string[] };

export type Comment = {
    name: string;
    initials: string;
    time: string;
    text: string;
};

export type ArticleDetail = ArticleCard & {
    fullDate: string;
    author: { name: string; initials: string };
    readingMinutes: number;
    section: Tag;
    tags: Tag[];
    caption: string;
    body: ArticleBlock[];
    commentList: Comment[];
};

export type Video = {
    slug: string;
    title: string;
    category: string;
    image: string;
    duration: string;
    date: string;
    description: string;
};

export type Album = {
    slug: string;
    title: string;
    category: string;
    image: string;
    photos: number;
    date: string;
    description: string;
};

export type Member = {
    initials: string;
    name: string;
    role: string;
    email: string;
};
