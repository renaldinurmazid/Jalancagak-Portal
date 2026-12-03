<?php

namespace App\Cms;

use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;

/** Redaksi bekerja dalam WIB, database menyimpan UTC. */
final class CmsTime
{
    public const ZONE = 'Asia/Jakarta';

    public static function local(CarbonInterface $time): CarbonImmutable
    {
        return CarbonImmutable::instance($time)->setTimezone(self::ZONE)->settings(['locale' => 'id']);
    }

    /** Mis. "1 Des 2026, 09.30". */
    public static function display(?CarbonInterface $time): string
    {
        return $time === null ? '—' : self::local($time)->translatedFormat('j M Y, H.i');
    }

    /** Mis. "1 Des 2026". */
    public static function date(?CarbonInterface $time): string
    {
        return $time === null ? '—' : self::local($time)->translatedFormat('j M Y');
    }

    /** Mis. "10 menit yang lalu". */
    public static function ago(?CarbonInterface $time): string
    {
        return $time === null ? '—' : self::local($time)->diffForHumans();
    }

    /** Jam bila hari ini, "Kemarin", atau tanggal pendek. */
    public static function short(?CarbonInterface $time): string
    {
        if ($time === null) {
            return '—';
        }

        $local = self::local($time);

        return match (true) {
            $local->isToday() => $local->format('H.i'),
            $local->isYesterday() => 'Kemarin',
            default => $local->translatedFormat('j M'),
        };
    }

    /** Rentang tanggal ringkas, mis. "1 – 31 Des 2026". */
    public static function period(?CarbonInterface $from, ?CarbonInterface $to): string
    {
        if ($from === null && $to === null) {
            return 'Tanpa batas';
        }

        if ($from === null) {
            return 'Sampai '.self::date($to);
        }

        if ($to === null) {
            return 'Mulai '.self::date($from);
        }

        $start = self::local($from);
        $end = self::local($to);

        return $start->translatedFormat(match (true) {
            $start->isSameMonth($end) => 'j',
            $start->isSameYear($end) => 'j M',
            default => 'j M Y',
        }).' – '.$end->translatedFormat('j M Y');
    }

    /** Format untuk input datetime-local. */
    public static function input(?CarbonInterface $time): string
    {
        return $time === null ? '' : self::local($time)->format('Y-m-d\TH:i');
    }

    public static function parse(mixed $value): ?CarbonImmutable
    {
        return is_string($value) && $value !== ''
            ? CarbonImmutable::parse($value, self::ZONE)->utc()
            : null;
    }
}
