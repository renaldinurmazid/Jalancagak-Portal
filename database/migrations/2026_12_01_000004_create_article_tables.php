<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('articles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained()->restrictOnDelete();
            $table->foreignId('region_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('author_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('editor_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('cover_media_id')->nullable()->constrained('media')->nullOnDelete();

            $table->string('title');
            $table->string('slug')->unique();
            $table->string('excerpt', 500)->nullable();
            $table->longText('content')->nullable()->comment('HTML dari editor; wajib disanitasi');
            $table->string('cover_caption')->nullable();
            $table->string('byline', 100)->nullable()->comment('pengganti nama penulis, mis. Tim Redaksi');

            $table->string('status', 20)->default('draft')->comment('draft, review, published, archived');
            $table->timestamp('published_at')->nullable()->comment('waktu di masa depan = terjadwal');

            $table->boolean('is_headline')->default(false)->comment('berita utama beranda');
            $table->boolean('is_recommended')->default(false)->comment('blok Rekomendasi');
            $table->boolean('is_sponsored')->default(false)->comment('wajib diberi label advertorial');
            $table->boolean('allow_comments')->default(true);

            $table->unsignedSmallInteger('reading_minutes')->default(1);
            $table->unsignedBigInteger('views_count')->default(0);
            $table->unsignedInteger('comments_count')->default(0)->comment('hanya komentar disetujui');

            $table->string('meta_title')->nullable();
            $table->string('meta_description', 300)->nullable();

            $table->timestamps();
            $table->softDeletes();

            $table->index(['status', 'published_at']);
            $table->index(['category_id', 'status', 'published_at']);
            $table->index(['region_id', 'status', 'published_at']);
            $table->index(['status', 'views_count']);
            $table->index(['is_headline', 'status', 'published_at']);
            $table->index(['is_recommended', 'status', 'published_at']);

            // SQLite (dipakai saat test) tidak mendukung indeks fulltext.
            if (DB::connection()->getDriverName() !== 'sqlite') {
                $table->fullText(['title', 'excerpt', 'content']);
            }
        });

        Schema::create('article_tag', function (Blueprint $table) {
            $table->foreignId('article_id')->constrained()->cascadeOnDelete();
            $table->foreignId('tag_id')->constrained()->cascadeOnDelete();

            $table->primary(['article_id', 'tag_id']);
        });

        // Ralat dan hak jawab ditautkan pada berita beserta waktunya.
        Schema::create('article_corrections', function (Blueprint $table) {
            $table->id();
            $table->foreignId('article_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('type', 20)->default('koreksi')->comment('ralat, koreksi, hak_jawab');
            $table->text('note');
            $table->timestamp('corrected_at');
            $table->timestamps();
        });

        // Rekap harian untuk menghitung Terpopuler dalam rentang waktu.
        Schema::create('article_daily_views', function (Blueprint $table) {
            $table->foreignId('article_id')->constrained()->cascadeOnDelete();
            $table->date('date');
            $table->unsignedInteger('views')->default(0);

            $table->primary(['article_id', 'date']);
            $table->index(['date', 'views']);
        });

        Schema::create('comments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('article_id')->constrained()->cascadeOnDelete();
            $table->foreignId('parent_id')->nullable()->constrained('comments')->cascadeOnDelete();
            $table->string('name', 100);
            $table->string('email');
            $table->text('body');
            $table->string('status', 20)->default('pending')->comment('pending, approved, rejected, spam');
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->foreignId('moderated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('moderated_at')->nullable();
            $table->timestamps();

            $table->index(['article_id', 'status', 'created_at']);
            $table->index(['status', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('comments');
        Schema::dropIfExists('article_daily_views');
        Schema::dropIfExists('article_corrections');
        Schema::dropIfExists('article_tag');
        Schema::dropIfExists('articles');
    }
};
