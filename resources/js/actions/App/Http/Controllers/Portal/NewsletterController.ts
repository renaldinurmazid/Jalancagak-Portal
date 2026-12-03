import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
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
* @see \App\Http\Controllers\Portal\NewsletterController::confirmation
* @see app/Http/Controllers/Portal/NewsletterController.php:61
* @route '/buletin/konfirmasi/{token}'
*/
export const confirmation = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: confirmation.url(args, options),
    method: 'get',
})

confirmation.definition = {
    methods: ["get","head"],
    url: '/buletin/konfirmasi/{token}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Portal\NewsletterController::confirmation
* @see app/Http/Controllers/Portal/NewsletterController.php:61
* @route '/buletin/konfirmasi/{token}'
*/
confirmation.url = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return confirmation.definition.url
            .replace('{token}', parsedArgs.token.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Portal\NewsletterController::confirmation
* @see app/Http/Controllers/Portal/NewsletterController.php:61
* @route '/buletin/konfirmasi/{token}'
*/
confirmation.get = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: confirmation.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\NewsletterController::confirmation
* @see app/Http/Controllers/Portal/NewsletterController.php:61
* @route '/buletin/konfirmasi/{token}'
*/
confirmation.head = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: confirmation.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Portal\NewsletterController::confirmation
* @see app/Http/Controllers/Portal/NewsletterController.php:61
* @route '/buletin/konfirmasi/{token}'
*/
const confirmationForm = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: confirmation.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\NewsletterController::confirmation
* @see app/Http/Controllers/Portal/NewsletterController.php:61
* @route '/buletin/konfirmasi/{token}'
*/
confirmationForm.get = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: confirmation.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\NewsletterController::confirmation
* @see app/Http/Controllers/Portal/NewsletterController.php:61
* @route '/buletin/konfirmasi/{token}'
*/
confirmationForm.head = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: confirmation.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

confirmation.form = confirmationForm

/**
* @see \App\Http\Controllers\Portal\NewsletterController::confirm
* @see app/Http/Controllers/Portal/NewsletterController.php:66
* @route '/buletin/konfirmasi/{token}'
*/
export const confirm = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: confirm.url(args, options),
    method: 'post',
})

confirm.definition = {
    methods: ["post"],
    url: '/buletin/konfirmasi/{token}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Portal\NewsletterController::confirm
* @see app/Http/Controllers/Portal/NewsletterController.php:66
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
* @see app/Http/Controllers/Portal/NewsletterController.php:66
* @route '/buletin/konfirmasi/{token}'
*/
confirm.post = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: confirm.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Portal\NewsletterController::confirm
* @see app/Http/Controllers/Portal/NewsletterController.php:66
* @route '/buletin/konfirmasi/{token}'
*/
const confirmForm = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: confirm.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Portal\NewsletterController::confirm
* @see app/Http/Controllers/Portal/NewsletterController.php:66
* @route '/buletin/konfirmasi/{token}'
*/
confirmForm.post = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: confirm.url(args, options),
    method: 'post',
})

confirm.form = confirmForm

/**
* @see \App\Http\Controllers\Portal\NewsletterController::unsubscription
* @see app/Http/Controllers/Portal/NewsletterController.php:78
* @route '/buletin/berhenti/{token}'
*/
export const unsubscription = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: unsubscription.url(args, options),
    method: 'get',
})

unsubscription.definition = {
    methods: ["get","head"],
    url: '/buletin/berhenti/{token}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Portal\NewsletterController::unsubscription
* @see app/Http/Controllers/Portal/NewsletterController.php:78
* @route '/buletin/berhenti/{token}'
*/
unsubscription.url = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return unsubscription.definition.url
            .replace('{token}', parsedArgs.token.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Portal\NewsletterController::unsubscription
* @see app/Http/Controllers/Portal/NewsletterController.php:78
* @route '/buletin/berhenti/{token}'
*/
unsubscription.get = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: unsubscription.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\NewsletterController::unsubscription
* @see app/Http/Controllers/Portal/NewsletterController.php:78
* @route '/buletin/berhenti/{token}'
*/
unsubscription.head = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: unsubscription.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Portal\NewsletterController::unsubscription
* @see app/Http/Controllers/Portal/NewsletterController.php:78
* @route '/buletin/berhenti/{token}'
*/
const unsubscriptionForm = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: unsubscription.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\NewsletterController::unsubscription
* @see app/Http/Controllers/Portal/NewsletterController.php:78
* @route '/buletin/berhenti/{token}'
*/
unsubscriptionForm.get = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: unsubscription.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\NewsletterController::unsubscription
* @see app/Http/Controllers/Portal/NewsletterController.php:78
* @route '/buletin/berhenti/{token}'
*/
unsubscriptionForm.head = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: unsubscription.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

unsubscription.form = unsubscriptionForm

/**
* @see \App\Http\Controllers\Portal\NewsletterController::unsubscribe
* @see app/Http/Controllers/Portal/NewsletterController.php:83
* @route '/buletin/berhenti/{token}'
*/
export const unsubscribe = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: unsubscribe.url(args, options),
    method: 'post',
})

unsubscribe.definition = {
    methods: ["post"],
    url: '/buletin/berhenti/{token}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Portal\NewsletterController::unsubscribe
* @see app/Http/Controllers/Portal/NewsletterController.php:83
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
* @see app/Http/Controllers/Portal/NewsletterController.php:83
* @route '/buletin/berhenti/{token}'
*/
unsubscribe.post = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: unsubscribe.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Portal\NewsletterController::unsubscribe
* @see app/Http/Controllers/Portal/NewsletterController.php:83
* @route '/buletin/berhenti/{token}'
*/
const unsubscribeForm = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: unsubscribe.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Portal\NewsletterController::unsubscribe
* @see app/Http/Controllers/Portal/NewsletterController.php:83
* @route '/buletin/berhenti/{token}'
*/
unsubscribeForm.post = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: unsubscribe.url(args, options),
    method: 'post',
})

unsubscribe.form = unsubscribeForm

const NewsletterController = { store, confirmation, confirm, unsubscription, unsubscribe }

export default NewsletterController