<?php

namespace App\Http\Controllers\Portal;

use App\Enums\CommentStatus;
use App\Http\Controllers\Controller;
use App\Models\Comment;
use App\Support\Portal\Feed;
use App\Support\Portal\SiteSettings;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class CommentController extends Controller
{
    public function store(Request $request, string $slug): RedirectResponse
    {
        $article = Feed::articles()->where('slug', $slug)->firstOrFail();
        abort_unless($article->allow_comments, 403);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:255'],
            'message' => ['required', 'string', 'max:2000'],
            'parent_id' => ['nullable', 'integer', Rule::exists('comments', 'id')
                ->where('article_id', $article->id)
                ->where('status', CommentStatus::Approved->value)
                ->whereNull('deleted_at')],
        ], [], ['name' => 'nama', 'message' => 'komentar', 'parent_id' => 'komentar yang dibalas']);

        $moderated = SiteSettings::load()->enabled('preferences.comment_moderation');

        // Isian jebakan hanya terisi oleh robot; jawab seolah berhasil.
        if (! $request->filled('website')) {
            $parent = isset($data['parent_id']) ? Comment::query()->whereKey($data['parent_id'])->first() : null;

            Comment::query()->create([
                'article_id' => $article->id,
                // Balasan selalu menempel pada komentar utama.
                'parent_id' => $parent === null ? null : ($parent->parent_id ?? $parent->id),
                'name' => $data['name'],
                'email' => $data['email'],
                'body' => $data['message'],
                'status' => $moderated ? CommentStatus::Pending : CommentStatus::Approved,
                'ip_address' => $request->ip(),
                'user_agent' => Str::limit((string) $request->userAgent(), 500, ''),
            ]);
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $moderated ? 'Komentar terkirim dan menunggu moderasi redaksi.' : 'Komentar terkirim.',
        ]);

        return back();
    }
}
