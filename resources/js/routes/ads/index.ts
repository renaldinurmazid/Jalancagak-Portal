import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Portal\AdController::click
* @see app/Http/Controllers/Portal/AdController.php:15
* @route '/iklan/{ad}/klik'
*/
export const click = (args: { ad: string | number } | [ad: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: click.url(args, options),
    method: 'get',
})

click.definition = {
    methods: ["get","head"],
    url: '/iklan/{ad}/klik',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Portal\AdController::click
* @see app/Http/Controllers/Portal/AdController.php:15
* @route '/iklan/{ad}/klik'
*/
click.url = (args: { ad: string | number } | [ad: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { ad: args }
    }

    if (Array.isArray(args)) {
        args = {
            ad: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        ad: args.ad,
    }

    return click.definition.url
            .replace('{ad}', parsedArgs.ad.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Portal\AdController::click
* @see app/Http/Controllers/Portal/AdController.php:15
* @route '/iklan/{ad}/klik'
*/
click.get = (args: { ad: string | number } | [ad: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: click.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\AdController::click
* @see app/Http/Controllers/Portal/AdController.php:15
* @route '/iklan/{ad}/klik'
*/
click.head = (args: { ad: string | number } | [ad: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: click.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Portal\AdController::click
* @see app/Http/Controllers/Portal/AdController.php:15
* @route '/iklan/{ad}/klik'
*/
const clickForm = (args: { ad: string | number } | [ad: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: click.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\AdController::click
* @see app/Http/Controllers/Portal/AdController.php:15
* @route '/iklan/{ad}/klik'
*/
clickForm.get = (args: { ad: string | number } | [ad: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: click.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\AdController::click
* @see app/Http/Controllers/Portal/AdController.php:15
* @route '/iklan/{ad}/klik'
*/
clickForm.head = (args: { ad: string | number } | [ad: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: click.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

click.form = clickForm

const ads = {
    click: Object.assign(click, click),
}

export default ads