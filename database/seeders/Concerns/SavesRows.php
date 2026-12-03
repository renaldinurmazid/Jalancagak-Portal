<?php

namespace Database\Seeders\Concerns;

use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

trait SavesRows
{
    /**
     * Simpan atau perbarui satu baris berdasarkan kunci uniknya, lalu
     * kembalikan id-nya. Aman dijalankan berulang kali.
     *
     * @param  array<string, mixed>  $keys
     * @param  array<string, mixed>  $values
     */
    protected function save(string $table, array $keys, array $values = []): int
    {
        DB::table($table)->updateOrInsert($keys, fn (bool $exists): array => $exists
            ? ['updated_at' => now(), ...$values]
            : ['created_at' => now(), 'updated_at' => now(), ...$values]);

        $id = DB::table($table)->where($keys)->value('id');

        return is_numeric($id) ? (int) $id : 0;
    }

    /**
     * @return array<string, int> id berdasarkan slug
     */
    protected function idsBySlug(string $table): array
    {
        /** @var array<string, int> */
        return DB::table($table)->pluck('id', 'slug')->all();
    }

    /** Waktu data dummy ditulis dalam WIB; database menyimpan UTC. */
    protected function fromWib(string $datetime): Carbon
    {
        return Carbon::parse($datetime, 'Asia/Jakarta')->utc();
    }
}
