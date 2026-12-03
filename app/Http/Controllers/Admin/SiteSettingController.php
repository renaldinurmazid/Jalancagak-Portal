<?php

namespace App\Http\Controllers\Admin;

use App\Cms\Field;
use App\Cms\MediaData;
use App\Cms\MediaRules;
use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Pengaturan situs, dikelompokkan per tab. Nama isian "grup_kunci" disimpan
 * pada tabel settings sebagai settings[grup][kunci].
 */
class SiteSettingController extends Controller
{
    private const SOCIALS = ['facebook' => 'Facebook', 'x' => 'X', 'instagram' => 'Instagram', 'youtube' => 'YouTube'];

    /** Daftar berisi satu kolom, disimpan sebagai array teks. */
    private const LISTS = ['contact_emails', 'about_missions'];

    public function edit(): Response
    {
        return Inertia::render('admin/settings', [
            'tabs' => $this->tabs(),
            'values' => $this->values(),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $attributes = collect($this->allFields())->mapWithKeys(fn (Field $field): array => [$field->name() => Str::lower($field->label())])->all();

        $data = $request->validate([
            'site_name' => ['required', 'string', 'max:100'],
            'site_tagline' => ['nullable', 'string', 'max:150'],
            'site_description' => ['nullable', 'string', 'max:500'],
            'branding_logo_light' => ['nullable', 'integer', MediaRules::image()],
            'branding_logo_dark' => ['nullable', 'integer', MediaRules::image()],
            'branding_favicon' => ['nullable', 'integer', MediaRules::image()],
            'preferences_comment_moderation' => ['boolean'],
            'preferences_newsletter_form' => ['boolean'],
            'preferences_maintenance' => ['boolean'],
            'seo_title' => ['nullable', 'string', 'max:255'],
            'seo_description' => ['nullable', 'string', 'max:300'],
            ...collect(self::SOCIALS)->keys()->mapWithKeys(fn (string $key): array => ["social_{$key}" => ['nullable', 'url:https', 'max:255']])->all(),
            'contact_address' => ['nullable', 'string', 'max:500'],
            'contact_phone' => ['nullable', 'string', 'max:50'],
            'contact_hours' => ['nullable', 'string', 'max:100'],
            'contact_emails' => ['array', 'max:10'],
            'contact_emails.*.value' => ['required', 'email', 'max:255'],
            'publisher_name' => ['nullable', 'string', 'max:150'],
            'about_vision' => ['nullable', 'string', 'max:1000'],
            'about_missions' => ['array', 'max:20'],
            'about_missions.*.value' => ['required', 'string', 'max:300'],
            'about_stats' => ['array', 'max:8'],
            'about_stats.*.value' => ['required', 'string', 'max:20'],
            'about_stats.*.label' => ['required', 'string', 'max:100'],
            'newsletter_sender_name' => ['nullable', 'string', 'max:100'],
            'newsletter_sender_email' => ['nullable', 'email', 'max:255'],
        ], [], $attributes);

        $settings = [];

        foreach ($this->allFields() as $field) {
            if (! $field->holdsValue()) {
                continue;
            }

            [$group, $key] = explode('_', $field->name(), 2);
            $value = $data[$field->name()] ?? null;

            $settings[$group][$key] = match (true) {
                in_array($field->name(), self::LISTS, true) => array_column(is_array($value) ? $value : [], 'value'),
                $field->type() === 'repeater' => array_values(is_array($value) ? $value : []),
                $field->type() === 'checkbox' => (bool) $value,
                $field->type() === 'media' => $value === null ? null : (int) $value,
                default => $value,
            };
        }

        DB::transaction(function () use ($settings): void {
            foreach ($settings as $key => $value) {
                Setting::query()->updateOrCreate(['key' => $key], ['value' => $value]);
            }
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Pengaturan disimpan.']);

        return to_route('admin.settings.edit');
    }

    /**
     * @return list<array{key: string, label: string, icon: string, cards: list<array{title: string, description: string|null, fields: list<Field>}>}>
     */
    private function tabs(): array
    {
        $logos = $this->card('Logo', [
            $this->logo('branding_logo_light', 'Logo Terang')->fallback('/assets/images/jalancagak-logo-compact.svg'),
            $this->logo('branding_logo_dark', 'Logo Gelap')->fallback('/assets/images/jalancagak-logo-compact-white.svg', dark: true),
            $this->logo('branding_favicon', 'Favicon')->fallback('/assets/images/favicon.svg'),
        ], 'Dipakai di header, footer, dan tab peramban portal.');
        $moderation = Field::checkbox('preferences_comment_moderation', 'Moderasi komentar')->help('Komentar baru ditinjau sebelum tampil.');
        $newsletter = Field::checkbox('preferences_newsletter_form', 'Formulir langganan buletin')->help('Tampilkan di beranda dan footer.');

        $socials = [];

        foreach (self::SOCIALS as $key => $label) {
            $socials[] = Field::url("social_{$key}", $label)->placeholder('https://...');
        }

        return [
            ['key' => 'umum', 'label' => 'Umum', 'icon' => 'setting', 'cards' => [
                $this->card('Identitas Situs', [
                    Field::text('site_name', 'Nama Situs')->required()->half(),
                    Field::text('site_tagline', 'Tagline')->half(),
                    Field::textarea('site_description', 'Deskripsi Situs')->rows(3),
                    Field::note('locale', 'Zona waktu Asia/Jakarta (WIB) · Bahasa Indonesia', 'neutral'),
                ], 'Ditampilkan di header, footer, dan hasil pencarian'),
                $logos,
                $this->card('Preferensi', [
                    $moderation,
                    $newsletter,
                    Field::checkbox('preferences_maintenance', 'Mode pemeliharaan')->help('Situs sementara tidak dapat diakses pembaca.'),
                ], 'Berlaku langsung di portal.'),
            ]],
            ['key' => 'tampilan', 'label' => 'Tampilan & Logo', 'icon' => 'media', 'cards' => [$logos]],
            ['key' => 'seo', 'label' => 'SEO & Meta', 'icon' => 'search', 'cards' => [
                $this->card('SEO & Meta', [
                    Field::text('seo_title', 'Judul Beranda'),
                    Field::textarea('seo_description', 'Deskripsi Meta')->rows(3)->maxLength(300),
                ]),
            ]],
            ['key' => 'sosial', 'label' => 'Media Sosial', 'icon' => 'link', 'cards' => [$this->card('Media Sosial', $socials)]],
            ['key' => 'kontak', 'label' => 'Kontak', 'icon' => 'message', 'cards' => [
                $this->card('Kontak Redaksi', [
                    Field::textarea('contact_address', 'Alamat')->rows(2),
                    Field::text('contact_phone', 'Telepon')->half(),
                    Field::text('contact_hours', 'Jam Layanan')->half(),
                    Field::repeater('contact_emails', 'Email Redaksi', [Field::email('value', 'Alamat email')]),
                    Field::text('publisher_name', 'Nama Badan Hukum Penerbit'),
                ]),
            ]],
            ['key' => 'tentang', 'label' => 'Tentang Kami', 'icon' => 'page', 'cards' => [
                $this->card('Tentang Kami', [
                    Field::textarea('about_vision', 'Visi')->rows(2),
                    Field::repeater('about_missions', 'Misi', [Field::text('value', 'Misi')]),
                    Field::repeater('about_stats', 'Angka Ringkas', [Field::text('value', 'Angka'), Field::text('label', 'Keterangan')]),
                ]),
            ]],
            ['key' => 'komentar', 'label' => 'Komentar', 'icon' => 'comment', 'cards' => [
                $this->card('Komentar', [$moderation], 'Berlaku untuk komentar yang dikirim setelah disimpan.'),
            ]],
            ['key' => 'buletin', 'label' => 'Buletin', 'icon' => 'send', 'cards' => [
                $this->card('Buletin', [
                    $newsletter,
                    Field::text('newsletter_sender_name', 'Nama Pengirim')->half(),
                    Field::email('newsletter_sender_email', 'Email Pengirim')->half(),
                ], 'Formulir langganan dan email konfirmasinya.'),
            ]],
        ];
    }

    /**
     * @param  list<Field>  $fields
     * @return array{title: string, description: string|null, fields: list<Field>}
     */
    private function card(string $title, array $fields, ?string $description = null): array
    {
        return ['title' => $title, 'description' => $description, 'fields' => $fields];
    }

    private function logo(string $name, string $label): Field
    {
        [$group, $key] = explode('_', $name, 2);
        $id = data_get($this->stored(), "{$group}.{$key}");

        return Field::media($name, $label)->variant('dropzone')->previews(MediaData::previews([$id]));
    }

    /** @return array<string, mixed> */
    private function stored(): array
    {
        return Setting::query()->get()->mapWithKeys(fn (Setting $setting): array => [$setting->key => $setting->value])->all();
    }

    /** @return list<Field> */
    private function allFields(): array
    {
        $fields = [];

        foreach ($this->tabs() as $tab) {
            foreach ($tab['cards'] as $card) {
                foreach ($card['fields'] as $field) {
                    // Isian yang muncul di dua tab cukup sekali.
                    $fields[$field->name()] = $field;
                }
            }
        }

        return array_values($fields);
    }

    /** @return array<string, mixed> */
    private function values(): array
    {
        $settings = $this->stored();
        $values = [];

        foreach ($this->allFields() as $field) {
            if (! $field->holdsValue()) {
                continue;
            }

            [$group, $key] = explode('_', $field->name(), 2);
            $value = data_get($settings, "{$group}.{$key}");

            $values[$field->name()] = match (true) {
                in_array($field->name(), self::LISTS, true) => array_map(
                    fn (mixed $item): array => ['value' => $item],
                    is_array($value) ? array_values($value) : [],
                ),
                $field->type() === 'checkbox' => (bool) $value,
                default => $value ?? $field->emptyValue(),
            };
        }

        return $values;
    }
}
