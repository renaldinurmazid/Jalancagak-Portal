<?php

namespace App\Http\Middleware;

use App\Cms\CmsMenu;
use App\Cms\Initials;
use App\Enums\CommentStatus;
use App\Enums\ContentStatus;
use App\Enums\UserRole;
use App\Models\Article;
use App\Models\Comment;
use App\Models\ContactMessage;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'cms' => fn () => $this->cms($request),
            'auth' => [
                'user' => $request->user(),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }

    /**
     * @param  array<string, string>  $route
     * @return array{label: string, href: string}|null
     */
    private function notice(int $count, string $label, array $route): ?array
    {
        return $count === 0 ? null : [
            'label' => "{$count} {$label}",
            'href' => route('admin.resources.index', $route, false),
        ];
    }

    /**
     * Menu admin; hanya dihitung di halaman admin.
     *
     * @return array<string, mixed>|null
     */
    private function cms(Request $request): ?array
    {
        $user = $request->user();

        if (! $user instanceof User || ! $user->canAccessCms() || ! $request->is('dashboard', 'admin/*', 'settings/*')) {
            return null;
        }

        $manages = $user->hasRole(UserRole::Admin, UserRole::Editor);

        return [
            'roleLabel' => (string) $user->role?->label(),
            'initials' => Initials::of($user->name),
            'menu' => CmsMenu::for($user),
            'canSettings' => $user->hasRole(UserRole::Admin),
            // Angka untuk ikon pesan dan lonceng di bilah atas.
            'messages' => $manages ? ContactMessage::query()->where('status', 'new')->count() : null,
            'notices' => $manages ? array_values(array_filter([
                $this->notice(Comment::query()->where('status', CommentStatus::Pending)->count(), 'komentar menunggu moderasi', ['resource' => 'komentar', 'tab' => 'menunggu']),
                $this->notice(Article::query()->where('status', ContentStatus::Review)->count(), 'berita menunggu review', ['resource' => 'berita', 'tab' => 'review']),
                $this->notice(ContactMessage::query()->where('status', 'new')->count(), 'pesan baru', ['resource' => 'pesan']),
            ])) : [],
        ];
    }
}
