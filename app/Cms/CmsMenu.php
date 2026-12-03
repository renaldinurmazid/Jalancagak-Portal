<?php

namespace App\Cms;

use App\Enums\CommentStatus;
use App\Enums\UserRole;
use App\Models\Comment;
use App\Models\ContactMessage;
use App\Models\User;

/** Susunan menu samping admin sesuai hak akses pengguna. */
final class CmsMenu
{
    /** Grup menu: kunci modul atau halaman khusus => ikon. */
    private const GROUPS = [
        'Konten' => ['berita' => 'article', 'video' => 'video', 'album' => 'album', 'media' => 'media'],
        'Taksonomi' => ['rubrik' => 'category', 'tag' => 'tag', 'wilayah' => 'region'],
        'Interaksi' => ['komentar' => 'comment', 'pesan' => 'message', 'pelanggan' => 'subscriber'],
        'Situs' => ['halaman' => 'page', 'redaksi' => 'team', 'teks-berjalan' => 'ticker', 'iklan' => 'ad', 'pengaturan' => 'setting'],
        'Sistem' => ['pengguna' => 'user'],
    ];

    /** Grup tempat sebuah modul berada, untuk breadcrumb. */
    public static function groupOf(string $key): string
    {
        foreach (self::GROUPS as $title => $entries) {
            if (array_key_exists($key, $entries)) {
                return $title;
            }
        }

        return 'Admin';
    }

    /**
     * @return list<array{title: string, items: list<array{title: string, href: string, icon: string, badge: int}>}>
     */
    public static function for(User $user): array
    {
        $resources = ResourceRegistry::all();
        $groups = [];

        foreach (self::GROUPS as $title => $entries) {
            $items = [];

            foreach ($entries as $key => $icon) {
                if ($key === 'media') {
                    $items[] = self::item('Media', route('admin.media.index', [], false), $icon);
                } elseif ($key === 'pengaturan') {
                    if ($user->hasRole(UserRole::Admin)) {
                        $items[] = self::item('Pengaturan', route('admin.settings.edit', [], false), $icon);
                    }
                } elseif (isset($resources[$key]) && $resources[$key]->allows($user)) {
                    $items[] = self::item(
                        $resources[$key]->title(),
                        route('admin.resources.index', $key, false),
                        $icon,
                        self::badge($key),
                    );
                }
            }

            if ($items !== []) {
                $groups[] = ['title' => $title, 'items' => $items];
            }
        }

        return $groups;
    }

    /**
     * @return array{title: string, href: string, icon: string, badge: int}
     */
    private static function item(string $title, string $href, string $icon, int $badge = 0): array
    {
        return ['title' => $title, 'href' => $href, 'icon' => $icon, 'badge' => $badge];
    }

    /** Jumlah yang menunggu ditindaklanjuti. */
    private static function badge(string $key): int
    {
        return match ($key) {
            'komentar' => Comment::query()->where('status', CommentStatus::Pending)->count(),
            'pesan' => ContactMessage::query()->where('status', 'new')->count(),
            default => 0,
        };
    }
}
