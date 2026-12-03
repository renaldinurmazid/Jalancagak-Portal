<?php

namespace App\Http\Controllers\Portal;

use App\Cms\CmsTime;
use App\Cms\Html;
use App\Cms\Initials;
use App\Http\Controllers\Controller;
use App\Models\Page;
use App\Models\TeamMember;
use App\Support\Portal\PageContent;
use App\Support\Portal\SiteSettings;
use Inertia\Inertia;
use Inertia\Response;

class PageController extends Controller
{
    public function about(): Response
    {
        $settings = SiteSettings::load();

        return Inertia::render('portal/about', [
            'page' => $this->intro('tentang-kami', 'Tentang Kami', 'Mengenal jalancagak.com: arah, karakter, dan nilai yang kami pegang.'),
            'vision' => $settings->text('about.vision'),
            'missions' => $settings->strings('about.missions'),
            'stats' => array_values(array_filter($settings->items('about.stats'), is_array(...))),
        ]);
    }

    public function contact(): Response
    {
        return Inertia::render('portal/contact', [
            'page' => $this->intro('kontak-kami', 'Kontak Kami', 'Hubungi redaksi untuk informasi liputan, hak jawab, koreksi, atau kerja sama.'),
            'contact' => $this->contactDetails(SiteSettings::load()),
            'subjects' => ContactController::SUBJECTS,
        ]);
    }

    public function editorial(): Response
    {
        $settings = SiteSettings::load();
        $members = TeamMember::query()->with('photo')->where('is_active', true)->orderBy('sort_order')->orderBy('id')->get()
            ->groupBy('level')
            ->map(fn ($group) => array_values($group->map(fn (TeamMember $member): array => [
                'id' => (int) $member->id,
                'name' => $member->name,
                'initials' => Initials::of($member->name),
                'role' => $member->position,
                'email' => $member->email,
                'photo' => $member->photo?->url(),
            ])->all()));

        return Inertia::render('portal/editorial', [
            'leaders' => $members->get('leader', []),
            'editors' => $members->get('editor', []),
            'staff' => $members->get('staff', []),
            'contact' => $this->contactDetails($settings),
            'publisher' => $settings->text('publisher.name'),
        ]);
    }

    public function guidelines(): Response
    {
        return $this->show('pedoman-media-siber');
    }

    public function disclaimer(): Response
    {
        return $this->show('disclaimer');
    }

    public function privacy(): Response
    {
        return $this->show('kebijakan-privasi');
    }

    /** Halaman naskah dari CMS, termasuk halaman tambahan buatan redaksi. */
    public function show(string $slug): Response
    {
        $page = Page::query()->where('slug', $slug)->where('is_published', true)->firstOrFail();

        return Inertia::render('portal/document', [
            'document' => [
                'title' => $page->title,
                'description' => $page->description ?? '',
                'notice' => $page->notice ?? '',
                'updatedAt' => CmsTime::local($page->updated_at ?? now())->translatedFormat('j F Y'),
                'metaTitle' => $page->meta_title ?: $page->title,
                'metaDescription' => $page->meta_description ?: ($page->description ?? ''),
                ...PageContent::parse($page->content),
            ],
        ]);
    }

    /**
     * Judul dan pengantar halaman berformat khusus. Draf berarti disembunyikan;
     * bila naskahnya belum ada sama sekali, dipakai teks bawaan.
     *
     * @return array{title: string, description: string, html: string}
     */
    private function intro(string $slug, string $title, string $description): array
    {
        $page = Page::query()->where('slug', $slug)->first();

        abort_if($page !== null && ! $page->is_published, 404);

        return [
            'title' => $page->title ?? $title,
            'description' => $page === null ? $description : ($page->description ?? ''),
            'html' => Html::clean($page?->content) ?? '',
        ];
    }

    /** @return array{address: string, phone: string, hours: string, emails: list<string>} */
    private function contactDetails(SiteSettings $settings): array
    {
        return [
            'address' => $settings->text('contact.address'),
            'phone' => $settings->text('contact.phone'),
            'hours' => $settings->text('contact.hours'),
            'emails' => $settings->strings('contact.emails'),
        ];
    }
}
