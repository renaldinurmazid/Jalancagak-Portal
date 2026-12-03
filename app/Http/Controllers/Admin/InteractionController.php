<?php

namespace App\Http\Controllers\Admin;

use App\Cms\ResourceRegistry;
use App\Cms\Resources\SubscriberResource;
use App\Enums\CommentStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\Comment;
use App\Models\ContactMessage;
use App\Models\NewsletterSubscriber;
use App\Models\Tag;
use App\Models\User;
use App\Support\Portal\Feed;
use App\Support\Portal\PortalData;
use App\Support\Portal\Present;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Mail\Message;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

/** Aksi admin di luar tambah-ubah-hapus: balasan, ekspor, pratinjau, pencarian. */
class InteractionController extends Controller
{
    public function replyComment(Request $request, Comment $comment): RedirectResponse
    {
        $data = $request->validate(['body' => ['required', 'string', 'max:5000']], [], ['body' => 'balasan']);
        $user = $request->user() ?? abort(403);

        $reply = new Comment([
            'article_id' => $comment->article_id,
            // Balasan menempel pada komentar utama.
            'parent_id' => $comment->parent_id ?? $comment->id,
            'name' => $user->name,
            'email' => $user->email,
            'body' => $data['body'],
            'status' => CommentStatus::Approved,
        ]);
        $reply->forceFill(['moderated_by' => $user->id, 'moderated_at' => now()])->save();

        $this->toast('success', 'Balasan ditambahkan.');

        return back();
    }

    public function replyMessage(Request $request, ContactMessage $message): RedirectResponse
    {
        $data = $request->validate([
            'body' => ['required', 'string', 'max:10000'],
            'send' => ['required', 'boolean'],
        ], [], ['body' => 'balasan']);

        $send = (bool) $data['send'];

        if ($send) {
            Mail::raw($data['body'], fn (Message $mail) => $mail->to($message->email, $message->name)->subject("Re: {$message->subject}"));
        }

        $message->fill([
            'reply_body' => $data['body'],
            ...($send ? ['status' => 'replied', 'replied_at' => now()] : []),
        ]);
        $message->forceFill(['handled_by' => $request->user()?->id, 'handled_at' => now()])->save();

        $this->toast('success', match (true) {
            ! $send => 'Draf balasan disimpan.',
            $this->mailIsOnlyLogged() => 'Balasan dicatat di log. Email belum dikonfigurasi, jadi tidak terkirim.',
            default => 'Balasan dikirim.',
        });

        return back();
    }

    public function sendResetLink(User $user): RedirectResponse
    {
        $status = Password::sendResetLink(['email' => $user->email]);

        $this->toast(...match (true) {
            $status !== Password::RESET_LINK_SENT => ['error', 'Tautan belum bisa dikirim. Coba lagi beberapa saat.'],
            $this->mailIsOnlyLogged() => ['warning', 'Tautan dicatat di log. Email belum dikonfigurasi, jadi tidak terkirim.'],
            default => ['success', "Tautan atur ulang dikirim ke {$user->email}."],
        });

        return back();
    }

    public function exportSubscribers(): StreamedResponse
    {
        return response()->streamDownload(function (): void {
            $output = fopen('php://output', 'w') ?: abort(500);
            fputcsv($output, ['Email', 'Status', 'Sumber', 'Terdaftar'], escape: '');

            foreach (NewsletterSubscriber::query()->orderBy('id')->lazy() as $subscriber) {
                fputcsv($output, array_map($this->spreadsheetSafe(...), [
                    $subscriber->email,
                    SubscriberResource::STATUSES[$subscriber->status] ?? $subscriber->status,
                    SubscriberResource::SOURCES[$subscriber->source] ?? '',
                    $subscriber->created_at?->toDateTimeString() ?? '',
                ]), escape: '');
            }

            fclose($output);
        }, 'pelanggan-buletin.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    /** Pratinjau berita dari database dengan tampilan portal. */
    public function previewArticle(Request $request, int $article): Response
    {
        $user = $request->user() ?? abort(403);
        $module = ResourceRegistry::find('berita') ?? abort(404);
        abort_unless($module->allows($user), 403);

        /** @var Article $record */
        $record = $module->query($user)->findOrFail($article);
        $record->load(['category.parent', 'region', 'cover', 'tags', 'author', 'corrections']);

        return Inertia::render('portal/news-show', [
            'preview' => true,
            'activeNav' => Present::section($record->category)?->slug,
            // Halaman portal di luar kelompok route portal, jadi datanya diisi di sini.
            'portal' => PortalData::shared($request, countAds: false),
            'article' => Present::articleDetail($record, withComments: false),
            'related' => [],
            'inArticleAd' => null,
            'sidebarAds' => ['top' => null, 'bottom' => null],
            'trending' => Present::articles(Feed::trending()),
            'popularTags' => Feed::popularTags(),
        ]);
    }

    /** Pencarian di bilah atas: berita, tag, dan pengguna sesuai hak akses. */
    public function search(Request $request): JsonResponse
    {
        $user = $request->user() ?? abort(403);
        $value = $request->query('q');
        $keyword = is_string($value) ? Str::limit(trim($value), 100, '') : '';

        if (mb_strlen($keyword) < 2) {
            return response()->json(['groups' => []]);
        }

        $term = '%'.addcslashes($keyword, '%_\\').'%';
        $groups = [];

        $articles = ResourceRegistry::find('berita');

        if ($articles?->allows($user)) {
            $groups[] = ['title' => 'Berita', 'items' => $articles->query($user)->where('title', 'like', $term)->limit(5)->get()
                ->map(fn ($article): array => [
                    'label' => (string) $article->getAttribute('title'),
                    'href' => $articles->canUpdate($user, $article)
                        ? route('admin.resources.edit', ['berita', $article->getKey()], false)
                        : route('admin.articles.preview', $article->getKey(), false),
                ])->all()];
        }

        if ($user->hasRole(UserRole::Admin, UserRole::Editor)) {
            $groups[] = ['title' => 'Tag', 'items' => Tag::query()->where('name', 'like', $term)->limit(5)->get()
                ->map(fn (Tag $tag): array => [
                    'label' => "#{$tag->name}",
                    'href' => route('admin.resources.index', ['resource' => 'tag', 'form' => $tag->id], false),
                ])->all()];
        }

        if ($user->hasRole(UserRole::Admin)) {
            $groups[] = ['title' => 'Pengguna', 'items' => User::query()
                ->where(fn (Builder $query) => $query->where('name', 'like', $term)->orWhere('email', 'like', $term))
                ->limit(5)->get()
                ->map(fn (User $account): array => [
                    'label' => "{$account->name} · {$account->email}",
                    'href' => route('admin.resources.index', ['resource' => 'pengguna', 'form' => $account->id], false),
                ])->all()];
        }

        return response()->json(['groups' => array_values(array_filter($groups, fn (array $group): bool => $group['items'] !== []))]);
    }

    /** Awalan rumus dinetralkan agar CSV aman dibuka di spreadsheet. */
    private function spreadsheetSafe(string $value): string
    {
        return preg_match('/^[=+\-@\t\r]/', $value) === 1 ? "'{$value}" : $value;
    }

    private function mailIsOnlyLogged(): bool
    {
        return in_array(config('mail.default'), ['log', 'array'], true);
    }

    private function toast(string $type, string $message): void
    {
        Inertia::flash('toast', ['type' => $type, 'message' => $message]);
    }
}
