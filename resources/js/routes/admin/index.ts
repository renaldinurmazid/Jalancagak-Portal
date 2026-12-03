import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
import media from './media'
import articles from './articles'
import comments from './comments'
import messages from './messages'
import subscribers from './subscribers'
import users from './users'
import settings from './settings'
import resources from './resources'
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

const admin = {
    media: Object.assign(media, media),
    search: Object.assign(search, search),
    articles: Object.assign(articles, articles),
    comments: Object.assign(comments, comments),
    messages: Object.assign(messages, messages),
    subscribers: Object.assign(subscribers, subscribers),
    users: Object.assign(users, users),
    settings: Object.assign(settings, settings),
    resources: Object.assign(resources, resources),
}

export default admin