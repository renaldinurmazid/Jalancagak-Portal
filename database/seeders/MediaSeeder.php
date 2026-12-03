<?php

namespace Database\Seeders;

use Database\Seeders\Concerns\SavesRows;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;

/** Menyalin ilustrasi dummy ke disk publik dan mencatatnya di pustaka media. */
class MediaSeeder extends Seeder
{
    use SavesRows;

    public function run(): void
    {
        $uploader = DB::table('users')->where('email', UserSeeder::ACCOUNTS['admin'][1])->value('id');

        foreach (File::glob(public_path('assets/images/dummy/*.webp')) as $file) {
            $name = basename($file);
            $path = "media/dummy/{$name}";
            $dimensions = getimagesize($file) ?: throw new RuntimeException("Gambar rusak: {$name}");

            Storage::disk('public')->put($path, File::get($file));

            $this->save('media', ['disk' => 'public', 'path' => $path], [
                'uploaded_by' => $uploader,
                'file_name' => $name,
                'mime_type' => 'image/webp',
                'size' => File::size($file),
                'width' => $dimensions[0],
                'height' => $dimensions[1],
                'alt' => 'Ilustrasi '.str_replace('-', ' ', Str::beforeLast($name, '.')),
                'credit' => 'jalancagak.com',
            ]);
        }
    }
}
