<?php

use App\Http\Controllers\Portal\GalleryController;
use App\Http\Controllers\Portal\HomeController;
use App\Http\Controllers\Portal\NewsController;
use App\Http\Controllers\Portal\PageController;
use Illuminate\Support\Facades\Route;

// Portal berita (publik).
Route::get('/', HomeController::class)->name('home');

Route::controller(NewsController::class)->name('news.')->group(function () {
    Route::get('berita-terbaru', 'latest')->name('latest');
    Route::get('berita/{slug}', 'show')->name('show');
    Route::get('kategori/{slug}', 'category')->name('category');
    Route::get('tag/{slug}', 'tag')->name('tag');
    Route::get('cari', 'search')->name('search');
});

Route::controller(GalleryController::class)->name('gallery.')->group(function () {
    Route::get('foto', 'photos')->name('photos');
    Route::get('video', 'videos')->name('videos');
});

Route::controller(PageController::class)->name('pages.')->group(function () {
    Route::get('tentang-kami', 'about')->name('about');
    Route::get('kontak-kami', 'contact')->name('contact');
    Route::get('redaksi', 'editorial')->name('editorial');
    Route::get('pedoman-media-siber', 'guidelines')->name('guidelines');
    Route::get('disclaimer', 'disclaimer')->name('disclaimer');
    Route::get('kebijakan-privasi', 'privacy')->name('privacy');
});

// Admin.
Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

require __DIR__.'/settings.php';
