import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\InteractionController::reply
* @see app/Http/Controllers/Admin/InteractionController.php:34
* @route '/admin/komentar/{comment}/balas'
*/
export const reply = (args: { comment: number | { id: number } } | [comment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: reply.url(args, options),
    method: 'post',
})

reply.definition = {
    methods: ["post"],
    url: '/admin/komentar/{comment}/balas',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\InteractionController::reply
* @see app/Http/Controllers/Admin/InteractionController.php:34
* @route '/admin/komentar/{comment}/balas'
*/
reply.url = (args: { comment: number | { id: number } } | [comment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { comment: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { comment: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            comment: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        comment: typeof args.comment === 'object'
        ? args.comment.id
        : args.comment,
    }

    return reply.definition.url
            .replace('{comment}', parsedArgs.comment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\InteractionController::reply
* @see app/Http/Controllers/Admin/InteractionController.php:34
* @route '/admin/komentar/{comment}/balas'
*/
reply.post = (args: { comment: number | { id: number } } | [comment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: reply.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\InteractionController::reply
* @see app/Http/Controllers/Admin/InteractionController.php:34
* @route '/admin/komentar/{comment}/balas'
*/
const replyForm = (args: { comment: number | { id: number } } | [comment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: reply.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\InteractionController::reply
* @see app/Http/Controllers/Admin/InteractionController.php:34
* @route '/admin/komentar/{comment}/balas'
*/
replyForm.post = (args: { comment: number | { id: number } } | [comment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: reply.url(args, options),
    method: 'post',
})

reply.form = replyForm

const comments = {
    reply: Object.assign(reply, reply),
}

export default comments