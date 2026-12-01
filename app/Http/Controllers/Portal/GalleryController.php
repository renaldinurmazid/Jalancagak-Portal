<?php

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use App\Support\Portal\DummyMedia;
use Inertia\Inertia;
use Inertia\Response;

class GalleryController extends Controller
{
    public function photos(): Response
    {
        return Inertia::render('portal/photo-gallery', [
            'activeNav' => 'foto',
            'featured' => DummyMedia::featuredAlbum(),
            'albums' => DummyMedia::albums(),
        ]);
    }

    public function videos(): Response
    {
        return Inertia::render('portal/video-gallery', [
            'activeNav' => 'video',
            'featured' => DummyMedia::featuredVideo(),
            'playlist' => DummyMedia::playlist(),
            'videos' => DummyMedia::latestVideos(),
        ]);
    }
}
