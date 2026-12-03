import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\InteractionController::preview
* @see app/Http/Controllers/Admin/InteractionController.php:116
* @route '/admin/berita/{article}/pratinjau'
*/
export const preview = (args: { article: string | number } | [article: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: preview.url(args, options),
    method: 'get',
})

preview.definition = {
    methods: ["get","head"],
    url: '/admin/berita/{article}/pratinjau',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\InteractionController::preview
* @see app/Http/Controllers/Admin/InteractionController.php:116
* @route '/admin/berita/{article}/pratinjau'
*/
preview.url = (args: { article: string | number } | [article: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { article: args }
    }

    if (Array.isArray(args)) {
        args = {
            article: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        article: args.article,
    }

    return preview.definition.url
            .replace('{article}', parsedArgs.article.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\InteractionController::preview
* @see app/Http/Controllers/Admin/InteractionController.php:116
* @route '/admin/berita/{article}/pratinjau'
*/
preview.get = (args: { article: string | number } | [article: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: preview.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\InteractionController::preview
* @see app/Http/Controllers/Admin/InteractionController.php:116
* @route '/admin/berita/{article}/pratinjau'
*/
preview.head = (args: { article: string | number } | [article: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: preview.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\InteractionController::preview
* @see app/Http/Controllers/Admin/InteractionController.php:116
* @route '/admin/berita/{article}/pratinjau'
*/
const previewForm = (args: { article: string | number } | [article: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: preview.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\InteractionController::preview
* @see app/Http/Controllers/Admin/InteractionController.php:116
* @route '/admin/berita/{article}/pratinjau'
*/
previewForm.get = (args: { article: string | number } | [article: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: preview.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\InteractionController::preview
* @see app/Http/Controllers/Admin/InteractionController.php:116
* @route '/admin/berita/{article}/pratinjau'
*/
previewForm.head = (args: { article: string | number } | [article: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: preview.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

preview.form = previewForm

const articles = {
    preview: Object.assign(preview, preview),
}

export default articles