<?php

namespace App\Http\Controllers\Admin;

use App\Cms\CmsTime;
use App\Cms\Initials;
use App\Enums\CommentStatus;
use App\Enums\ContentStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\ArticleDailyView;
use App\Models\Category;
use App\Models\Comment;
use App\Models\NewsletterSubscriber;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    private const RANGES = [12, 30];

    public function __invoke(Request $request): Response
    {
        $user = $request->user() ?? abort(403);

        // Akun tanpa peran tetap bisa membuka halaman ini, tanpa data.
        if (! $user->canAccessCms()) {
            return Inertia::render('dashboard', ['overview' => null]);
        }

        $manages = $user->hasRole(UserRole::Admin, UserRole::Editor);
        $days = (int) (is_string($request->query('hari')) ? $request->query('hari') : 12);
        $days = in_array($days, self::RANGES, true) ? $days : 12;

        return Inertia::render('dashboard', [
            'overview' => [
                'stats' => $this->stats($user),
                'latest' => $this->latest($user),
                'chart' => $this->chart($user, $days),
                'popular' => $this->popular($user),
                'comments' => $manages ? $this->comments() : null,
                'categories' => $this->categories($user),
                'pendingComments' => $manages ? Comment::query()->where('status', CommentStatus::Pending)->count() : null,
                'review' => $manages ? Article::query()->where('status', ContentStatus::Review)->count() : null,
            ],
        ]);
    }

    /**
     * Penulis hanya melihat angka dari beritanya sendiri.
     *
     * @return Builder<Article>
     */
    private function scope(User $user): Builder
    {
        return Article::query()->when(
            ! $user->hasRole(UserRole::Admin, UserRole::Editor),
            fn (Builder $query) => $query->where('author_id', $user->id),
        );
    }

    /** Tanggal hari ini menurut WIB, sebagai tanggal polos. */
    private function today(): CarbonImmutable
    {
        return CarbonImmutable::parse(CmsTime::local(now())->toDateString());
    }

    /** @return Builder<ArticleDailyView> */
    private function views(User $user, CarbonImmutable $from, CarbonImmutable $to): Builder
    {
        return ArticleDailyView::query()
            ->whereIn('article_id', $this->scope($user)->select('id'))
            ->whereDate('date', '>=', $from)
            ->whereDate('date', '<=', $to);
    }

    /**
     * @return list<array{label: string, value: int, hint: string, trend: string|null, icon: string, tone: string, href: string|null}>
     */
    private function stats(User $user): array
    {
        $today = $this->today();
        $readers = (int) $this->views($user, $today, $today)->sum('views');
        $yesterday = (int) $this->views($user, $today->subDay(), $today->subDay())->sum('views');
        $weekly = $this->scope($user)->published()->where('published_at', '>=', now()->subWeek())->count();
        $articles = fn (): string => route('admin.resources.index', 'berita', false);

        $stats = [
            $this->stat('Total Berita', $this->scope($user)->count(), "{$weekly} berita minggu ini", 'up', 'article', 'green', $articles()),
            $this->stat('Pembaca Hari Ini', $readers, $this->change($readers, $yesterday, 'dari kemarin'), $readers >= $yesterday ? 'up' : 'down', 'eye', 'orange'),
        ];

        if ($user->hasRole(UserRole::Admin)) {
            $new = NewsletterSubscriber::query()->where('created_at', '>=', now()->subMonth())->count();
            $stats[] = $this->stat('Pelanggan Buletin', NewsletterSubscriber::query()->where('status', 'active')->count(), "{$new} baru bulan ini", 'up', 'subscriber', 'blue', route('admin.resources.index', 'pelanggan', false));
        } else {
            $stats[] = $this->stat('Draf', $this->scope($user)->where('status', ContentStatus::Draft)->count(), 'Belum diajukan', null, 'edit', 'blue', route('admin.resources.index', ['resource' => 'berita', 'tab' => 'draf'], false));
        }

        if ($user->hasRole(UserRole::Admin, UserRole::Editor)) {
            $pending = Comment::query()->where('status', CommentStatus::Pending)->count();
            $stats[] = $this->stat('Komentar Masuk', Comment::query()->count(), "{$pending} menunggu moderasi", null, 'comment', 'purple', route('admin.resources.index', 'komentar', false));
        } else {
            $stats[] = $this->stat('Menunggu Review', $this->scope($user)->where('status', ContentStatus::Review)->count(), 'Sedang ditinjau redaktur', null, 'send', 'purple', route('admin.resources.index', ['resource' => 'berita', 'tab' => 'review'], false));
        }

        return $stats;
    }

    /**
     * @return array{label: string, value: int, hint: string, trend: string|null, icon: string, tone: string, href: string|null}
     */
    private function stat(string $label, int $value, string $hint, ?string $trend, string $icon, string $tone, ?string $href = null): array
    {
        return compact('label', 'value', 'hint', 'trend', 'icon', 'tone', 'href');
    }

    private function change(int $now, int $before, string $suffix): string
    {
        if ($before === 0) {
            return "Belum ada pembanding {$suffix}";
        }

        $percent = (int) round(($now - $before) / $before * 100);

        return ($percent > 0 ? '+' : '')."{$percent}% {$suffix}";
    }

    /** @return list<array<string, mixed>> */
    private function latest(User $user): array
    {
        return array_values($this->scope($user)
            ->with('cover')
            // Yang terjadwal belum menjadi berita terbaru.
            ->where(fn (Builder $query) => $query->whereNull('published_at')->orWhere('published_at', '<=', now()))
            ->latest('updated_at')
            ->orderByDesc('published_at')
            ->latest('id')
            ->limit(2)
            ->get()
            ->map(fn (Article $article): array => [
                'id' => $article->id,
                'title' => $article->title,
                'image' => $article->cover?->url(),
                'date' => CmsTime::display($article->published_at ?? $article->updated_at),
                'status' => ['label' => $article->status === ContentStatus::Published ? 'Terbit' : $article->status->label(),
                    'tone' => $article->status === ContentStatus::Published ? 'success' : 'neutral'],
                'href' => route('admin.articles.preview', $article->id, false),
            ])->all());
    }

    /**
     * @return array{days: int, range: string, points: list<array{label: string, mobile: int, desktop: int}>}
     */
    private function chart(User $user, int $days): array
    {
        $to = $this->today();
        $from = $to->subDays($days - 1);

        $rows = $this->views($user, $from, $to)
            ->toBase()
            ->selectRaw('date, sum(views) as views, sum(mobile_views) as mobile')
            ->groupBy('date')
            ->get()
            ->keyBy(fn (object $row): string => substr((string) $row->date, 0, 10));

        $points = [];

        for ($day = $from; $day <= $to; $day = $day->addDay()) {
            $row = $rows->get($day->toDateString());
            $mobile = (int) ($row->mobile ?? 0);
            $points[] = [
                'label' => $day->settings(['locale' => 'id'])->translatedFormat('j M'),
                'mobile' => $mobile,
                'desktop' => (int) ($row->views ?? 0) - $mobile,
            ];
        }

        return [
            'days' => $days,
            'range' => CmsTime::period($from, $to),
            'points' => $points,
        ];
    }

    /**
     * Terpopuler dengan perubahan pembaca 7 hari terakhir.
     *
     * @return list<array<string, mixed>>
     */
    private function popular(User $user): array
    {
        $today = $this->today();

        return array_values($this->scope($user)->published()->with(['cover', 'category'])->orderByDesc('views_count')->limit(6)->get()
            ->map(function (Article $article) use ($today): array {
                $sum = fn (CarbonImmutable $from, CarbonImmutable $to): int => (int) $article->dailyViews()
                    ->whereDate('date', '>=', $from)->whereDate('date', '<=', $to)->sum('views');
                $now = $sum($today->subDays(6), $today);
                $before = $sum($today->subDays(13), $today->subDays(7));

                return [
                    'id' => $article->id,
                    'title' => $article->title,
                    'image' => $article->cover?->url(),
                    'category' => $article->category?->name,
                    'views' => $article->views_count,
                    'change' => $before === 0 ? null : round(($now - $before) / $before * 100, 1),
                    'href' => route('admin.articles.preview', $article->id, false),
                ];
            })->all());
    }

    /** @return list<array<string, mixed>> */
    private function comments(): array
    {
        return array_values(Comment::query()->whereIn('status', [CommentStatus::Pending, CommentStatus::Approved])
            ->orderByRaw('case when status = ? then 0 else 1 end', [CommentStatus::Pending->value])
            ->latest()->latest('id')->limit(3)->get()
            ->map(fn (Comment $comment): array => [
                'id' => $comment->id,
                'name' => $comment->name,
                'initials' => Initials::of($comment->name),
                'time' => CmsTime::ago($comment->created_at),
                'body' => $comment->body,
                'status' => [
                    'label' => $comment->status->label(),
                    'tone' => $comment->status === CommentStatus::Pending ? 'warning' : 'success',
                ],
            ])->all());
    }

    /**
     * Jumlah berita per rubrik utama, termasuk sub-rubriknya.
     *
     * @return list<array{name: string, count: int}>
     */
    private function categories(User $user): array
    {
        $counts = $this->scope($user)->toBase()->selectRaw('category_id, count(*) as total')->groupBy('category_id')->pluck('total', 'category_id');

        return array_values(Category::query()->whereNull('parent_id')->where('show_in_menu', true)->get()
            ->map(fn (Category $category): array => [
                'name' => $category->name,
                'count' => (int) collect($category->selfAndDescendantIds())->sum(fn (int $id): int => (int) ($counts[$id] ?? 0)),
            ])
            ->sortByDesc('count')
            ->all());
    }
}
