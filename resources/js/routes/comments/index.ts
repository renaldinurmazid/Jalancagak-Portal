import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Portal\CommentController::store
* @see app/Http/Controllers/Portal/CommentController.php:18
* @route '/berita/{slug}/komentar'
*/
export const store = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/berita/{slug}/komentar',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Portal\CommentController::store
* @see app/Http/Controllers/Portal/CommentController.php:18
* @route '/berita/{slug}/komentar'
*/
store.url = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return store.definition.url
            .replace('{slug}', parsedArgs.slug.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Portal\CommentController::store
* @see app/Http/Controllers/Portal/CommentController.php:18
* @route '/berita/{slug}/komentar'
*/
store.post = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Portal\CommentController::store
* @see app/Http/Controllers/Portal/CommentController.php:18
* @route '/berita/{slug}/komentar'
*/
const storeForm = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Portal\CommentController::store
* @see app/Http/Controllers/Portal/CommentController.php:18
* @route '/berita/{slug}/komentar'
*/
storeForm.post = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

store.form = storeForm

const comments = {
    store: Object.assign(store, store),
}

export default comments