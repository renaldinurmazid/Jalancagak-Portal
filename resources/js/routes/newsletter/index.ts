import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
import confirmD7e05f from './confirm'
import unsubscribeAffe48 from './unsubscribe'
/**
* @see \App\Http\Controllers\Portal\NewsletterController::store
* @see app/Http/Controllers/Portal/NewsletterController.php:23
* @route '/buletin'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/buletin',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Portal\NewsletterController::store
* @see app/Http/Controllers/Portal/NewsletterController.php:23
* @route '/buletin'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Portal\NewsletterController::store
* @see app/Http/Controllers/Portal/NewsletterController.php:23
* @route '/buletin'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Portal\NewsletterController::store
* @see app/Http/Controllers/Portal/NewsletterController.php:23
* @route '/buletin'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Portal\NewsletterController::store
* @see app/Http/Controllers/Portal/NewsletterController.php:23
* @route '/buletin'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Portal\NewsletterController::confirm
* @see app/Http/Controllers/Portal/NewsletterController.php:61
* @route '/buletin/konfirmasi/{token}'
*/
export const confirm = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: confirm.url(args, options),
    method: 'get',
})

confirm.definition = {
    methods: ["get","head"],
    url: '/buletin/konfirmasi/{token}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Portal\NewsletterController::confirm
* @see app/Http/Controllers/Portal/NewsletterController.php:61
* @route '/buletin/konfirmasi/{token}'
*/
confirm.url = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return confirm.definition.url
            .replace('{token}', parsedArgs.token.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Portal\NewsletterController::confirm
* @see app/Http/Controllers/Portal/NewsletterController.php:61
* @route '/buletin/konfirmasi/{token}'
*/
confirm.get = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: confirm.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\NewsletterController::confirm
* @see app/Http/Controllers/Portal/NewsletterController.php:61
* @route '/buletin/konfirmasi/{token}'
*/
confirm.head = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: confirm.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Portal\NewsletterController::confirm
* @see app/Http/Controllers/Portal/NewsletterController.php:61
* @route '/buletin/konfirmasi/{token}'
*/
const confirmForm = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: confirm.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\NewsletterController::confirm
* @see app/Http/Controllers/Portal/NewsletterController.php:61
* @route '/buletin/konfirmasi/{token}'
*/
confirmForm.get = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: confirm.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\NewsletterController::confirm
* @see app/Http/Controllers/Portal/NewsletterController.php:61
* @route '/buletin/konfirmasi/{token}'
*/
confirmForm.head = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: confirm.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

confirm.form = confirmForm

/**
* @see \App\Http\Controllers\Portal\NewsletterController::unsubscribe
* @see app/Http/Controllers/Portal/NewsletterController.php:78
* @route '/buletin/berhenti/{token}'
*/
export const unsubscribe = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: unsubscribe.url(args, options),
    method: 'get',
})

unsubscribe.definition = {
    methods: ["get","head"],
    url: '/buletin/berhenti/{token}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Portal\NewsletterController::unsubscribe
* @see app/Http/Controllers/Portal/NewsletterController.php:78
* @route '/buletin/berhenti/{token}'
*/
unsubscribe.url = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return unsubscribe.definition.url
            .replace('{token}', parsedArgs.token.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Portal\NewsletterController::unsubscribe
* @see app/Http/Controllers/Portal/NewsletterController.php:78
* @route '/buletin/berhenti/{token}'
*/
unsubscribe.get = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: unsubscribe.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\NewsletterController::unsubscribe
* @see app/Http/Controllers/Portal/NewsletterController.php:78
* @route '/buletin/berhenti/{token}'
*/
unsubscribe.head = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: unsubscribe.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Portal\NewsletterController::unsubscribe
* @see app/Http/Controllers/Portal/NewsletterController.php:78
* @route '/buletin/berhenti/{token}'
*/
const unsubscribeForm = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: unsubscribe.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\NewsletterController::unsubscribe
* @see app/Http/Controllers/Portal/NewsletterController.php:78
* @route '/buletin/berhenti/{token}'
*/
unsubscribeForm.get = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: unsubscribe.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\NewsletterController::unsubscribe
* @see app/Http/Controllers/Portal/NewsletterController.php:78
* @route '/buletin/berhenti/{token}'
*/
unsubscribeForm.head = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: unsubscribe.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

unsubscribe.form = unsubscribeForm

const newsletter = {
    store: Object.assign(store, store),
    confirm: Object.assign(confirm, confirmD7e05f),
    unsubscribe: Object.assign(unsubscribe, unsubscribeAffe48),
}

export default newsletter