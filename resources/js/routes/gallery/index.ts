import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Portal\GalleryController::photos
* @see app/Http/Controllers/Portal/GalleryController.php:12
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
* @see app/Http/Controllers/Portal/GalleryController.php:12
* @route '/foto'
*/
photos.url = (options?: RouteQueryOptions) => {
    return photos.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Portal\GalleryController::photos
* @see app/Http/Controllers/Portal/GalleryController.php:12
* @route '/foto'
*/
photos.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: photos.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\GalleryController::photos
* @see app/Http/Controllers/Portal/GalleryController.php:12
* @route '/foto'
*/
photos.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: photos.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Portal\GalleryController::photos
* @see app/Http/Controllers/Portal/GalleryController.php:12
* @route '/foto'
*/
const photosForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: photos.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\GalleryController::photos
* @see app/Http/Controllers/Portal/GalleryController.php:12
* @route '/foto'
*/
photosForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: photos.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\GalleryController::photos
* @see app/Http/Controllers/Portal/GalleryController.php:12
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
* @see \App\Http\Controllers\Portal\GalleryController::videos
* @see app/Http/Controllers/Portal/GalleryController.php:21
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
* @see app/Http/Controllers/Portal/GalleryController.php:21
* @route '/video'
*/
videos.url = (options?: RouteQueryOptions) => {
    return videos.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Portal\GalleryController::videos
* @see app/Http/Controllers/Portal/GalleryController.php:21
* @route '/video'
*/
videos.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: videos.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\GalleryController::videos
* @see app/Http/Controllers/Portal/GalleryController.php:21
* @route '/video'
*/
videos.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: videos.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Portal\GalleryController::videos
* @see app/Http/Controllers/Portal/GalleryController.php:21
* @route '/video'
*/
const videosForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: videos.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\GalleryController::videos
* @see app/Http/Controllers/Portal/GalleryController.php:21
* @route '/video'
*/
videosForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: videos.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\GalleryController::videos
* @see app/Http/Controllers/Portal/GalleryController.php:21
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

const gallery = {
    photos: Object.assign(photos, photos),
    videos: Object.assign(videos, videos),
}

export default gallery