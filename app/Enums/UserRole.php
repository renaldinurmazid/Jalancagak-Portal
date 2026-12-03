<?php

namespace App\Enums;

enum UserRole: string
{
    case Admin = 'admin';
    case Editor = 'editor';
    case Reporter = 'reporter';
    case Contributor = 'contributor';

    public function label(): string
    {
        return match ($this) {
            self::Admin => 'Super Admin',
            self::Editor => 'Redaktur',
            self::Reporter => 'Reporter',
            self::Contributor => 'Kontributor',
        };
    }

    public function description(): string
    {
        return match ($this) {
            self::Admin => 'Akses penuh',
            self::Editor => 'Sunting dan terbitkan',
            self::Reporter => 'Tulis berita, video, dan album',
            self::Contributor => 'Kirim naskah',
        };
    }

    /** Warna label pada daftar pengguna. */
    public function tone(): string
    {
        return match ($this) {
            self::Admin => 'warning',
            self::Editor => 'success',
            self::Reporter => 'info',
            self::Contributor => 'purple',
        };
    }
}
