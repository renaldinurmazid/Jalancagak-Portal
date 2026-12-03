import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\InteractionController::resetLink
* @see app/Http/Controllers/Admin/InteractionController.php:83
* @route '/admin/pengguna/{user}/atur-ulang'
*/
export const resetLink = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: resetLink.url(args, options),
    method: 'post',
})

resetLink.definition = {
    methods: ["post"],
    url: '/admin/pengguna/{user}/atur-ulang',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\InteractionController::resetLink
* @see app/Http/Controllers/Admin/InteractionController.php:83
* @route '/admin/pengguna/{user}/atur-ulang'
*/
resetLink.url = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { user: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { user: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            user: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        user: typeof args.user === 'object'
        ? args.user.id
        : args.user,
    }

    return resetLink.definition.url
            .replace('{user}', parsedArgs.user.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\InteractionController::resetLink
* @see app/Http/Controllers/Admin/InteractionController.php:83
* @route '/admin/pengguna/{user}/atur-ulang'
*/
resetLink.post = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: resetLink.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\InteractionController::resetLink
* @see app/Http/Controllers/Admin/InteractionController.php:83
* @route '/admin/pengguna/{user}/atur-ulang'
*/
const resetLinkForm = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: resetLink.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\InteractionController::resetLink
* @see app/Http/Controllers/Admin/InteractionController.php:83
* @route '/admin/pengguna/{user}/atur-ulang'
*/
resetLinkForm.post = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: resetLink.url(args, options),
    method: 'post',
})

resetLink.form = resetLinkForm

const users = {
    resetLink: Object.assign(resetLink, resetLink),
}

export default users