<?php

namespace Database\Seeders;

use Database\Seeders\Concerns\SavesRows;
use Database\Seeders\Dummy\DummyMedia;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use RuntimeException;

class GallerySeeder extends Seeder
{
    use SavesRows;

    /** Jumlah foto per album dummy (dibatasi jumlah ilustrasi yang ada). */
    private const PHOTOS_PER_ALBUM = 6;

    /** Label video berupa nama daerah: [rubrik, wilayah]. */
    private const REGION_LABELS = [
        'Subang' => ['Pertanian', 'Subang'],
        'Pangandaran' => ['Sains', 'Pangandaran'],
    ];

    /** @var array<string, int> */
    private array $categories = [];

    /** @var array<string, int> nama berkas => id media */
    private array $media = [];

    private ?int $author = null;

    public function run(): void
    {
        $this->categories = $this->idsBySlug('categories');

        /** @var array<string, int> $media */
        $media = DB::table('media')->orderBy('file_name')->pluck('id', 'file_name')->all();
        $this->media = $media;

        $author = DB::table('users')->where('email', UserSeeder::ACCOUNTS['reporter'][1])->value('id');
        $this->author = is_numeric($author) ? (int) $author : null;

        $this->videos();
        $this->albums();
    }

    private function videos(): void
    {
        $featured = DummyMedia::featuredVideo();
        $home = DummyMedia::homeVideos();
        $videos = [$featured, ...$home, ...DummyMedia::playlist(), ...DummyMedia::latestVideos()];
        $featuredSlugs = array_column([$featured, ...$home], 'slug');

        foreach ($videos as $index => $video) {
            [$category, $region] = self::REGION_LABELS[$video['category']] ?? [$video['category'], null];
            [$minutes, $seconds] = array_map('intval', explode(':', $video['duration']));

            $id = $this->save('videos', ['slug' => $video['slug']], [
                'category_id' => $this->categoryId($category),
                'region_id' => $region === null ? null : DB::table('regions')->where('name', $region)->value('id'),
                'author_id' => $this->author,
                'thumbnail_media_id' => $this->mediaId($video['image']),
                'title' => $video['title'],
                'description' => $video['description'] ?: null,
                'source' => 'youtube',
                'video_url' => null,
                'duration_seconds' => $minutes * 60 + $seconds,
                'status' => 'published',
                // Selisih menit menjaga urutan tampil dalam satu hari.
                'published_at' => $this->publishedAt($video['date'], '10:00')->subMinutes($index),
                'is_featured' => in_array($video['slug'], $featuredSlugs, true),
                'views_count' => 100 + crc32($video['slug']) % 900,
            ]);

            $this->tag('tag_video', 'video_id', $id, $video['category']);
        }
    }

    /** Tautkan tag yang namanya sama dengan label, bila ada. */
    private function tag(string $table, string $column, int $id, string $label): void
    {
        $tag = DB::table('tags')->where('slug', Str::slug($label))->value('id')
            ?? DB::table('tags')->where('slug', 'wisata')->value('id');

        DB::table($table)->insertOrIgnore([$column => $id, 'tag_id' => $tag]);
    }

    private function albums(): void
    {
        $featured = DummyMedia::featuredAlbum();
        $allMedia = array_values($this->media);

        foreach ([$featured, ...DummyMedia::albums()] as $index => $album) {
            $cover = $this->mediaId($album['image']);

            $id = $this->save('albums', ['slug' => $album['slug']], [
                'category_id' => $this->categoryId($album['category']),
                'author_id' => $this->author,
                'cover_media_id' => $cover,
                'title' => $album['title'],
                'description' => $album['description'] ?: null,
                'status' => 'published',
                'published_at' => $this->publishedAt($album['date'], '09:00'),
                'is_featured' => $album['slug'] === $featured['slug'],
                'views_count' => 100 + crc32($album['slug']) % 900,
            ]);

            // Sampul di urutan pertama, sisanya diambil bergiliran.
            $others = array_values(array_diff($allMedia, [$cover]));
            $photos = [$cover];

            for ($i = 0; count($photos) < min(self::PHOTOS_PER_ALBUM, count($allMedia)); $i++) {
                $photos[] = $others[($index * 3 + $i) % count($others)];
            }

            $this->tag('album_tag', 'album_id', $id, $album['category']);

            foreach ($photos as $order => $mediaId) {
                $this->save('album_photos', ['album_id' => $id, 'media_id' => $mediaId], [
                    'caption' => 'Foto '.($order + 1).' — '.$album['title'],
                    'sort_order' => $order + 1,
                ]);
            }
        }
    }

    private function categoryId(string $name): int
    {
        return $this->categories[Str::slug($name)]
            ?? throw new RuntimeException("Rubrik [{$name}] belum ada.");
    }

    private function mediaId(string $image): int
    {
        return $this->media[basename($image)]
            ?? throw new RuntimeException("Media [{$image}] belum ada.");
    }

    /** Ubah tanggal tampilan seperti "1 Des 2026" menjadi waktu UTC. */
    private function publishedAt(string $date, string $time): Carbon
    {
        $day = Carbon::createFromLocaleFormat('j M Y', 'id', $date)
            ?? throw new RuntimeException("Tanggal [{$date}] tidak dikenali.");

        return $this->fromWib($day->format('Y-m-d')." {$time}");
    }
}
