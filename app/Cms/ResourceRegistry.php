<?php

namespace App\Cms;

use App\Cms\Resources\AdvertisementResource;
use App\Cms\Resources\AlbumResource;
use App\Cms\Resources\ArticleResource;
use App\Cms\Resources\CategoryResource;
use App\Cms\Resources\CommentResource;
use App\Cms\Resources\ContactMessageResource;
use App\Cms\Resources\PageResource;
use App\Cms\Resources\RegionResource;
use App\Cms\Resources\SubscriberResource;
use App\Cms\Resources\TagResource;
use App\Cms\Resources\TeamMemberResource;
use App\Cms\Resources\TickerResource;
use App\Cms\Resources\UserResource;
use App\Cms\Resources\VideoResource;

final class ResourceRegistry
{
    /** Daftarkan modul baru di sini. */
    private const RESOURCES = [
        ArticleResource::class,
        VideoResource::class,
        AlbumResource::class,
        CategoryResource::class,
        TagResource::class,
        RegionResource::class,
        CommentResource::class,
        ContactMessageResource::class,
        SubscriberResource::class,
        PageResource::class,
        TeamMemberResource::class,
        TickerResource::class,
        AdvertisementResource::class,
        UserResource::class,
    ];

    /** @return array<string, CmsResource> berdasarkan key */
    public static function all(): array
    {
        $resources = [];

        foreach (self::RESOURCES as $class) {
            $resource = new $class;
            $resources[$resource->key()] = $resource;
        }

        return $resources;
    }

    /** @return list<string> */
    public static function keys(): array
    {
        return array_keys(self::all());
    }

    public static function find(string $key): ?CmsResource
    {
        return self::all()[$key] ?? null;
    }
}
