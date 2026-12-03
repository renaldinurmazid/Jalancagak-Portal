import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\InteractionController::exportMethod
* @see app/Http/Controllers/Admin/InteractionController.php:96
* @route '/admin/pelanggan/ekspor'
*/
export const exportMethod = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: exportMethod.url(options),
    method: 'get',
})

exportMethod.definition = {
    methods: ["get","head"],
    url: '/admin/pelanggan/ekspor',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\InteractionController::exportMethod
* @see app/Http/Controllers/Admin/InteractionController.php:96
* @route '/admin/pelanggan/ekspor'
*/
exportMethod.url = (options?: RouteQueryOptions) => {
    return exportMethod.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\InteractionController::exportMethod
* @see app/Http/Controllers/Admin/InteractionController.php:96
* @route '/admin/pelanggan/ekspor'
*/
exportMethod.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: exportMethod.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\InteractionController::exportMethod
* @see app/Http/Controllers/Admin/InteractionController.php:96
* @route '/admin/pelanggan/ekspor'
*/
exportMethod.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: exportMethod.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\InteractionController::exportMethod
* @see app/Http/Controllers/Admin/InteractionController.php:96
* @route '/admin/pelanggan/ekspor'
*/
const exportMethodForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: exportMethod.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\InteractionController::exportMethod
* @see app/Http/Controllers/Admin/InteractionController.php:96
* @route '/admin/pelanggan/ekspor'
*/
exportMethodForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: exportMethod.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\InteractionController::exportMethod
* @see app/Http/Controllers/Admin/InteractionController.php:96
* @route '/admin/pelanggan/ekspor'
*/
exportMethodForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: exportMethod.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

exportMethod.form = exportMethodForm

const subscribers = {
    export: Object.assign(exportMethod, exportMethod),
}

export default subscribers