<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Pedoman Media Siber, Disclaimer, Kebijakan Privasi, Tentang Kami.
        Schema::create('pages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('title');
            $table->string('slug')->unique();
            $table->string('description', 500)->nullable()->comment('subjudul di bawah judul');
            $table->text('notice')->nullable()->comment('kotak catatan di atas isi');
            $table->longText('content')->nullable()->comment('HTML; Daftar Isi dibuat dari judul h2');
            $table->boolean('is_published')->default(true);
            $table->timestamps();
        });

        // Susunan redaksi; anggota tidak harus punya akun CMS.
        Schema::create('team_members', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('photo_media_id')->nullable()->constrained('media')->nullOnDelete();
            $table->string('name', 100);
            $table->string('position', 100)->comment('jabatan');
            $table->string('level', 20)->default('staff')->comment('leader, editor, staff');
            $table->string('email')->nullable();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['level', 'sort_order']);
        });

        // Kontak redaksi, media sosial, penerbit, angka di Tentang Kami, dll.
        Schema::create('settings', function (Blueprint $table) {
            $table->string('key', 100)->primary();
            $table->json('value')->nullable();
            $table->timestamps();
        });

        // Teks berjalan "BARU!" di bagian paling atas.
        Schema::create('tickers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('article_id')->nullable()->constrained()->nullOnDelete();
            $table->string('title');
            $table->string('url', 500)->nullable()->comment('dipakai bila tidak menaut ke berita');
            $table->timestamp('starts_at')->nullable();
            $table->timestamp('ends_at')->nullable();
            $table->boolean('is_active')->default(true);
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();

            $table->index(['is_active', 'sort_order']);
        });

        Schema::create('advertisements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('media_id')->nullable()->constrained('media')->nullOnDelete();
            $table->string('title');
            $table->string('placement', 30)->comment('header (728x90), sidebar (368x300), home_bottom (1200x120)');
            $table->string('target_url', 500)->nullable();
            $table->timestamp('starts_at')->nullable();
            $table->timestamp('ends_at')->nullable();
            $table->boolean('is_active')->default(true);
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->unsignedBigInteger('impressions_count')->default(0);
            $table->unsignedBigInteger('clicks_count')->default(0);
            $table->timestamps();

            $table->index(['placement', 'is_active', 'sort_order']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('advertisements');
        Schema::dropIfExists('tickers');
        Schema::dropIfExists('settings');
        Schema::dropIfExists('team_members');
        Schema::dropIfExists('pages');
    }
};
