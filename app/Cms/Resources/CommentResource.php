<?php

namespace App\Cms\Resources;

use App\Cms\CmsResource;
use App\Cms\CmsTime;
use App\Cms\Field;
use App\Cms\Initials;
use App\Enums\CommentStatus;
use App\Models\Article;
use App\Models\Comment;
use App\Models\User;
use Closure;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class CommentResource extends CmsResource
{
    /** @var array<string, array{0: string, 1: CommentStatus, 2: string}> */
    private const ACTIONS = [
        'approve' => ['Setujui', CommentStatus::Approved, 'success'],
        'spam' => ['Spam', CommentStatus::Spam, 'warning'],
        'reject' => ['Tolak', CommentStatus::Rejected, 'neutral'],
    ];

    public function key(): string
    {
        return 'komentar';
    }

    public function title(): string
    {
        return 'Komentar';
    }

    public function singular(): string
    {
        return 'komentar';
    }

    public function model(): string
    {
        return Comment::class;
    }

    public function layout(): string
    {
        return 'comments';
    }

    public function searchPlaceholder(): string
    {
        return 'Cari komentar atau nama...';
    }

    public function query(User $user): Builder
    {
        // Yang menunggu moderasi tampil paling atas.
        return Comment::query()
            ->with('article')
            ->orderByRaw('case when status = ? then 0 else 1 end', [CommentStatus::Pending->value])
            ->latest()
            ->latest('id');
    }

    public function searchable(): array
    {
        return ['name', 'email', 'body'];
    }

    public function tabs(User $user): array
    {
        $status = fn (CommentStatus $status): Closure => fn (Builder $query) => $query->where('status', $status);

        return [
            ['key' => 'semua', 'label' => 'Semua', 'apply' => null],
            ['key' => 'menunggu', 'label' => 'Menunggu', 'apply' => $status(CommentStatus::Pending)],
            ['key' => 'disetujui', 'label' => 'Disetujui', 'apply' => $status(CommentStatus::Approved)],
            ['key' => 'ditolak', 'label' => 'Ditolak', 'apply' => $status(CommentStatus::Rejected)],
            ['key' => 'spam', 'label' => 'Spam', 'apply' => $status(CommentStatus::Spam)],
            ['key' => 'sampah', 'label' => 'Sampah', 'apply' => null, 'trashed' => true],
        ];
    }

    public function filters(User $user): array
    {
        return [[
            'name' => 'berita',
            'label' => 'Semua Berita',
            'options' => Article::query()->has('comments')->latest('published_at')->limit(100)->get()
                ->mapWithKeys(fn (Article $article): array => [(int) $article->id => Str::limit($article->title, 60)])
                ->all(),
            'apply' => fn (Builder $query, string $value) => $query->where('article_id', $value),
        ]];
    }

    public function bulkActions(User $user): array
    {
        return [
            ['key' => 'approve', 'label' => 'Setujui Terpilih'],
            ['key' => 'delete', 'label' => 'Hapus terpilih', 'tone' => 'danger'],
        ];
    }

    public function runBulk(User $user, Collection $records, string $action): string
    {
        if ($action !== 'approve') {
            return parent::runBulk($user, $records, $action);
        }

        foreach ($records as $record) {
            $this->runAction($user, $record, 'approve');
        }

        return "{$records->count()} komentar disetujui.";
    }

    public function columns(): array
    {
        return [$this->column('name', 'Komentar')];
    }

    public function row(Model $record): array
    {
        $comment = $this->typed($record, Comment::class);

        return [
            'name' => $comment->name,
            'email' => $comment->email,
            'initials' => Initials::of($comment->name),
            'time' => CmsTime::ago($comment->created_at),
            'body' => $comment->body,
            'article' => $comment->article?->title,
            'isReply' => $comment->parent_id !== null,
            'pending' => $comment->status === CommentStatus::Pending,
            'status' => $this->badge($comment->status->label(), match ($comment->status) {
                CommentStatus::Approved => 'success',
                CommentStatus::Pending => 'warning',
                CommentStatus::Spam => 'danger',
                CommentStatus::Rejected => 'neutral',
            }),
        ];
    }

    public function canCreate(User $user): bool
    {
        return false;
    }

    public function fields(User $user, ?Model $record): array
    {
        return [
            Field::readonly('name', 'Nama'),
            Field::readonly('email', 'Email'),
            Field::readonly('article', 'Berita'),
            Field::textarea('body', 'Komentar')->rows(6)->required(),
            Field::select('status', 'Status', $this->statusOptions())->required()->card('Moderasi')->side(),
            Field::readonly('ip_address', 'Alamat IP')->card('Moderasi')->side(),
        ];
    }

    protected function value(Model $record, Field $field): mixed
    {
        $comment = $this->typed($record, Comment::class);

        return $field->name() === 'article'
            ? $comment->article?->title
            : parent::value($record, $field);
    }

    public function rules(User $user, ?Model $record): array
    {
        return [
            'body' => ['required', 'string', 'max:5000'],
            'status' => ['required', Rule::in(array_keys($this->statusOptions()))],
        ];
    }

    public function save(User $user, Model $record, array $data): void
    {
        $comment = $this->typed($record, Comment::class);
        $comment->fill($data);

        if ($comment->isDirty('status')) {
            $comment->forceFill(['moderated_by' => $user->id, 'moderated_at' => now()]);
        }

        $comment->save();
    }

    public function actions(User $user, Model $record): array
    {
        $comment = $this->typed($record, Comment::class);
        $actions = [];

        foreach (self::ACTIONS as $key => [$label, $status, $tone]) {
            if ($status !== $comment->status) {
                $actions[] = ['key' => $key, 'label' => $label, 'tone' => $tone];
            }
        }

        return $actions;
    }

    public function runAction(User $user, Model $record, string $action): string
    {
        $status = self::ACTIONS[$action][1];
        $this->save($user, $record, ['status' => $status->value]);

        return "Komentar ditandai: {$status->label()}.";
    }

    /** @return array<string, string> */
    private function statusOptions(): array
    {
        return collect(CommentStatus::cases())
            ->mapWithKeys(fn (CommentStatus $status): array => [$status->value => $status->label()])
            ->all();
    }
}
