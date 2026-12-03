<?php

namespace App\Http\Controllers\Admin;

use App\Cms\CmsTime;
use App\Cms\MediaData;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\Advertisement;
use App\Models\Album;
use App\Models\AlbumPhoto;
use App\Models\Article;
use App\Models\Media;
use App\Models\Page;
use App\Models\TeamMember;
use App\Models\User;
use App\Models\Video;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class MediaController extends Controller
{
    private const KINDS = ['gambar' => 'Gambar', 'video' => 'Video', 'dokumen' => 'Dokumen'];

    private const PER_PAGE = 15;

    public function index(Request $request): Response
    {
        $counts = Media::query()->toBase()->pluck('mime_type')->countBy(fn (mixed $mime): string => MediaData::kind((string) $mime));
        $tabs = [['key' => '', 'label' => 'Semua', 'count' => (int) $counts->sum()]];

        foreach (self::KINDS as $key => $label) {
            $tabs[] = ['key' => $key, 'label' => $label, 'count' => (int) ($counts[$key] ?? 0)];
        }

        $months = Media::query()->toBase()->latest()->pluck('created_at')
            ->map(fn (mixed $date): string => substr((string) $date, 0, 7))
            ->unique()
            ->map(fn (string $month): array => [
                'value' => $month,
                'label' => CmsTime::local(CarbonImmutable::parse("{$month}-01"))->translatedFormat('F Y'),
            ])
            ->values();

        return Inertia::render('admin/media', [
            ...$this->listing($request, $this->queryString($request, 'jenis')),
            'tabs' => $tabs,
            'months' => $months,
            'maxKilobytes' => $this->maxKilobytes(),
        ]);
    }

    /** Dipakai pemilih media di formulir; hanya gambar. */
    public function browse(Request $request): JsonResponse
    {
        return response()->json($this->listing($request, 'gambar'));
    }

    public function store(Request $request): JsonResponse|RedirectResponse
    {
        $max = $this->maxKilobytes();
        $limit = 'Ukuran maksimal '.round($max / 1024, 1).' MB.';

        $request->validate(
            // SVG sengaja ditolak karena bisa memuat skrip.
            ['file' => ['required', 'file', 'mimes:jpg,jpeg,png,webp,gif,mp4,pdf', "max:{$max}"]],
            ['file.uploaded' => "Berkas gagal diunggah. {$limit}"],
            ['file' => 'berkas'],
        );

        $file = $request->file('file');
        abort_unless($file !== null && ! is_array($file), 422);

        $mime = (string) $file->getMimeType();
        $dimensions = str_starts_with($mime, 'image/') ? getimagesize($file->getPathname()) : false;
        $path = $file->store('media/'.now()->format('Y/m'), 'public');
        abort_if($path === false, 500, 'Berkas tidak bisa disimpan.');

        $name = Str::limit($file->getClientOriginalName(), 200, '');

        $media = new Media([
            'disk' => 'public',
            'path' => $path,
            'file_name' => $name,
            'mime_type' => $mime,
            'size' => (int) $file->getSize(),
            'width' => $dimensions[0] ?? null,
            'height' => $dimensions[1] ?? null,
            'alt' => str_replace(['-', '_'], ' ', pathinfo($name, PATHINFO_FILENAME)),
        ]);
        $media->forceFill(['uploaded_by' => $request->user()?->id])->save();

        if ($request->expectsJson()) {
            return response()->json(MediaData::from($media), 201);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Berkas diunggah.']);

        return back();
    }

    public function update(Request $request, Media $media): RedirectResponse
    {
        abort_unless($this->canModify($request->user(), $media), 403);

        $media->update($request->validate([
            'alt' => ['nullable', 'string', 'max:255'],
            'caption' => ['nullable', 'string', 'max:500'],
            'credit' => ['nullable', 'string', 'max:255'],
        ], [], ['alt' => 'teks alternatif', 'caption' => 'keterangan', 'credit' => 'sumber']));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Detail berkas disimpan.']);

        return back();
    }

    public function destroy(Request $request, Media $media): RedirectResponse
    {
        abort_unless($this->canModify($request->user(), $media), 403);

        if ($this->isUsed($media)) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'Gambar masih dipakai konten, jadi tidak bisa dihapus.']);

            return back();
        }

        $media->delete();
        Storage::disk($media->disk)->delete($media->path);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Gambar dihapus.']);

        return back();
    }

    /**
     * @return array{items: list<array<string, mixed>>, search: string, kind: string, month: string, pagination: array{page: int, lastPage: int, from: int, to: int, total: int}}
     */
    private function listing(Request $request, string $kind): array
    {
        $search = Str::limit(trim($this->queryString($request, 'cari')), 100, '');
        $term = '%'.addcslashes($search, '%_\\').'%';
        $kind = array_key_exists($kind, self::KINDS) ? $kind : '';
        $month = preg_match('/^\d{4}-(0[1-9]|1[0-2])$/', $this->queryString($request, 'bulan')) === 1 ? $this->queryString($request, 'bulan') : '';
        $user = $request->user();

        $page = Media::query()
            ->with('uploader')
            ->when($search !== '', fn (Builder $query) => $query->where(
                fn (Builder $query) => $query->where('file_name', 'like', $term)->orWhere('alt', 'like', $term)->orWhere('credit', 'like', $term),
            ))
            ->when($kind === 'gambar', fn (Builder $query) => $query->where('mime_type', 'like', 'image/%'))
            ->when($kind === 'video', fn (Builder $query) => $query->where('mime_type', 'like', 'video/%'))
            ->when($kind === 'dokumen', fn (Builder $query) => $query->where('mime_type', 'not like', 'image/%')->where('mime_type', 'not like', 'video/%'))
            ->when($month !== '', fn (Builder $query) => $query->whereBetween('created_at', [
                CarbonImmutable::parse("{$month}-01"),
                CarbonImmutable::parse("{$month}-01")->endOfMonth(),
            ]))
            ->latest('id')
            ->paginate(self::PER_PAGE, ['*'], 'halaman')
            ->withQueryString();

        return [
            'items' => array_values(collect($page->items())->map(fn (Media $media): array => [
                ...MediaData::from($media),
                'canModify' => $this->canModify($user, $media),
            ])->all()),
            'search' => $search,
            'kind' => $kind,
            'month' => $month,
            'pagination' => [
                'page' => $page->currentPage(),
                'lastPage' => $page->lastPage(),
                'from' => $page->firstItem() ?? 0,
                'to' => $page->lastItem() ?? 0,
                'total' => $page->total(),
            ],
        ];
    }

    /** Batas unggah mengikuti pengaturan PHP, paling besar 20 MB. */
    private function maxKilobytes(): int
    {
        return (int) min(20 * 1024, UploadedFile::getMaxFilesize() / 1024);
    }

    private function queryString(Request $request, string $key): string
    {
        $value = $request->query($key);

        return is_string($value) ? $value : '';
    }

    /** Reporter hanya mengubah unggahannya sendiri. */
    private function canModify(?User $user, Media $media): bool
    {
        return $user !== null
            && ($user->hasRole(UserRole::Admin, UserRole::Editor) || $media->uploaded_by === $user->id);
    }

    private function isUsed(Media $media): bool
    {
        $inContent = '%'.addcslashes($media->path, '%_\\').'%';

        return AlbumPhoto::query()->where('media_id', $media->id)->exists()
            || Article::withTrashed()->where('cover_media_id', $media->id)->orWhere('content', 'like', $inContent)->exists()
            || Video::withTrashed()->where('thumbnail_media_id', $media->id)->orWhere('video_media_id', $media->id)->exists()
            || Album::withTrashed()->where('cover_media_id', $media->id)->exists()
            || TeamMember::query()->where('photo_media_id', $media->id)->exists()
            || Advertisement::query()->where('media_id', $media->id)->exists()
            || Page::query()->where('content', 'like', $inContent)->exists();
    }
}
