export type CmsShared = {
    roleLabel: string;
    initials: string;
    menu: {
        title: string;
        items: {
            title: string;
            href: string;
            icon: string;
            badge: number;
        }[];
    }[];
    canSettings: boolean;
    messages: number | null;
    notices: { label: string; href: string }[];
};

export type MediaItem = {
    id: number;
    url: string;
    name: string;
    kind: 'gambar' | 'video' | 'dokumen';
    alt: string | null;
    caption: string | null;
    credit: string | null;
    width: number | null;
    height: number | null;
    size: number;
    uploadedAt: string;
    uploader: string | null;
    canModify?: boolean;
};

export type PageInfo = {
    page: number;
    lastPage: number;
    from: number;
    to: number;
    total: number;
};

export type MediaListing = {
    items: MediaItem[];
    search: string;
    kind: string;
    month: string;
    pagination: PageInfo;
};

export type FieldType =
    | 'hidden'
    | 'readonly'
    | 'text'
    | 'textarea'
    | 'email'
    | 'url'
    | 'youtube'
    | 'password'
    | 'number'
    | 'datetime'
    | 'checkbox'
    | 'select'
    | 'segmented'
    | 'radio_cards'
    | 'swatches'
    | 'richtext'
    | 'media'
    | 'gallery'
    | 'tags'
    | 'repeater'
    | 'note'
    | 'metrics'
    | 'action';

export type FieldDefinition = {
    type: FieldType;
    name: string;
    label: string;
    required?: boolean;
    help?: string;
    placeholder?: string;
    prefix?: string;
    side?: boolean;
    card?: string;
    half?: boolean;
    rows?: number;
    maxLength?: number;
    variant?: 'dropzone' | 'avatar';
    fallback?: { url: string; dark: boolean };
    default?: string | number | boolean;
    options?: {
        value: string;
        label: string;
        description?: string;
    }[];
    colors?: string[];
    fields?: FieldDefinition[];
    suggestions?: string[];
    previews?: MediaItem[];
    tone?: Tone;
    items?: { label: string; value: string }[];
    button?: string;
    url?: string;
};

export type RowValue = Record<string, string | number | null>;

export type FieldValue =
    | string
    | number
    | boolean
    | null
    | string[]
    | RowValue[];

export type SubmitButton = {
    label: string;
    set: Record<string, string | boolean>;
};

export type FormDefinition = {
    title: string;
    subtitle: string | null;
    note: string;
    submitLabel: string;
    primary: SubmitButton | null;
    secondary: SubmitButton | null;
    previewUrl: string | null;
    fields: FieldDefinition[];
    values: Record<string, FieldValue>;
    submit: { method: 'post' | 'put'; url: string };
    deleteUrl: string | null;
    softDeletes: boolean;
};

export type Tone =
    | 'success'
    | 'neutral'
    | 'info'
    | 'warning'
    | 'danger'
    | 'purple';

export type Badge = { label: string; tone: Tone };

export type StatColor = 'green' | 'orange' | 'blue' | 'purple' | 'red';

export type Stat = {
    label: string;
    value: number | string;
    hint: string;
    icon: string;
    tone: StatColor;
    trend?: 'up' | 'down' | null;
    href?: string | null;
};

export type Column = {
    key: string;
    label: string;
    type:
        | 'text'
        | 'title'
        | 'media'
        | 'swatch'
        | 'pin'
        | 'document'
        | 'email'
        | 'avatar'
        | 'badge'
        | 'number'
        | 'toggle';
};

export type TitleCell = {
    title: string;
    subtitle?: string | null;
    image?: string | null;
    color?: string;
    initials?: string;
};

export type TableRowData<TCells = Record<string, unknown>> = {
    id: number;
    cells: TCells;
    actions: { key: string; label: string; tone?: Tone }[];
    toggles: string[];
    viewUrl: string | null;
    canEdit: boolean;
    canDelete: boolean;
    canRestore: boolean;
};

export type ResourceMeta = {
    key: string;
    title: string;
    singular: string;
    group: string;
    layout:
        | 'table'
        | 'grid'
        | 'split'
        | 'team'
        | 'ticker'
        | 'comments'
        | 'inbox';
    formMode: 'page' | 'modal' | 'panel';
    createLabel: string;
    searchPlaceholder: string;
    softDeletes: boolean;
    reorderable: boolean;
};

export type ResourcePage = {
    resource: ResourceMeta;
    columns: Column[];
    rows: TableRowData[];
    tabs: { key: string; label: string; count: number }[];
    activeTab: string | null;
    filters: {
        name: string;
        label: string;
        value: string;
        hidden: boolean;
        options: { value: string; label: string }[];
    }[];
    search: string;
    trashed: boolean;
    canCreate: boolean;
    stats: Stat[];
    bulkActions: { key: string; label: string; tone?: Tone }[];
    extra: {
        popularTags?: { id: number; name: string; count: number }[];
        preview?: { id: number; title: string }[];
        slots?: {
            key: string;
            label: string;
            size: string;
            filled: boolean;
        }[];
        banner?: { text: string; href: string };
        exportUrl?: string;
        newCount?: number;
    };
    form: FormDefinition | null;
    pagination: PageInfo;
};
