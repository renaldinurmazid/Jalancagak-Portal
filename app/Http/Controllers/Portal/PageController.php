<?php

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use App\Support\Portal\DummyPages;
use Inertia\Inertia;
use Inertia\Response;

class PageController extends Controller
{
    public function about(): Response
    {
        return Inertia::render('portal/about');
    }

    public function contact(): Response
    {
        return Inertia::render('portal/contact');
    }

    public function editorial(): Response
    {
        return Inertia::render('portal/editorial', DummyPages::editorialTeam());
    }

    public function guidelines(): Response
    {
        return Inertia::render('portal/document', ['document' => DummyPages::guidelines()]);
    }

    public function disclaimer(): Response
    {
        return Inertia::render('portal/document', ['document' => DummyPages::disclaimer()]);
    }

    public function privacy(): Response
    {
        return Inertia::render('portal/document', ['document' => DummyPages::privacy()]);
    }
}
