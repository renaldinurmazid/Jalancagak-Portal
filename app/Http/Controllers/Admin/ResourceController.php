<?php

namespace App\Http\Controllers\Admin;

use App\Cms\CmsMenu;
use App\Cms\CmsResource;
use App\Cms\CmsTime;
use App\Cms\Field;
use App\Cms\ResourceRegistry;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletingScope;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Daftar, formulir, dan aksi untuk semua modul di ResourceRegistry.
 *
 * @phpstan-import-type Tab from CmsResource
 */
class ResourceController extends Controller
{
    public function index(Request $request, string $resource): Response
    {
        [$module, $user] = $this->module($request, $resource);

        $tabs = $module->tabs($user);
        $activeTab = collect($tabs)->firstWhere('key', $this->queryString($request, 'tab')) ?? $tabs[0] ?? null;

        $query = $module->query($user);
        $trashed = $activeTab !== null && ($activeTab['trashed'] ?? false);

        if ($activeTab !== null && $activeTab['apply'] !== null) {
            ($activeTab['apply'])($query);
        }

        $filters = [];

        foreach ($module->filters($user) as $filter) {
            $value = $this->queryString($request, $filter['name']);
            $value = array_key_exists($value, $filter['options']) ? $value : '';

            if ($value === 'sampah' && $module->softDeletes()) {
                $trashed = true;
            } elseif ($value !== '') {
                ($filter['apply'])($query, $value);
            }

            $filters[] = [
                'name' => $filter['name'],
                'label' => $filter['label'],
                'value' => $value,
                'hidden' => $filter['hidden'] ?? false,
                'options' => ($filter['hidden'] ?? false) ? [] : collect($filter['options'])
                    ->map(fn (string $label, int|string $key): array => ['value' => (string) $key, 'label' => $label])
                    ->values(),
            ];
        }

        if ($trashed) {
            $this->onlyTrashed($query);
        }

        $search = Str::limit(trim($this->queryString($request, 'cari')), 100, '');
        $columns = $module->searchable();

        if ($search !== '' && $columns !== []) {
            $term = '%'.addcslashes($search, '%_\\').'%';

            $query->where(function (Builder $query) use ($columns, $term): void {
                foreach ($columns as $column) {
                    $query->orWhere($column, 'like', $term);
                }
            });
        }

        $page = $query->paginate($module->perPage(), ['*'], 'halaman')->withQueryString();

        return Inertia::render('admin/resource/index', [
            'resource' => [
                'key' => $module->key(),
                'title' => $module->title(),
                'singular' => $module->singular(),
                'group' => CmsMenu::groupOf($module->key()),
                'layout' => $module->layout(),
                'formMode' => $module->formMode(),
                'createLabel' => $module->createLabel(),
                'searchPlaceholder' => $module->searchPlaceholder(),
                'softDeletes' => $module->softDeletes(),
                'reorderable' => $module->reorderable() && $search === '' && ! $trashed,
            ],
            'columns' => $module->columns(),
            'rows' => collect($page->items())->map(fn (Model $record): array => $this->row($module, $user, $record, $trashed))->values(),
            'tabs' => array_map(fn (array $tab): array => [
                'key' => $tab['key'],
                'label' => $tab['label'],
                'count' => $this->count($module, $user, $tab),
            ], $tabs),
            'activeTab' => $activeTab['key'] ?? null,
            'filters' => $filters,
            'search' => $search,
            'trashed' => $trashed,
            'canCreate' => $module->canCreate($user),
            'stats' => $module->stats($user),
            'bulkActions' => $trashed ? [] : $module->bulkActions($user),
            'extra' => (object) $module->extra($user),
            'form' => $this->inlineForm($request, $module, $user),
            'pagination' => [
                'page' => $page->currentPage(),
                'lastPage' => $page->lastPage(),
                'from' => $page->firstItem() ?? 0,
                'to' => $page->lastItem() ?? 0,
                'total' => $page->total(),
            ],
        ]);
    }

    public function create(Request $request, string $resource): Response|RedirectResponse
    {
        [$module, $user] = $this->module($request, $resource);
        abort_unless($module->canCreate($user), 403);

        return $module->formMode() === 'page'
            ? $this->page($module, $user, null)
            : to_route('admin.resources.index', [$resource, 'form' => 'tambah']);
    }

    public function store(Request $request, string $resource): RedirectResponse
    {
        [$module, $user] = $this->module($request, $resource);
        abort_unless($module->canCreate($user), 403);

        $class = $module->model();
        $record = new $class;
        $data = $request->validate($module->rules($user, null), [], $this->attributes($module->fields($user, null)));

        DB::transaction(fn () => $module->save($user, $record, $data));

        $this->toast('success', ucfirst($module->singular()).' ditambahkan.');

        if ($module->formMode() !== 'page') {
            return $this->backToList($resource);
        }

        return $module->staysOnForm()
            ? to_route('admin.resources.edit', [$resource, $record->getKey()])
            : to_route('admin.resources.index', $resource);
    }

    public function edit(Request $request, string $resource, int $id): Response|RedirectResponse
    {
        [$module, $user] = $this->module($request, $resource);
        $record = $this->activeRecord($module, $user, $id);
        abort_unless($module->canUpdate($user, $record), 403);

        if ($module->formMode() !== 'page') {
            return to_route('admin.resources.index', [$resource, 'form' => $id]);
        }

        $module->opened($user, $record);

        return $this->page($module, $user, $record);
    }

    public function update(Request $request, string $resource, int $id): RedirectResponse
    {
        [$module, $user] = $this->module($request, $resource);
        $record = $this->activeRecord($module, $user, $id);
        abort_unless($module->canUpdate($user, $record), 403);

        $data = $request->validate($module->rules($user, $record), [], $this->attributes($module->fields($user, $record)));

        DB::transaction(fn () => $module->save($user, $record, $data));

        $this->toast('success', ucfirst($module->singular()).' disimpan.');

        if ($module->formMode() !== 'page') {
            return $this->backToList($resource);
        }

        // Penulis yang mengubah status tidak selalu masih boleh mengubah.
        return $module->staysOnForm() && $module->canUpdate($user, $record)
            ? to_route('admin.resources.edit', [$resource, $id])
            : to_route('admin.resources.index', $resource);
    }

    public function destroy(Request $request, string $resource, int $id): RedirectResponse
    {
        [$module, $user] = $this->module($request, $resource);
        $record = $this->record($module, $user, $id);
        $permanent = $this->isTrashed($record);

        abort_unless($permanent ? $module->canForceDelete($user) : $module->canDelete($user, $record), 403);

        $blocker = $module->deletionBlocker($user, $record);

        if ($blocker !== null) {
            $this->toast('error', $blocker);

            return back();
        }

        $permanent ? $record->forceDelete() : $record->delete();

        $this->toast('success', ucfirst($module->singular()).match (true) {
            $permanent, ! $module->softDeletes() => ' dihapus.',
            default => ' dipindahkan ke tempat sampah.',
        });

        // Dari daftar atau dialog: tetap di halaman dan filter yang sama.
        if ($request->boolean('dari_daftar') || $module->formMode() !== 'page') {
            return $this->backToList($resource);
        }

        return to_route('admin.resources.index', $resource);
    }

    public function restore(Request $request, string $resource, int $id): RedirectResponse
    {
        [$module, $user] = $this->module($request, $resource);
        $record = $this->record($module, $user, $id);

        abort_unless($this->isTrashed($record) && method_exists($record, 'restore'), 404);
        abort_unless($module->canDelete($user, $record), 403);

        $record->restore();
        $this->toast('success', ucfirst($module->singular()).' dipulihkan.');

        return back();
    }

    public function action(Request $request, string $resource, int $id, string $action): RedirectResponse
    {
        [$module, $user] = $this->module($request, $resource);
        $record = $this->activeRecord($module, $user, $id);

        abort_unless($module->canUpdate($user, $record), 403);
        abort_unless(in_array($action, array_column($module->actions($user, $record), 'key'), true), 404);

        $message = $module->runAction($user, $record, $action);

        if ($message !== '') {
            $this->toast('success', $message);
        }

        return back();
    }

    public function bulk(Request $request, string $resource): RedirectResponse
    {
        [$module, $user] = $this->module($request, $resource);
        $actions = array_column($module->bulkActions($user), 'key');

        /** @var array{action: string, ids: list<int|string>} $data */
        $data = $request->validate([
            'action' => ['required', Rule::in($actions)],
            'ids' => ['required', 'array', 'max:100'],
            'ids.*' => ['integer'],
        ]);

        $records = $module->query($user)->whereKey($data['ids'])->get()
            ->filter(fn (Model $record): bool => $module->canUpdate($user, $record));

        abort_if($records->isEmpty(), 404);

        $message = DB::transaction(fn (): string => $module->runBulk($user, $records, $data['action']));
        $this->toast('success', $message);

        return back();
    }

    public function toggle(Request $request, string $resource, int $id, string $field): RedirectResponse
    {
        [$module, $user] = $this->module($request, $resource);
        $record = $this->activeRecord($module, $user, $id);

        abort_unless(in_array($field, $module->toggles($user), true), 404);
        abort_unless($module->canUpdate($user, $record), 403);

        $record->forceFill([$field => ! $record->getAttribute($field)])->save();

        return back();
    }

    public function reorder(Request $request, string $resource): RedirectResponse
    {
        [$module, $user] = $this->module($request, $resource);
        abort_unless($module->reorderable(), 404);

        /** @var array{ids: list<int|string>} $data */
        $data = $request->validate([
            'ids' => ['required', 'array', 'max:200'],
            'ids.*' => ['integer', 'distinct'],
        ]);

        $records = $module->query($user)->whereKey($data['ids'])->get()->keyBy(fn (Model $record): int => (int) $record->getKey());

        // Pakai ulang nomor urut milik baris yang dipindah agar baris lain tidak terganggu.
        $orders = $records->map(fn (Model $record): int => (int) $record->getAttribute('sort_order'))->sort()->values();

        DB::transaction(function () use ($data, $records, $orders, $module, $user): void {
            $previous = -1;
            $position = 0;

            foreach ($data['ids'] as $id) {
                $record = $records->get((int) $id);

                if ($record === null || ! $module->canUpdate($user, $record)) {
                    continue;
                }

                $previous = max((int) $orders->get($position++, 0), $previous + 1);
                $record->forceFill(['sort_order' => $previous])->save();
            }
        });

        return back();
    }

    /** @return array{CmsResource, User} */
    private function module(Request $request, string $key): array
    {
        $module = ResourceRegistry::find($key) ?? abort(404);
        $user = $request->user() ?? abort(403);

        abort_unless($module->allows($user), 403);

        return [$module, $user];
    }

    /** @param  Builder<covariant Model>  $query */
    private function onlyTrashed(Builder $query): void
    {
        $table = $query->getModel()->getTable();
        $query->withoutGlobalScope(SoftDeletingScope::class)->whereNotNull("{$table}.deleted_at");
    }

    /** @param  Tab  $tab */
    private function count(CmsResource $module, User $user, array $tab): int
    {
        $query = $module->query($user);

        if ($tab['trashed'] ?? false) {
            $this->onlyTrashed($query);
        } elseif ($tab['apply'] !== null) {
            ($tab['apply'])($query);
        }

        return $query->toBase()->getCountForPagination();
    }

    /** @return array<string, mixed> */
    private function row(CmsResource $module, User $user, Model $record, bool $trashed): array
    {
        $editable = ! $trashed && $module->canUpdate($user, $record);
        $toggles = [];

        foreach ($editable ? $module->toggles($user) : [] as $field) {
            $toggles[] = $field;
        }

        return [
            'id' => $record->getKey(),
            'cells' => $module->row($record),
            'actions' => $editable ? $module->actions($user, $record) : [],
            'toggles' => $toggles,
            'viewUrl' => $trashed ? null : $module->viewUrl($user, $record),
            'canEdit' => $editable,
            'canDelete' => $trashed ? $module->canForceDelete($user) : $module->canDelete($user, $record),
            'canRestore' => $trashed && $module->canDelete($user, $record),
        ];
    }

    /** Termasuk yang di tempat sampah, tetapi hanya yang boleh dilihat. */
    private function record(CmsResource $module, User $user, int $id): Model
    {
        return $module->query($user)->withoutGlobalScope(SoftDeletingScope::class)->findOrFail($id);
    }

    private function activeRecord(CmsResource $module, User $user, int $id): Model
    {
        $record = $this->record($module, $user, $id);
        abort_if($this->isTrashed($record), 404);

        return $record;
    }

    private function isTrashed(Model $record): bool
    {
        return method_exists($record, 'trashed') && $record->trashed();
    }

    /**
     * Formulir dalam dialog atau panel di halaman daftar (?form=tambah|id).
     *
     * @return array<string, mixed>|null
     */
    private function inlineForm(Request $request, CmsResource $module, User $user): ?array
    {
        if ($module->formMode() === 'page') {
            return null;
        }

        $requested = $this->queryString($request, 'form');

        if (ctype_digit($requested)) {
            $record = $this->activeRecord($module, $user, (int) $requested);
            abort_unless($module->canUpdate($user, $record), 403);
            $module->opened($user, $record);

            return $this->formData($module, $user, $record);
        }

        $open = $requested === 'tambah' || $module->formMode() === 'panel';

        return $open && $module->canCreate($user) ? $this->formData($module, $user, null) : null;
    }

    private function page(CmsResource $module, User $user, ?Model $record): Response
    {
        return Inertia::render('admin/resource/form', [
            'group' => $module->title(),
            'indexUrl' => route('admin.resources.index', $module->key(), false),
            'form' => $this->formData($module, $user, $record),
        ]);
    }

    /** @return array<string, mixed> */
    private function formData(CmsResource $module, User $user, ?Model $record): array
    {
        $key = $module->key();
        $meta = $module->formMeta($user, $record);
        $title = ($record ? 'Ubah ' : 'Tambah ').Str::title($module->singular());
        $updatedAt = $record?->getAttribute('updated_at');

        return [
            'title' => $record === null && $module->createLabel() === 'Tulis Berita' ? 'Tulis Berita' : $title,
            'subtitle' => $meta['subtitle'] ?? null,
            'note' => $meta['note'] ?? ($record === null
                ? 'Kolom bertanda * wajib diisi'
                : 'Terakhir disimpan '.CmsTime::display($updatedAt)),
            'submitLabel' => $meta['submitLabel'] ?? ($record === null ? 'Simpan' : 'Simpan Perubahan'),
            'primary' => $meta['primary'] ?? null,
            'secondary' => $meta['secondary'] ?? null,
            'previewUrl' => $meta['previewUrl'] ?? null,
            'fields' => $module->fields($user, $record),
            'values' => $module->values($user, $record),
            'submit' => $record
                ? ['method' => 'put', 'url' => route('admin.resources.update', [$key, $record->getKey()], false)]
                : ['method' => 'post', 'url' => route('admin.resources.store', $key, false)],
            'deleteUrl' => $record && $module->canDelete($user, $record) && $module->deletionBlocker($user, $record) === null
                ? route('admin.resources.destroy', [$key, $record->getKey()], false)
                : null,
            'softDeletes' => $module->softDeletes(),
        ];
    }

    /** Kembali ke daftar dengan filter yang sama, tanpa formulir terbuka. */
    private function backToList(string $resource): RedirectResponse
    {
        $index = route('admin.resources.index', $resource, false);
        $previous = parse_url(url()->previous());

        if (($previous['path'] ?? null) !== $index) {
            return redirect($index);
        }

        parse_str($previous['query'] ?? '', $query);
        unset($query['form']);

        return redirect($query === [] ? $index : $index.'?'.http_build_query($query));
    }

    /**
     * Nama isian pada pesan validasi mengikuti label formulir.
     *
     * @param  list<Field>  $fields
     * @return array<string, string>
     */
    private function attributes(array $fields): array
    {
        return collect($fields)->mapWithKeys(fn (Field $field): array => [
            $field->name() => Str::lower(trim((string) preg_replace('/\s*\(.*\)$/', '', $field->label()))),
        ])->all();
    }

    private function queryString(Request $request, string $key): string
    {
        $value = $request->query($key);

        return is_string($value) ? $value : '';
    }

    private function toast(string $type, string $message): void
    {
        Inertia::flash('toast', ['type' => $type, 'message' => $message]);
    }
}
