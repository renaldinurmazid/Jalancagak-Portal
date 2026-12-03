import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\ResourceController::index
* @see app/Http/Controllers/Admin/ResourceController.php:30
* @route '/admin/{resource}'
*/
export const index = (args: { resource: string | number } | [resource: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/{resource}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\ResourceController::index
* @see app/Http/Controllers/Admin/ResourceController.php:30
* @route '/admin/{resource}'
*/
index.url = (args: { resource: string | number } | [resource: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { resource: args }
    }

    if (Array.isArray(args)) {
        args = {
            resource: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        resource: args.resource,
    }

    return index.definition.url
            .replace('{resource}', parsedArgs.resource.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\ResourceController::index
* @see app/Http/Controllers/Admin/ResourceController.php:30
* @route '/admin/{resource}'
*/
index.get = (args: { resource: string | number } | [resource: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\ResourceController::index
* @see app/Http/Controllers/Admin/ResourceController.php:30
* @route '/admin/{resource}'
*/
index.head = (args: { resource: string | number } | [resource: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\ResourceController::index
* @see app/Http/Controllers/Admin/ResourceController.php:30
* @route '/admin/{resource}'
*/
const indexForm = (args: { resource: string | number } | [resource: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\ResourceController::index
* @see app/Http/Controllers/Admin/ResourceController.php:30
* @route '/admin/{resource}'
*/
indexForm.get = (args: { resource: string | number } | [resource: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\ResourceController::index
* @see app/Http/Controllers/Admin/ResourceController.php:30
* @route '/admin/{resource}'
*/
indexForm.head = (args: { resource: string | number } | [resource: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

index.form = indexForm

/**
* @see \App\Http\Controllers\Admin\ResourceController::create
* @see app/Http/Controllers/Admin/ResourceController.php:125
* @route '/admin/{resource}/tambah'
*/
export const create = (args: { resource: string | number } | [resource: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(args, options),
    method: 'get',
})

create.definition = {
    methods: ["get","head"],
    url: '/admin/{resource}/tambah',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\ResourceController::create
* @see app/Http/Controllers/Admin/ResourceController.php:125
* @route '/admin/{resource}/tambah'
*/
create.url = (args: { resource: string | number } | [resource: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { resource: args }
    }

    if (Array.isArray(args)) {
        args = {
            resource: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        resource: args.resource,
    }

    return create.definition.url
            .replace('{resource}', parsedArgs.resource.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\ResourceController::create
* @see app/Http/Controllers/Admin/ResourceController.php:125
* @route '/admin/{resource}/tambah'
*/
create.get = (args: { resource: string | number } | [resource: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\ResourceController::create
* @see app/Http/Controllers/Admin/ResourceController.php:125
* @route '/admin/{resource}/tambah'
*/
create.head = (args: { resource: string | number } | [resource: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\ResourceController::create
* @see app/Http/Controllers/Admin/ResourceController.php:125
* @route '/admin/{resource}/tambah'
*/
const createForm = (args: { resource: string | number } | [resource: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: create.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\ResourceController::create
* @see app/Http/Controllers/Admin/ResourceController.php:125
* @route '/admin/{resource}/tambah'
*/
createForm.get = (args: { resource: string | number } | [resource: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: create.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\ResourceController::create
* @see app/Http/Controllers/Admin/ResourceController.php:125
* @route '/admin/{resource}/tambah'
*/
createForm.head = (args: { resource: string | number } | [resource: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: create.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

create.form = createForm

/**
* @see \App\Http\Controllers\Admin\ResourceController::store
* @see app/Http/Controllers/Admin/ResourceController.php:135
* @route '/admin/{resource}'
*/
export const store = (args: { resource: string | number } | [resource: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/admin/{resource}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\ResourceController::store
* @see app/Http/Controllers/Admin/ResourceController.php:135
* @route '/admin/{resource}'
*/
store.url = (args: { resource: string | number } | [resource: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { resource: args }
    }

    if (Array.isArray(args)) {
        args = {
            resource: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        resource: args.resource,
    }

    return store.definition.url
            .replace('{resource}', parsedArgs.resource.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\ResourceController::store
* @see app/Http/Controllers/Admin/ResourceController.php:135
* @route '/admin/{resource}'
*/
store.post = (args: { resource: string | number } | [resource: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\ResourceController::store
* @see app/Http/Controllers/Admin/ResourceController.php:135
* @route '/admin/{resource}'
*/
const storeForm = (args: { resource: string | number } | [resource: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\ResourceController::store
* @see app/Http/Controllers/Admin/ResourceController.php:135
* @route '/admin/{resource}'
*/
storeForm.post = (args: { resource: string | number } | [resource: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Admin\ResourceController::bulk
* @see app/Http/Controllers/Admin/ResourceController.php:256
* @route '/admin/{resource}/massal'
*/
export const bulk = (args: { resource: string | number } | [resource: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: bulk.url(args, options),
    method: 'post',
})

bulk.definition = {
    methods: ["post"],
    url: '/admin/{resource}/massal',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\ResourceController::bulk
* @see app/Http/Controllers/Admin/ResourceController.php:256
* @route '/admin/{resource}/massal'
*/
bulk.url = (args: { resource: string | number } | [resource: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { resource: args }
    }

    if (Array.isArray(args)) {
        args = {
            resource: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        resource: args.resource,
    }

    return bulk.definition.url
            .replace('{resource}', parsedArgs.resource.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\ResourceController::bulk
* @see app/Http/Controllers/Admin/ResourceController.php:256
* @route '/admin/{resource}/massal'
*/
bulk.post = (args: { resource: string | number } | [resource: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: bulk.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\ResourceController::bulk
* @see app/Http/Controllers/Admin/ResourceController.php:256
* @route '/admin/{resource}/massal'
*/
const bulkForm = (args: { resource: string | number } | [resource: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: bulk.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\ResourceController::bulk
* @see app/Http/Controllers/Admin/ResourceController.php:256
* @route '/admin/{resource}/massal'
*/
bulkForm.post = (args: { resource: string | number } | [resource: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: bulk.url(args, options),
    method: 'post',
})

bulk.form = bulkForm

/**
* @see \App\Http\Controllers\Admin\ResourceController::reorder
* @see app/Http/Controllers/Admin/ResourceController.php:292
* @route '/admin/{resource}/urutkan'
*/
export const reorder = (args: { resource: string | number } | [resource: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: reorder.url(args, options),
    method: 'post',
})

reorder.definition = {
    methods: ["post"],
    url: '/admin/{resource}/urutkan',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\ResourceController::reorder
* @see app/Http/Controllers/Admin/ResourceController.php:292
* @route '/admin/{resource}/urutkan'
*/
reorder.url = (args: { resource: string | number } | [resource: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { resource: args }
    }

    if (Array.isArray(args)) {
        args = {
            resource: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        resource: args.resource,
    }

    return reorder.definition.url
            .replace('{resource}', parsedArgs.resource.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\ResourceController::reorder
* @see app/Http/Controllers/Admin/ResourceController.php:292
* @route '/admin/{resource}/urutkan'
*/
reorder.post = (args: { resource: string | number } | [resource: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: reorder.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\ResourceController::reorder
* @see app/Http/Controllers/Admin/ResourceController.php:292
* @route '/admin/{resource}/urutkan'
*/
const reorderForm = (args: { resource: string | number } | [resource: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: reorder.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\ResourceController::reorder
* @see app/Http/Controllers/Admin/ResourceController.php:292
* @route '/admin/{resource}/urutkan'
*/
reorderForm.post = (args: { resource: string | number } | [resource: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: reorder.url(args, options),
    method: 'post',
})

reorder.form = reorderForm

/**
* @see \App\Http\Controllers\Admin\ResourceController::toggle
* @see app/Http/Controllers/Admin/ResourceController.php:279
* @route '/admin/{resource}/{id}/saklar/{field}'
*/
export const toggle = (args: { resource: string | number, id: string | number, field: string | number } | [resource: string | number, id: string | number, field: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: toggle.url(args, options),
    method: 'post',
})

toggle.definition = {
    methods: ["post"],
    url: '/admin/{resource}/{id}/saklar/{field}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\ResourceController::toggle
* @see app/Http/Controllers/Admin/ResourceController.php:279
* @route '/admin/{resource}/{id}/saklar/{field}'
*/
toggle.url = (args: { resource: string | number, id: string | number, field: string | number } | [resource: string | number, id: string | number, field: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            resource: args[0],
            id: args[1],
            field: args[2],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        resource: args.resource,
        id: args.id,
        field: args.field,
    }

    return toggle.definition.url
            .replace('{resource}', parsedArgs.resource.toString())
            .replace('{id}', parsedArgs.id.toString())
            .replace('{field}', parsedArgs.field.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\ResourceController::toggle
* @see app/Http/Controllers/Admin/ResourceController.php:279
* @route '/admin/{resource}/{id}/saklar/{field}'
*/
toggle.post = (args: { resource: string | number, id: string | number, field: string | number } | [resource: string | number, id: string | number, field: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: toggle.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\ResourceController::toggle
* @see app/Http/Controllers/Admin/ResourceController.php:279
* @route '/admin/{resource}/{id}/saklar/{field}'
*/
const toggleForm = (args: { resource: string | number, id: string | number, field: string | number } | [resource: string | number, id: string | number, field: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: toggle.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\ResourceController::toggle
* @see app/Http/Controllers/Admin/ResourceController.php:279
* @route '/admin/{resource}/{id}/saklar/{field}'
*/
toggleForm.post = (args: { resource: string | number, id: string | number, field: string | number } | [resource: string | number, id: string | number, field: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: toggle.url(args, options),
    method: 'post',
})

toggle.form = toggleForm

/**
* @see \App\Http\Controllers\Admin\ResourceController::edit
* @see app/Http/Controllers/Admin/ResourceController.php:157
* @route '/admin/{resource}/{id}/ubah'
*/
export const edit = (args: { resource: string | number, id: string | number } | [resource: string | number, id: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})

edit.definition = {
    methods: ["get","head"],
    url: '/admin/{resource}/{id}/ubah',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\ResourceController::edit
* @see app/Http/Controllers/Admin/ResourceController.php:157
* @route '/admin/{resource}/{id}/ubah'
*/
edit.url = (args: { resource: string | number, id: string | number } | [resource: string | number, id: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            resource: args[0],
            id: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        resource: args.resource,
        id: args.id,
    }

    return edit.definition.url
            .replace('{resource}', parsedArgs.resource.toString())
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\ResourceController::edit
* @see app/Http/Controllers/Admin/ResourceController.php:157
* @route '/admin/{resource}/{id}/ubah'
*/
edit.get = (args: { resource: string | number, id: string | number } | [resource: string | number, id: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\ResourceController::edit
* @see app/Http/Controllers/Admin/ResourceController.php:157
* @route '/admin/{resource}/{id}/ubah'
*/
edit.head = (args: { resource: string | number, id: string | number } | [resource: string | number, id: string | number ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\ResourceController::edit
* @see app/Http/Controllers/Admin/ResourceController.php:157
* @route '/admin/{resource}/{id}/ubah'
*/
const editForm = (args: { resource: string | number, id: string | number } | [resource: string | number, id: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\ResourceController::edit
* @see app/Http/Controllers/Admin/ResourceController.php:157
* @route '/admin/{resource}/{id}/ubah'
*/
editForm.get = (args: { resource: string | number, id: string | number } | [resource: string | number, id: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\ResourceController::edit
* @see app/Http/Controllers/Admin/ResourceController.php:157
* @route '/admin/{resource}/{id}/ubah'
*/
editForm.head = (args: { resource: string | number, id: string | number } | [resource: string | number, id: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

edit.form = editForm

/**
* @see \App\Http\Controllers\Admin\ResourceController::update
* @see app/Http/Controllers/Admin/ResourceController.php:172
* @route '/admin/{resource}/{id}'
*/
export const update = (args: { resource: string | number, id: string | number } | [resource: string | number, id: string | number ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/admin/{resource}/{id}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Admin\ResourceController::update
* @see app/Http/Controllers/Admin/ResourceController.php:172
* @route '/admin/{resource}/{id}'
*/
update.url = (args: { resource: string | number, id: string | number } | [resource: string | number, id: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            resource: args[0],
            id: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        resource: args.resource,
        id: args.id,
    }

    return update.definition.url
            .replace('{resource}', parsedArgs.resource.toString())
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\ResourceController::update
* @see app/Http/Controllers/Admin/ResourceController.php:172
* @route '/admin/{resource}/{id}'
*/
update.put = (args: { resource: string | number, id: string | number } | [resource: string | number, id: string | number ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\Admin\ResourceController::update
* @see app/Http/Controllers/Admin/ResourceController.php:172
* @route '/admin/{resource}/{id}'
*/
const updateForm = (args: { resource: string | number, id: string | number } | [resource: string | number, id: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\ResourceController::update
* @see app/Http/Controllers/Admin/ResourceController.php:172
* @route '/admin/{resource}/{id}'
*/
updateForm.put = (args: { resource: string | number, id: string | number } | [resource: string | number, id: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

update.form = updateForm

/**
* @see \App\Http\Controllers\Admin\ResourceController::destroy
* @see app/Http/Controllers/Admin/ResourceController.php:194
* @route '/admin/{resource}/{id}'
*/
export const destroy = (args: { resource: string | number, id: string | number } | [resource: string | number, id: string | number ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/admin/{resource}/{id}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Admin\ResourceController::destroy
* @see app/Http/Controllers/Admin/ResourceController.php:194
* @route '/admin/{resource}/{id}'
*/
destroy.url = (args: { resource: string | number, id: string | number } | [resource: string | number, id: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            resource: args[0],
            id: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        resource: args.resource,
        id: args.id,
    }

    return destroy.definition.url
            .replace('{resource}', parsedArgs.resource.toString())
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\ResourceController::destroy
* @see app/Http/Controllers/Admin/ResourceController.php:194
* @route '/admin/{resource}/{id}'
*/
destroy.delete = (args: { resource: string | number, id: string | number } | [resource: string | number, id: string | number ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Admin\ResourceController::destroy
* @see app/Http/Controllers/Admin/ResourceController.php:194
* @route '/admin/{resource}/{id}'
*/
const destroyForm = (args: { resource: string | number, id: string | number } | [resource: string | number, id: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\ResourceController::destroy
* @see app/Http/Controllers/Admin/ResourceController.php:194
* @route '/admin/{resource}/{id}'
*/
destroyForm.delete = (args: { resource: string | number, id: string | number } | [resource: string | number, id: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

/**
* @see \App\Http\Controllers\Admin\ResourceController::restore
* @see app/Http/Controllers/Admin/ResourceController.php:225
* @route '/admin/{resource}/{id}/pulihkan'
*/
export const restore = (args: { resource: string | number, id: string | number } | [resource: string | number, id: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: restore.url(args, options),
    method: 'post',
})

restore.definition = {
    methods: ["post"],
    url: '/admin/{resource}/{id}/pulihkan',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\ResourceController::restore
* @see app/Http/Controllers/Admin/ResourceController.php:225
* @route '/admin/{resource}/{id}/pulihkan'
*/
restore.url = (args: { resource: string | number, id: string | number } | [resource: string | number, id: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            resource: args[0],
            id: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        resource: args.resource,
        id: args.id,
    }

    return restore.definition.url
            .replace('{resource}', parsedArgs.resource.toString())
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\ResourceController::restore
* @see app/Http/Controllers/Admin/ResourceController.php:225
* @route '/admin/{resource}/{id}/pulihkan'
*/
restore.post = (args: { resource: string | number, id: string | number } | [resource: string | number, id: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: restore.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\ResourceController::restore
* @see app/Http/Controllers/Admin/ResourceController.php:225
* @route '/admin/{resource}/{id}/pulihkan'
*/
const restoreForm = (args: { resource: string | number, id: string | number } | [resource: string | number, id: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: restore.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\ResourceController::restore
* @see app/Http/Controllers/Admin/ResourceController.php:225
* @route '/admin/{resource}/{id}/pulihkan'
*/
restoreForm.post = (args: { resource: string | number, id: string | number } | [resource: string | number, id: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: restore.url(args, options),
    method: 'post',
})

restore.form = restoreForm

/**
* @see \App\Http\Controllers\Admin\ResourceController::action
* @see app/Http/Controllers/Admin/ResourceController.php:239
* @route '/admin/{resource}/{id}/aksi/{action}'
*/
export const action = (args: { resource: string | number, id: string | number, action: string | number } | [resource: string | number, id: string | number, action: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: action.url(args, options),
    method: 'post',
})

action.definition = {
    methods: ["post"],
    url: '/admin/{resource}/{id}/aksi/{action}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\ResourceController::action
* @see app/Http/Controllers/Admin/ResourceController.php:239
* @route '/admin/{resource}/{id}/aksi/{action}'
*/
action.url = (args: { resource: string | number, id: string | number, action: string | number } | [resource: string | number, id: string | number, action: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            resource: args[0],
            id: args[1],
            action: args[2],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        resource: args.resource,
        id: args.id,
        action: args.action,
    }

    return action.definition.url
            .replace('{resource}', parsedArgs.resource.toString())
            .replace('{id}', parsedArgs.id.toString())
            .replace('{action}', parsedArgs.action.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\ResourceController::action
* @see app/Http/Controllers/Admin/ResourceController.php:239
* @route '/admin/{resource}/{id}/aksi/{action}'
*/
action.post = (args: { resource: string | number, id: string | number, action: string | number } | [resource: string | number, id: string | number, action: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: action.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\ResourceController::action
* @see app/Http/Controllers/Admin/ResourceController.php:239
* @route '/admin/{resource}/{id}/aksi/{action}'
*/
const actionForm = (args: { resource: string | number, id: string | number, action: string | number } | [resource: string | number, id: string | number, action: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: action.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\ResourceController::action
* @see app/Http/Controllers/Admin/ResourceController.php:239
* @route '/admin/{resource}/{id}/aksi/{action}'
*/
actionForm.post = (args: { resource: string | number, id: string | number, action: string | number } | [resource: string | number, id: string | number, action: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: action.url(args, options),
    method: 'post',
})

action.form = actionForm

const resources = {
    index: Object.assign(index, index),
    create: Object.assign(create, create),
    store: Object.assign(store, store),
    bulk: Object.assign(bulk, bulk),
    reorder: Object.assign(reorder, reorder),
    toggle: Object.assign(toggle, toggle),
    edit: Object.assign(edit, edit),
    update: Object.assign(update, update),
    destroy: Object.assign(destroy, destroy),
    restore: Object.assign(restore, restore),
    action: Object.assign(action, action),
}

export default resources