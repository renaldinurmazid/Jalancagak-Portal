<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/** Kolom tambahan yang dibutuhkan desain admin. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('categories', function (Blueprint $table) {
            $table->string('color', 7)->nullable()->after('description')->comment('warna label, mis. #1f3d2b');
        });

        Schema::table('regions', function (Blueprint $table) {
            $table->foreignId('contributor_id')->nullable()->after('type')->constrained('users')->nullOnDelete();
            $table->boolean('is_active')->default(true)->after('contributor_id');
        });

        Schema::table('article_daily_views', function (Blueprint $table) {
            $table->unsignedInteger('mobile_views')->default(0)->after('views')->comment('bagian dari views');
        });

        Schema::table('comments', function (Blueprint $table) {
            $table->softDeletes();
        });

        Schema::table('contact_messages', function (Blueprint $table) {
            $table->text('reply_body')->nullable()->after('status')->comment('balasan atau drafnya');
            $table->timestamp('replied_at')->nullable()->after('reply_body');
        });

        Schema::table('newsletter_subscribers', function (Blueprint $table) {
            $table->string('source', 30)->nullable()->after('status')->comment('beranda, footer, detail');
        });

        Schema::table('pages', function (Blueprint $table) {
            $table->boolean('show_in_footer')->default(true)->after('is_published');
            $table->string('meta_title')->nullable()->after('show_in_footer');
            $table->string('meta_description', 300)->nullable()->after('meta_title');
        });

        Schema::table('advertisements', function (Blueprint $table) {
            $table->string('advertiser', 150)->nullable()->after('title');
            $table->string('alt_text')->nullable()->after('advertiser');
        });

        // Slot 1200 × 120 di desain admin menjadi slot "Footer".
        DB::table('advertisements')->where('placement', 'home_bottom')->update(['placement' => 'footer']);

        Schema::table('users', function (Blueprint $table) {
            $table->timestamp('last_login_at')->nullable()->after('is_active');
        });

        Schema::table('media', function (Blueprint $table) {
            $table->string('caption', 500)->nullable()->after('alt');
        });

        Schema::table('videos', function (Blueprint $table) {
            $table->boolean('allow_comments')->default(true)->after('is_featured');
        });

        Schema::table('albums', function (Blueprint $table) {
            $table->boolean('allow_comments')->default(true)->after('is_featured');
        });

        Schema::create('tag_video', function (Blueprint $table) {
            $table->foreignId('video_id')->constrained()->cascadeOnDelete();
            $table->foreignId('tag_id')->constrained()->cascadeOnDelete();
            $table->primary(['video_id', 'tag_id']);
        });

        Schema::create('album_tag', function (Blueprint $table) {
            $table->foreignId('album_id')->constrained()->cascadeOnDelete();
            $table->foreignId('tag_id')->constrained()->cascadeOnDelete();
            $table->primary(['album_id', 'tag_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('album_tag');
        Schema::dropIfExists('tag_video');

        Schema::table('regions', fn (Blueprint $table) => $table->dropConstrainedForeignId('contributor_id'));

        $columns = [
            'categories' => ['color'],
            'regions' => ['is_active'],
            'article_daily_views' => ['mobile_views'],
            'comments' => ['deleted_at'],
            'contact_messages' => ['reply_body', 'replied_at'],
            'newsletter_subscribers' => ['source'],
            'pages' => ['show_in_footer', 'meta_title', 'meta_description'],
            'advertisements' => ['advertiser', 'alt_text'],
            'users' => ['last_login_at'],
            'media' => ['caption'],
            'videos' => ['allow_comments'],
            'albums' => ['allow_comments'],
        ];

        foreach ($columns as $name => $drop) {
            Schema::table($name, fn (Blueprint $table) => $table->dropColumn($drop));
        }

        DB::table('advertisements')->where('placement', 'footer')->update(['placement' => 'home_bottom']);
    }
};
