import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Portal\NewsController::latest
* @see app/Http/Controllers/Portal/NewsController.php:26
* @route '/berita-terbaru'
*/
export const latest = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: latest.url(options),
    method: 'get',
})

latest.definition = {
    methods: ["get","head"],
    url: '/berita-terbaru',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Portal\NewsController::latest
* @see app/Http/Controllers/Portal/NewsController.php:26
* @route '/berita-terbaru'
*/
latest.url = (options?: RouteQueryOptions) => {
    return latest.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Portal\NewsController::latest
* @see app/Http/Controllers/Portal/NewsController.php:26
* @route '/berita-terbaru'
*/
latest.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: latest.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\NewsController::latest
* @see app/Http/Controllers/Portal/NewsController.php:26
* @route '/berita-terbaru'
*/
latest.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: latest.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Portal\NewsController::latest
* @see app/Http/Controllers/Portal/NewsController.php:26
* @route '/berita-terbaru'
*/
const latestForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: latest.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\NewsController::latest
* @see app/Http/Controllers/Portal/NewsController.php:26
* @route '/berita-terbaru'
*/
latestForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: latest.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\NewsController::latest
* @see app/Http/Controllers/Portal/NewsController.php:26
* @route '/berita-terbaru'
*/
latestForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: latest.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

latest.form = latestForm

/**
* @see \App\Http\Controllers\Portal\NewsController::show
* @see app/Http/Controllers/Portal/NewsController.php:49
* @route '/berita/{slug}'
*/
export const show = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/berita/{slug}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Portal\NewsController::show
* @see app/Http/Controllers/Portal/NewsController.php:49
* @route '/berita/{slug}'
*/
show.url = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return show.definition.url
            .replace('{slug}', parsedArgs.slug.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Portal\NewsController::show
* @see app/Http/Controllers/Portal/NewsController.php:49
* @route '/berita/{slug}'
*/
show.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\NewsController::show
* @see app/Http/Controllers/Portal/NewsController.php:49
* @route '/berita/{slug}'
*/
show.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Portal\NewsController::show
* @see app/Http/Controllers/Portal/NewsController.php:49
* @route '/berita/{slug}'
*/
const showForm = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\NewsController::show
* @see app/Http/Controllers/Portal/NewsController.php:49
* @route '/berita/{slug}'
*/
showForm.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\NewsController::show
* @see app/Http/Controllers/Portal/NewsController.php:49
* @route '/berita/{slug}'
*/
showForm.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

show.form = showForm

/**
* @see \App\Http\Controllers\Portal\NewsController::category
* @see app/Http/Controllers/Portal/NewsController.php:75
* @route '/kategori/{slug}'
*/
export const category = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: category.url(args, options),
    method: 'get',
})

category.definition = {
    methods: ["get","head"],
    url: '/kategori/{slug}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Portal\NewsController::category
* @see app/Http/Controllers/Portal/NewsController.php:75
* @route '/kategori/{slug}'
*/
category.url = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return category.definition.url
            .replace('{slug}', parsedArgs.slug.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Portal\NewsController::category
* @see app/Http/Controllers/Portal/NewsController.php:75
* @route '/kategori/{slug}'
*/
category.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: category.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\NewsController::category
* @see app/Http/Controllers/Portal/NewsController.php:75
* @route '/kategori/{slug}'
*/
category.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: category.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Portal\NewsController::category
* @see app/Http/Controllers/Portal/NewsController.php:75
* @route '/kategori/{slug}'
*/
const categoryForm = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: category.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\NewsController::category
* @see app/Http/Controllers/Portal/NewsController.php:75
* @route '/kategori/{slug}'
*/
categoryForm.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: category.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\NewsController::category
* @see app/Http/Controllers/Portal/NewsController.php:75
* @route '/kategori/{slug}'
*/
categoryForm.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: category.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

category.form = categoryForm

/**
* @see \App\Http\Controllers\Portal\NewsController::tag
* @see app/Http/Controllers/Portal/NewsController.php:92
* @route '/tag/{slug}'
*/
export const tag = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: tag.url(args, options),
    method: 'get',
})

tag.definition = {
    methods: ["get","head"],
    url: '/tag/{slug}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Portal\NewsController::tag
* @see app/Http/Controllers/Portal/NewsController.php:92
* @route '/tag/{slug}'
*/
tag.url = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return tag.definition.url
            .replace('{slug}', parsedArgs.slug.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Portal\NewsController::tag
* @see app/Http/Controllers/Portal/NewsController.php:92
* @route '/tag/{slug}'
*/
tag.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: tag.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\NewsController::tag
* @see app/Http/Controllers/Portal/NewsController.php:92
* @route '/tag/{slug}'
*/
tag.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: tag.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Portal\NewsController::tag
* @see app/Http/Controllers/Portal/NewsController.php:92
* @route '/tag/{slug}'
*/
const tagForm = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: tag.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\NewsController::tag
* @see app/Http/Controllers/Portal/NewsController.php:92
* @route '/tag/{slug}'
*/
tagForm.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: tag.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\NewsController::tag
* @see app/Http/Controllers/Portal/NewsController.php:92
* @route '/tag/{slug}'
*/
tagForm.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: tag.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

tag.form = tagForm

/**
* @see \App\Http\Controllers\Portal\NewsController::search
* @see app/Http/Controllers/Portal/NewsController.php:109
* @route '/cari'
*/
export const search = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: search.url(options),
    method: 'get',
})

search.definition = {
    methods: ["get","head"],
    url: '/cari',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Portal\NewsController::search
* @see app/Http/Controllers/Portal/NewsController.php:109
* @route '/cari'
*/
search.url = (options?: RouteQueryOptions) => {
    return search.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Portal\NewsController::search
* @see app/Http/Controllers/Portal/NewsController.php:109
* @route '/cari'
*/
search.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: search.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\NewsController::search
* @see app/Http/Controllers/Portal/NewsController.php:109
* @route '/cari'
*/
search.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: search.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Portal\NewsController::search
* @see app/Http/Controllers/Portal/NewsController.php:109
* @route '/cari'
*/
const searchForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: search.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\NewsController::search
* @see app/Http/Controllers/Portal/NewsController.php:109
* @route '/cari'
*/
searchForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: search.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\NewsController::search
* @see app/Http/Controllers/Portal/NewsController.php:109
* @route '/cari'
*/
searchForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: search.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

search.form = searchForm

const news = {
    latest: Object.assign(latest, latest),
    show: Object.assign(show, show),
    category: Object.assign(category, category),
    tag: Object.assign(tag, tag),
    search: Object.assign(search, search),
}

export default news