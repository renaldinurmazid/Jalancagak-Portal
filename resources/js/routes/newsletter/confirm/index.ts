import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Portal\NewsletterController::store
* @see app/Http/Controllers/Portal/NewsletterController.php:66
* @route '/buletin/konfirmasi/{token}'
*/
export const store = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/buletin/konfirmasi/{token}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Portal\NewsletterController::store
* @see app/Http/Controllers/Portal/NewsletterController.php:66
* @route '/buletin/konfirmasi/{token}'
*/
store.url = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { token: args }
    }

    if (Array.isArray(args)) {
        args = {
            token: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        token: args.token,
    }

    return store.definition.url
            .replace('{token}', parsedArgs.token.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Portal\NewsletterController::store
* @see app/Http/Controllers/Portal/NewsletterController.php:66
* @route '/buletin/konfirmasi/{token}'
*/
store.post = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Portal\NewsletterController::store
* @see app/Http/Controllers/Portal/NewsletterController.php:66
* @route '/buletin/konfirmasi/{token}'
*/
const storeForm = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Portal\NewsletterController::store
* @see app/Http/Controllers/Portal/NewsletterController.php:66
* @route '/buletin/konfirmasi/{token}'
*/
storeForm.post = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

store.form = storeForm

const confirm = {
    store: Object.assign(store, store),
}

export default confirm