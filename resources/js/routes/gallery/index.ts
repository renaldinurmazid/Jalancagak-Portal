import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Portal\GalleryController::photos
* @see app/Http/Controllers/Portal/GalleryController.php:24
* @route '/foto'
*/
export const photos = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: photos.url(options),
    method: 'get',
})

photos.definition = {
    methods: ["get","head"],
    url: '/foto',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Portal\GalleryController::photos
* @see app/Http/Controllers/Portal/GalleryController.php:24
* @route '/foto'
*/
photos.url = (options?: RouteQueryOptions) => {
    return photos.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Portal\GalleryController::photos
* @see app/Http/Controllers/Portal/GalleryController.php:24
* @route '/foto'
*/
photos.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: photos.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\GalleryController::photos
* @see app/Http/Controllers/Portal/GalleryController.php:24
* @route '/foto'
*/
photos.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: photos.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Portal\GalleryController::photos
* @see app/Http/Controllers/Portal/GalleryController.php:24
* @route '/foto'
*/
const photosForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: photos.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\GalleryController::photos
* @see app/Http/Controllers/Portal/GalleryController.php:24
* @route '/foto'
*/
photosForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: photos.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\GalleryController::photos
* @see app/Http/Controllers/Portal/GalleryController.php:24
* @route '/foto'
*/
photosForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: photos.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

photos.form = photosForm

/**
* @see \App\Http\Controllers\Portal\GalleryController::album
* @see app/Http/Controllers/Portal/GalleryController.php:56
* @route '/foto/{slug}'
*/
export const album = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: album.url(args, options),
    method: 'get',
})

album.definition = {
    methods: ["get","head"],
    url: '/foto/{slug}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Portal\GalleryController::album
* @see app/Http/Controllers/Portal/GalleryController.php:56
* @route '/foto/{slug}'
*/
album.url = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { slug: args }
    }

    if (Array.isArray(args)) {
        args = {
            slug: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        slug: args.slug,
    }

    return album.definition.url
            .replace('{slug}', parsedArgs.slug.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Portal\GalleryController::album
* @see app/Http/Controllers/Portal/GalleryController.php:56
* @route '/foto/{slug}'
*/
album.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: album.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\GalleryController::album
* @see app/Http/Controllers/Portal/GalleryController.php:56
* @route '/foto/{slug}'
*/
album.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: album.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Portal\GalleryController::album
* @see app/Http/Controllers/Portal/GalleryController.php:56
* @route '/foto/{slug}'
*/
const albumForm = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: album.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\GalleryController::album
* @see app/Http/Controllers/Portal/GalleryController.php:56
* @route '/foto/{slug}'
*/
albumForm.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: album.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\GalleryController::album
* @see app/Http/Controllers/Portal/GalleryController.php:56
* @route '/foto/{slug}'
*/
albumForm.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: album.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

album.form = albumForm

/**
* @see \App\Http\Controllers\Portal\GalleryController::videos
* @see app/Http/Controllers/Portal/GalleryController.php:82
* @route '/video'
*/
export const videos = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: videos.url(options),
    method: 'get',
})

videos.definition = {
    methods: ["get","head"],
    url: '/video',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Portal\GalleryController::videos
* @see app/Http/Controllers/Portal/GalleryController.php:82
* @route '/video'
*/
videos.url = (options?: RouteQueryOptions) => {
    return videos.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Portal\GalleryController::videos
* @see app/Http/Controllers/Portal/GalleryController.php:82
* @route '/video'
*/
videos.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: videos.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\GalleryController::videos
* @see app/Http/Controllers/Portal/GalleryController.php:82
* @route '/video'
*/
videos.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: videos.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Portal\GalleryController::videos
* @see app/Http/Controllers/Portal/GalleryController.php:82
* @route '/video'
*/
const videosForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: videos.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\GalleryController::videos
* @see app/Http/Controllers/Portal/GalleryController.php:82
* @route '/video'
*/
videosForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: videos.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\GalleryController::videos
* @see app/Http/Controllers/Portal/GalleryController.php:82
* @route '/video'
*/
videosForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: videos.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

videos.form = videosForm

/**
* @see \App\Http\Controllers\Portal\GalleryController::video
* @see app/Http/Controllers/Portal/GalleryController.php:104
* @route '/video/{slug}'
*/
export const video = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: video.url(args, options),
    method: 'get',
})

video.definition = {
    methods: ["get","head"],
    url: '/video/{slug}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Portal\GalleryController::video
* @see app/Http/Controllers/Portal/GalleryController.php:104
* @route '/video/{slug}'
*/
video.url = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { slug: args }
    }

    if (Array.isArray(args)) {
        args = {
            slug: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        slug: args.slug,
    }

    return video.definition.url
            .replace('{slug}', parsedArgs.slug.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Portal\GalleryController::video
* @see app/Http/Controllers/Portal/GalleryController.php:104
* @route '/video/{slug}'
*/
video.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: video.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\GalleryController::video
* @see app/Http/Controllers/Portal/GalleryController.php:104
* @route '/video/{slug}'
*/
video.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: video.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Portal\GalleryController::video
* @see app/Http/Controllers/Portal/GalleryController.php:104
* @route '/video/{slug}'
*/
const videoForm = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: video.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\GalleryController::video
* @see app/Http/Controllers/Portal/GalleryController.php:104
* @route '/video/{slug}'
*/
videoForm.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: video.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\GalleryController::video
* @see app/Http/Controllers/Portal/GalleryController.php:104
* @route '/video/{slug}'
*/
videoForm.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: video.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

video.form = videoForm

const gallery = {
    photos: Object.assign(photos, photos),
    album: Object.assign(album, album),
    videos: Object.assign(videos, videos),
    video: Object.assign(video, video),
}

export default gallery