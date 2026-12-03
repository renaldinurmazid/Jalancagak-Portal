<?php

namespace Database\Seeders;

use Database\Seeders\Concerns\SavesRows;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/** 18 kabupaten dan 9 kota di Jawa Barat. */
class RegionSeeder extends Seeder
{
    use SavesRows;

    private const REGIONS = [
        'kabupaten' => [
            'Bandung', 'Bandung Barat', 'Bekasi', 'Bogor', 'Ciamis', 'Cianjur',
            'Cirebon', 'Garut', 'Indramayu', 'Karawang', 'Kuningan', 'Majalengka',
            'Pangandaran', 'Purwakarta', 'Subang', 'Sukabumi', 'Sumedang', 'Tasikmalaya',
        ],
        'kota' => [
            'Bandung', 'Banjar', 'Bekasi', 'Bogor', 'Cimahi', 'Cirebon',
            'Depok', 'Sukabumi', 'Tasikmalaya',
        ],
    ];

    public function run(): void
    {
        foreach (self::REGIONS as $type => $names) {
            foreach ($names as $name) {
                $this->save('regions', ['slug' => Str::slug("{$type} {$name}")], [
                    'name' => $name,
                    'type' => $type,
                ]);
            }
        }
    }
}
