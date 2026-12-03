<?php

namespace App\Cms\Resources;

use App\Cms\CmsTime;
use App\Cms\Field;
use App\Models\Article;
use App\Models\Ticker;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\Rule;

class TickerResource extends ScheduledResource
{
    private const MAX_LENGTH = 90;

    public function key(): string
    {
        return 'teks-berjalan';
    }

    public function title(): string
    {
        return 'Teks Berjalan';
    }

    public function singular(): string
    {
        return 'teks';
    }

    public function model(): string
    {
        return Ticker::class;
    }

    public function layout(): string
    {
        return 'ticker';
    }

    public function formMode(): string
    {
        return 'panel';
    }

    public function perPage(): int
    {
        return 20;
    }

    public function reorderable(): bool
    {
        return true;
    }

    public function toggles(User $user): array
    {
        return ['is_active'];
    }

    public function query(User $user): Builder
    {
        return Ticker::query()->with('article')->orderBy('sort_order')->latest('id');
    }

    public function searchable(): array
    {
        return ['title'];
    }

    public function extra(User $user): array
    {
        $live = Ticker::query()
            ->with('article')
            ->where('is_active', true)
            ->where(fn (Builder $query) => $query->whereNull('starts_at')->orWhere('starts_at', '<=', now()))
            ->where(fn (Builder $query) => $query->whereNull('ends_at')->orWhere('ends_at', '>=', now()))
            ->orderBy('sort_order')
            ->get();

        return [
            'preview' => $live->map(fn (Ticker $ticker): array => ['id' => $ticker->id, 'title' => $ticker->title])->all(),
        ];
    }

    public function columns(): array
    {
        return [
            $this->column('title', 'Teks', 'title'),
            $this->column('period', 'Periode'),
            $this->column('is_active', 'Aktif', 'toggle'),
        ];
    }

    public function row(Model $record): array
    {
        $ticker = $this->typed($record, Ticker::class);

        return [
            'title' => [
                'title' => $ticker->title,
                'subtitle' => $ticker->article ? 'Tautan ke berita terkait' : ($ticker->url ?? 'Tanpa tautan'),
            ],
            'period' => CmsTime::period($ticker->starts_at, $ticker->ends_at),
            'is_active' => $ticker->is_active,
        ];
    }

    public function formMeta(User $user, ?Model $record): array
    {
        return ['submitLabel' => 'Simpan Teks'];
    }

    public function fields(User $user, ?Model $record): array
    {
        $selected = $record === null ? null : $this->typed($record, Ticker::class)->article_id;

        // 100 berita terbaru, ditambah berita yang sedang terpilih.
        $articles = Article::query()->published()->latest('published_at')->limit(100)->get()
            ->when($selected, fn ($list) => $list->concat(Article::query()->whereKey($selected)->get()))
            ->mapWithKeys(fn (Article $article): array => [(int) $article->id => $article->title])
            ->all();

        [$start, $end, $active] = $this->scheduleFields('Langsung aktifkan');

        return [
            Field::textarea('title', 'Teks')->required()->rows(3)->maxLength(self::MAX_LENGTH)->placeholder('Maksimal '.self::MAX_LENGTH.' karakter'),
            Field::select('article_id', 'Tautan Berita', $articles, 'Pilih berita terkait'),
            Field::text('url', 'Atau alamat lain')->placeholder('/kontak-kami atau https://...'),
            $start,
            $end,
            $active,
        ];
    }

    public function rules(User $user, ?Model $record): array
    {
        return [
            'title' => ['required', 'string', 'max:'.self::MAX_LENGTH],
            'article_id' => ['nullable', 'integer', Rule::exists('articles', 'id')],
            'url' => ['nullable', 'string', 'max:500', 'regex:#^(/(?!/)|https?://)\S*$#'],
            ...$this->scheduleRules(),
        ];
    }

    public function save(User $user, Model $record, array $data): void
    {
        $record->fill($this->scheduleData($record, $data))->save();
    }
}
