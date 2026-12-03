export type Tag = { name: string; slug: string };

export type Ad = { title: string; image: string; alt: string; href: string };

export type SocialNetwork = 'facebook' | 'x' | 'instagram' | 'youtube';

export type PortalShared = {
    today: string;
    year: number;
    site: { name: string; tagline: string; description: string };
    logo: { light: string; dark: string };
    /** Rubrik menu sesuai urutan di CMS. */
    categories: Tag[];
    pages: { label: string; href: string }[];
    socials: { network: SocialNetwork; url: string }[];
    tickers: { id: number; title: string; href: string | null }[];
    newsletterForm: boolean;
    headerAd: Ad | null;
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

export type Reply = {
    id: number;
    name: string;
    initials: string;
    time: string;
    text: string;
};

export type Comment = Reply & { replies: Reply[] };

export type Correction = {
    id: number;
    type: string;
    date: string;
    note: string;
};

export type ArticleDetail = ArticleCard & {
    fullDate: string;
    author: { name: string; initials: string };
    readingMinutes: number;
    section: Tag | null;
    categoryLink: Tag | null;
    tags: Tag[];
    caption: string;
    /** HTML dari CMS yang sudah dibersihkan di server. */
    body: string;
    sponsored: boolean;
    allowComments: boolean;
    metaTitle: string;
    metaDescription: string;
    corrections: Correction[];
    commentList: Comment[];
    commentTotal: number;
};

export type SidebarProps = {
    trending: ArticleCard[];
    popularTags: Tag[];
    sidebarAds: { top: Ad | null; bottom: Ad | null };
};

export type Video = {
    slug: string;
    title: string;
    category: string;
    image: string;
    /** Kosong bila durasi belum diisi. */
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
    id: number;
    initials: string;
    name: string;
    role: string;
    email: string | null;
    photo: string | null;
};

export type Contact = {
    address: string;
    phone: string;
    hours: string;
    emails: string[];
};

/** Pengantar halaman berformat khusus yang naskahnya diisi dari CMS. */
export type PageIntro = { title: string; description: string; html: string };
