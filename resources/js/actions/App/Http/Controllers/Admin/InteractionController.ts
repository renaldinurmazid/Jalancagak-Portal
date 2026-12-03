import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\InteractionController::search
* @see app/Http/Controllers/Admin/InteractionController.php:141
* @route '/admin/cari'
*/
export const search = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: search.url(options),
    method: 'get',
})

search.definition = {
    methods: ["get","head"],
    url: '/admin/cari',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\InteractionController::search
* @see app/Http/Controllers/Admin/InteractionController.php:141
* @route '/admin/cari'
*/
search.url = (options?: RouteQueryOptions) => {
    return search.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\InteractionController::search
* @see app/Http/Controllers/Admin/InteractionController.php:141
* @route '/admin/cari'
*/
search.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: search.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\InteractionController::search
* @see app/Http/Controllers/Admin/InteractionController.php:141
* @route '/admin/cari'
*/
search.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: search.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\InteractionController::search
* @see app/Http/Controllers/Admin/InteractionController.php:141
* @route '/admin/cari'
*/
const searchForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: search.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\InteractionController::search
* @see app/Http/Controllers/Admin/InteractionController.php:141
* @route '/admin/cari'
*/
searchForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: search.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\InteractionController::search
* @see app/Http/Controllers/Admin/InteractionController.php:141
* @route '/admin/cari'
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

/**
* @see \App\Http\Controllers\Admin\InteractionController::previewArticle
* @see app/Http/Controllers/Admin/InteractionController.php:116
* @route '/admin/berita/{article}/pratinjau'
*/
export const previewArticle = (args: { article: string | number } | [article: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: previewArticle.url(args, options),
    method: 'get',
})

previewArticle.definition = {
    methods: ["get","head"],
    url: '/admin/berita/{article}/pratinjau',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\InteractionController::previewArticle
* @see app/Http/Controllers/Admin/InteractionController.php:116
* @route '/admin/berita/{article}/pratinjau'
*/
previewArticle.url = (args: { article: string | number } | [article: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return previewArticle.definition.url
            .replace('{article}', parsedArgs.article.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\InteractionController::previewArticle
* @see app/Http/Controllers/Admin/InteractionController.php:116
* @route '/admin/berita/{article}/pratinjau'
*/
previewArticle.get = (args: { article: string | number } | [article: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: previewArticle.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\InteractionController::previewArticle
* @see app/Http/Controllers/Admin/InteractionController.php:116
* @route '/admin/berita/{article}/pratinjau'
*/
previewArticle.head = (args: { article: string | number } | [article: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: previewArticle.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\InteractionController::previewArticle
* @see app/Http/Controllers/Admin/InteractionController.php:116
* @route '/admin/berita/{article}/pratinjau'
*/
const previewArticleForm = (args: { article: string | number } | [article: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: previewArticle.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\InteractionController::previewArticle
* @see app/Http/Controllers/Admin/InteractionController.php:116
* @route '/admin/berita/{article}/pratinjau'
*/
previewArticleForm.get = (args: { article: string | number } | [article: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: previewArticle.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\InteractionController::previewArticle
* @see app/Http/Controllers/Admin/InteractionController.php:116
* @route '/admin/berita/{article}/pratinjau'
*/
previewArticleForm.head = (args: { article: string | number } | [article: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: previewArticle.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

previewArticle.form = previewArticleForm

/**
* @see \App\Http\Controllers\Admin\InteractionController::replyComment
* @see app/Http/Controllers/Admin/InteractionController.php:34
* @route '/admin/komentar/{comment}/balas'
*/
export const replyComment = (args: { comment: number | { id: number } } | [comment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: replyComment.url(args, options),
    method: 'post',
})

replyComment.definition = {
    methods: ["post"],
    url: '/admin/komentar/{comment}/balas',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\InteractionController::replyComment
* @see app/Http/Controllers/Admin/InteractionController.php:34
* @route '/admin/komentar/{comment}/balas'
*/
replyComment.url = (args: { comment: number | { id: number } } | [comment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return replyComment.definition.url
            .replace('{comment}', parsedArgs.comment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\InteractionController::replyComment
* @see app/Http/Controllers/Admin/InteractionController.php:34
* @route '/admin/komentar/{comment}/balas'
*/
replyComment.post = (args: { comment: number | { id: number } } | [comment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: replyComment.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\InteractionController::replyComment
* @see app/Http/Controllers/Admin/InteractionController.php:34
* @route '/admin/komentar/{comment}/balas'
*/
const replyCommentForm = (args: { comment: number | { id: number } } | [comment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: replyComment.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\InteractionController::replyComment
* @see app/Http/Controllers/Admin/InteractionController.php:34
* @route '/admin/komentar/{comment}/balas'
*/
replyCommentForm.post = (args: { comment: number | { id: number } } | [comment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: replyComment.url(args, options),
    method: 'post',
})

replyComment.form = replyCommentForm

/**
* @see \App\Http\Controllers\Admin\InteractionController::replyMessage
* @see app/Http/Controllers/Admin/InteractionController.php:55
* @route '/admin/pesan/{message}/balas'
*/
export const replyMessage = (args: { message: number | { id: number } } | [message: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: replyMessage.url(args, options),
    method: 'post',
})

replyMessage.definition = {
    methods: ["post"],
    url: '/admin/pesan/{message}/balas',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\InteractionController::replyMessage
* @see app/Http/Controllers/Admin/InteractionController.php:55
* @route '/admin/pesan/{message}/balas'
*/
replyMessage.url = (args: { message: number | { id: number } } | [message: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { message: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { message: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            message: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        message: typeof args.message === 'object'
        ? args.message.id
        : args.message,
    }

    return replyMessage.definition.url
            .replace('{message}', parsedArgs.message.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\InteractionController::replyMessage
* @see app/Http/Controllers/Admin/InteractionController.php:55
* @route '/admin/pesan/{message}/balas'
*/
replyMessage.post = (args: { message: number | { id: number } } | [message: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: replyMessage.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\InteractionController::replyMessage
* @see app/Http/Controllers/Admin/InteractionController.php:55
* @route '/admin/pesan/{message}/balas'
*/
const replyMessageForm = (args: { message: number | { id: number } } | [message: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: replyMessage.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\InteractionController::replyMessage
* @see app/Http/Controllers/Admin/InteractionController.php:55
* @route '/admin/pesan/{message}/balas'
*/
replyMessageForm.post = (args: { message: number | { id: number } } | [message: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: replyMessage.url(args, options),
    method: 'post',
})

replyMessage.form = replyMessageForm

/**
* @see \App\Http\Controllers\Admin\InteractionController::exportSubscribers
* @see app/Http/Controllers/Admin/InteractionController.php:96
* @route '/admin/pelanggan/ekspor'
*/
export const exportSubscribers = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: exportSubscribers.url(options),
    method: 'get',
})

exportSubscribers.definition = {
    methods: ["get","head"],
    url: '/admin/pelanggan/ekspor',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\InteractionController::exportSubscribers
* @see app/Http/Controllers/Admin/InteractionController.php:96
* @route '/admin/pelanggan/ekspor'
*/
exportSubscribers.url = (options?: RouteQueryOptions) => {
    return exportSubscribers.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\InteractionController::exportSubscribers
* @see app/Http/Controllers/Admin/InteractionController.php:96
* @route '/admin/pelanggan/ekspor'
*/
exportSubscribers.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: exportSubscribers.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\InteractionController::exportSubscribers
* @see app/Http/Controllers/Admin/InteractionController.php:96
* @route '/admin/pelanggan/ekspor'
*/
exportSubscribers.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: exportSubscribers.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\InteractionController::exportSubscribers
* @see app/Http/Controllers/Admin/InteractionController.php:96
* @route '/admin/pelanggan/ekspor'
*/
const exportSubscribersForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: exportSubscribers.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\InteractionController::exportSubscribers
* @see app/Http/Controllers/Admin/InteractionController.php:96
* @route '/admin/pelanggan/ekspor'
*/
exportSubscribersForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: exportSubscribers.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\InteractionController::exportSubscribers
* @see app/Http/Controllers/Admin/InteractionController.php:96
* @route '/admin/pelanggan/ekspor'
*/
exportSubscribersForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: exportSubscribers.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

exportSubscribers.form = exportSubscribersForm

/**
* @see \App\Http\Controllers\Admin\InteractionController::sendResetLink
* @see app/Http/Controllers/Admin/InteractionController.php:83
* @route '/admin/pengguna/{user}/atur-ulang'
*/
export const sendResetLink = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: sendResetLink.url(args, options),
    method: 'post',
})

sendResetLink.definition = {
    methods: ["post"],
    url: '/admin/pengguna/{user}/atur-ulang',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\InteractionController::sendResetLink
* @see app/Http/Controllers/Admin/InteractionController.php:83
* @route '/admin/pengguna/{user}/atur-ulang'
*/
sendResetLink.url = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return sendResetLink.definition.url
            .replace('{user}', parsedArgs.user.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\InteractionController::sendResetLink
* @see app/Http/Controllers/Admin/InteractionController.php:83
* @route '/admin/pengguna/{user}/atur-ulang'
*/
sendResetLink.post = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: sendResetLink.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\InteractionController::sendResetLink
* @see app/Http/Controllers/Admin/InteractionController.php:83
* @route '/admin/pengguna/{user}/atur-ulang'
*/
const sendResetLinkForm = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: sendResetLink.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\InteractionController::sendResetLink
* @see app/Http/Controllers/Admin/InteractionController.php:83
* @route '/admin/pengguna/{user}/atur-ulang'
*/
sendResetLinkForm.post = (args: { user: number | { id: number } } | [user: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: sendResetLink.url(args, options),
    method: 'post',
})

sendResetLink.form = sendResetLinkForm

const InteractionController = { search, previewArticle, replyComment, replyMessage, exportSubscribers, sendResetLink }

export default InteractionController