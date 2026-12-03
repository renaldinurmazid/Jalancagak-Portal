<?php

namespace App\Cms\Resources;

use App\Cms\CmsResource;
use App\Cms\CmsTime;
use App\Cms\Field;
use App\Cms\Initials;
use App\Models\ContactMessage;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ContactMessageResource extends CmsResource
{
    private const STATUSES = ['new' => 'Baru', 'read' => 'Dibaca', 'replied' => 'Dibalas', 'archived' => 'Diarsipkan'];

    public function key(): string
    {
        return 'pesan';
    }

    public function title(): string
    {
        return 'Pesan Masuk';
    }

    public function singular(): string
    {
        return 'pesan';
    }

    public function model(): string
    {
        return ContactMessage::class;
    }

    public function layout(): string
    {
        return 'inbox';
    }

    public function perPage(): int
    {
        return 20;
    }

    public function query(User $user): Builder
    {
        return ContactMessage::query()->latest()->latest('id');
    }

    public function searchable(): array
    {
        return ['name', 'email', 'subject', 'message'];
    }

    public function filters(User $user): array
    {
        return [[
            'name' => 'status',
            'label' => 'Semua Status',
            'options' => self::STATUSES,
            'apply' => fn (Builder $query, string $value) => $query->where('status', $value),
        ]];
    }

    public function stats(User $user): array
    {
        return [];
    }

    public function extra(User $user): array
    {
        return ['newCount' => ContactMessage::query()->where('status', 'new')->count()];
    }

    public function columns(): array
    {
        return [$this->column('subject', 'Pesan')];
    }

    public function row(Model $record): array
    {
        $message = $this->typed($record, ContactMessage::class);

        return [
            'name' => $message->name,
            'initials' => Initials::of($message->name),
            'email' => $message->email,
            'phone' => $message->phone,
            'subject' => $message->subject,
            'preview' => Str::limit($message->message, 70),
            'body' => $message->message,
            'time' => CmsTime::short($message->created_at),
            'date' => CmsTime::display($message->created_at),
            'unread' => $message->status === 'new',
            'status' => self::STATUSES[$message->status] ?? $message->status,
            'reply' => $message->reply_body,
            'repliedAt' => $message->replied_at ? CmsTime::display($message->replied_at) : null,
        ];
    }

    public function canCreate(User $user): bool
    {
        return false;
    }

    public function actions(User $user, Model $record): array
    {
        return $this->typed($record, ContactMessage::class)->status === 'new'
            ? [['key' => 'read', 'label' => 'Tandai dibaca']]
            : [];
    }

    public function runAction(User $user, Model $record, string $action): string
    {
        $this->save($user, $record, ['status' => 'read']);

        return '';
    }

    public function opened(User $user, Model $record): void
    {
        $message = $this->typed($record, ContactMessage::class);

        if ($message->status === 'new') {
            $this->save($user, $message, ['status' => 'read']);
        }
    }

    public function fields(User $user, ?Model $record): array
    {
        return [
            Field::readonly('name', 'Nama'),
            Field::readonly('email', 'Email'),
            Field::readonly('phone', 'Telepon'),
            Field::readonly('subject', 'Subjek'),
            Field::readonly('message', 'Pesan'),
            Field::select('status', 'Status', self::STATUSES)->required()->card('Penanganan')->side(),
            Field::readonly('consented_at', 'Menyetujui Kebijakan Privasi')->card('Penanganan')->side(),
        ];
    }

    protected function value(Model $record, Field $field): mixed
    {
        $message = $this->typed($record, ContactMessage::class);

        return $field->name() === 'consented_at'
            ? CmsTime::display($message->consented_at)
            : parent::value($record, $field);
    }

    public function rules(User $user, ?Model $record): array
    {
        return ['status' => ['required', Rule::in(array_keys(self::STATUSES))]];
    }

    public function save(User $user, Model $record, array $data): void
    {
        $message = $this->typed($record, ContactMessage::class);
        $message->fill($data);

        if ($message->isDirty('status')) {
            $message->forceFill(['handled_by' => $user->id, 'handled_at' => now()]);
        }

        $message->save();
    }
}
