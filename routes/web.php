<?php

use App\Cms\ResourceRegistry;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\InteractionController;
use App\Http\Controllers\Admin\MediaController;
use App\Http\Controllers\Admin\ResourceController;
use App\Http\Controllers\Admin\SiteSettingController;
use App\Http\Controllers\Portal\AdController;
use App\Http\Controllers\Portal\CommentController;
use App\Http\Controllers\Portal\ContactController;
use App\Http\Controllers\Portal\GalleryController;
use App\Http\Controllers\Portal\HomeController;
use App\Http\Controllers\Portal\NewsController;
use App\Http\Controllers\Portal\NewsletterController;
use App\Http\Controllers\Portal\PageController;
use Illuminate\Support\Facades\Route;

// Portal berita (publik).
Route::middleware('portal')->group(function () {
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
        Route::get('foto/{slug}', 'album')->name('album');
        Route::get('video', 'videos')->name('videos');
        Route::get('video/{slug}', 'video')->name('video');
    });

    Route::controller(PageController::class)->name('pages.')->group(function () {
        Route::get('tentang-kami', 'about')->name('about');
        Route::get('kontak-kami', 'contact')->name('contact');
        Route::get('redaksi', 'editorial')->name('editorial');
        Route::get('pedoman-media-siber', 'guidelines')->name('guidelines');
        Route::get('disclaimer', 'disclaimer')->name('disclaimer');
        Route::get('kebijakan-privasi', 'privacy')->name('privacy');
    });

    // Kiriman pembaca.
    Route::middleware('throttle:portal-forms')->group(function () {
        Route::post('berita/{slug}/komentar', [CommentController::class, 'store'])->name('comments.store');
        Route::post('kontak-kami', [ContactController::class, 'store'])->name('contact.store');
        Route::post('buletin', [NewsletterController::class, 'store'])->name('newsletter.store');
    });

    Route::controller(NewsletterController::class)->prefix('buletin')->name('newsletter.')->group(function () {
        Route::get('konfirmasi/{token}', 'confirmation')->name('confirm');
        Route::post('konfirmasi/{token}', 'confirm')->name('confirm.store');
        Route::get('berhenti/{token}', 'unsubscription')->name('unsubscribe');
        Route::post('berhenti/{token}', 'unsubscribe')->name('unsubscribe.store');
    });

    Route::get('iklan/{ad}/klik', [AdController::class, 'click'])->whereNumber('ad')->name('ads.click');
});

// Admin.
Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');
    Route::redirect('admin', '/dashboard');
});

Route::middleware(['auth', 'verified', 'cms'])->prefix('admin')->name('admin.')->group(function () {
    Route::controller(MediaController::class)->prefix('media')->name('media.')->group(function () {
        Route::get('/', 'index')->name('index');
        Route::get('pilih', 'browse')->name('browse');
        Route::post('/', 'store')->name('store');
        Route::patch('{media}', 'update')->name('update');
        Route::delete('{media}', 'destroy')->name('destroy');
    });

    Route::controller(InteractionController::class)->group(function () {
        Route::get('cari', 'search')->name('search');
        Route::get('berita/{article}/pratinjau', 'previewArticle')->whereNumber('article')->name('articles.preview');

        Route::middleware('cms:admin,editor')->group(function () {
            Route::post('komentar/{comment}/balas', 'replyComment')->name('comments.reply');
            Route::post('pesan/{message}/balas', 'replyMessage')->name('messages.reply');
        });

        Route::middleware('cms:admin')->group(function () {
            Route::get('pelanggan/ekspor', 'exportSubscribers')->name('subscribers.export');
            Route::post('pengguna/{user}/atur-ulang', 'sendResetLink')->name('users.reset-link');
        });
    });

    Route::controller(SiteSettingController::class)->middleware('cms:admin')->prefix('pengaturan')->name('settings.')->group(function () {
        Route::get('/', 'edit')->name('edit');
        Route::put('/', 'update')->name('update');
    });

    // Modul lain: satu controller, definisinya di app/Cms/Resources.
    Route::controller(ResourceController::class)
        ->prefix('{resource}')
        ->whereIn('resource', ResourceRegistry::keys())
        ->whereNumber('id')
        ->name('resources.')
        ->group(function () {
            Route::get('/', 'index')->name('index');
            Route::get('tambah', 'create')->name('create');
            Route::post('/', 'store')->name('store');
            Route::post('massal', 'bulk')->name('bulk');
            Route::post('urutkan', 'reorder')->name('reorder');
            Route::post('{id}/saklar/{field}', 'toggle')->name('toggle');
            Route::get('{id}/ubah', 'edit')->name('edit');
            Route::put('{id}', 'update')->name('update');
            Route::delete('{id}', 'destroy')->name('destroy');
            Route::post('{id}/pulihkan', 'restore')->name('restore');
            Route::post('{id}/aksi/{action}', 'action')->name('action');
        });
});

require __DIR__.'/settings.php';

// Halaman tambahan buatan redaksi. Paling akhir agar tidak menutupi alamat lain.
Route::get('{slug}', [PageController::class, 'show'])
    ->where('slug', '[a-z0-9_-]+')
    ->middleware('portal')
    ->name('pages.show');
