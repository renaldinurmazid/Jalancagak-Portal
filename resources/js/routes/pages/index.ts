import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Portal\PageController::about
* @see app/Http/Controllers/Portal/PageController.php:18
* @route '/tentang-kami'
*/
export const about = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: about.url(options),
    method: 'get',
})

about.definition = {
    methods: ["get","head"],
    url: '/tentang-kami',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Portal\PageController::about
* @see app/Http/Controllers/Portal/PageController.php:18
* @route '/tentang-kami'
*/
about.url = (options?: RouteQueryOptions) => {
    return about.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Portal\PageController::about
* @see app/Http/Controllers/Portal/PageController.php:18
* @route '/tentang-kami'
*/
about.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: about.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\PageController::about
* @see app/Http/Controllers/Portal/PageController.php:18
* @route '/tentang-kami'
*/
about.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: about.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Portal\PageController::about
* @see app/Http/Controllers/Portal/PageController.php:18
* @route '/tentang-kami'
*/
const aboutForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: about.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\PageController::about
* @see app/Http/Controllers/Portal/PageController.php:18
* @route '/tentang-kami'
*/
aboutForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: about.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\PageController::about
* @see app/Http/Controllers/Portal/PageController.php:18
* @route '/tentang-kami'
*/
aboutForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: about.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

about.form = aboutForm

/**
* @see \App\Http\Controllers\Portal\PageController::contact
* @see app/Http/Controllers/Portal/PageController.php:30
* @route '/kontak-kami'
*/
export const contact = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: contact.url(options),
    method: 'get',
})

contact.definition = {
    methods: ["get","head"],
    url: '/kontak-kami',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Portal\PageController::contact
* @see app/Http/Controllers/Portal/PageController.php:30
* @route '/kontak-kami'
*/
contact.url = (options?: RouteQueryOptions) => {
    return contact.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Portal\PageController::contact
* @see app/Http/Controllers/Portal/PageController.php:30
* @route '/kontak-kami'
*/
contact.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: contact.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\PageController::contact
* @see app/Http/Controllers/Portal/PageController.php:30
* @route '/kontak-kami'
*/
contact.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: contact.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Portal\PageController::contact
* @see app/Http/Controllers/Portal/PageController.php:30
* @route '/kontak-kami'
*/
const contactForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: contact.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\PageController::contact
* @see app/Http/Controllers/Portal/PageController.php:30
* @route '/kontak-kami'
*/
contactForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: contact.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\PageController::contact
* @see app/Http/Controllers/Portal/PageController.php:30
* @route '/kontak-kami'
*/
contactForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: contact.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

contact.form = contactForm

/**
* @see \App\Http\Controllers\Portal\PageController::editorial
* @see app/Http/Controllers/Portal/PageController.php:39
* @route '/redaksi'
*/
export const editorial = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: editorial.url(options),
    method: 'get',
})

editorial.definition = {
    methods: ["get","head"],
    url: '/redaksi',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Portal\PageController::editorial
* @see app/Http/Controllers/Portal/PageController.php:39
* @route '/redaksi'
*/
editorial.url = (options?: RouteQueryOptions) => {
    return editorial.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Portal\PageController::editorial
* @see app/Http/Controllers/Portal/PageController.php:39
* @route '/redaksi'
*/
editorial.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: editorial.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\PageController::editorial
* @see app/Http/Controllers/Portal/PageController.php:39
* @route '/redaksi'
*/
editorial.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: editorial.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Portal\PageController::editorial
* @see app/Http/Controllers/Portal/PageController.php:39
* @route '/redaksi'
*/
const editorialForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: editorial.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\PageController::editorial
* @see app/Http/Controllers/Portal/PageController.php:39
* @route '/redaksi'
*/
editorialForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: editorial.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\PageController::editorial
* @see app/Http/Controllers/Portal/PageController.php:39
* @route '/redaksi'
*/
editorialForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: editorial.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

editorial.form = editorialForm

/**
* @see \App\Http\Controllers\Portal\PageController::guidelines
* @see app/Http/Controllers/Portal/PageController.php:62
* @route '/pedoman-media-siber'
*/
export const guidelines = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: guidelines.url(options),
    method: 'get',
})

guidelines.definition = {
    methods: ["get","head"],
    url: '/pedoman-media-siber',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Portal\PageController::guidelines
* @see app/Http/Controllers/Portal/PageController.php:62
* @route '/pedoman-media-siber'
*/
guidelines.url = (options?: RouteQueryOptions) => {
    return guidelines.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Portal\PageController::guidelines
* @see app/Http/Controllers/Portal/PageController.php:62
* @route '/pedoman-media-siber'
*/
guidelines.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: guidelines.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\PageController::guidelines
* @see app/Http/Controllers/Portal/PageController.php:62
* @route '/pedoman-media-siber'
*/
guidelines.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: guidelines.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Portal\PageController::guidelines
* @see app/Http/Controllers/Portal/PageController.php:62
* @route '/pedoman-media-siber'
*/
const guidelinesForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: guidelines.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\PageController::guidelines
* @see app/Http/Controllers/Portal/PageController.php:62
* @route '/pedoman-media-siber'
*/
guidelinesForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: guidelines.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\PageController::guidelines
* @see app/Http/Controllers/Portal/PageController.php:62
* @route '/pedoman-media-siber'
*/
guidelinesForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: guidelines.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

guidelines.form = guidelinesForm

/**
* @see \App\Http\Controllers\Portal\PageController::disclaimer
* @see app/Http/Controllers/Portal/PageController.php:67
* @route '/disclaimer'
*/
export const disclaimer = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: disclaimer.url(options),
    method: 'get',
})

disclaimer.definition = {
    methods: ["get","head"],
    url: '/disclaimer',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Portal\PageController::disclaimer
* @see app/Http/Controllers/Portal/PageController.php:67
* @route '/disclaimer'
*/
disclaimer.url = (options?: RouteQueryOptions) => {
    return disclaimer.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Portal\PageController::disclaimer
* @see app/Http/Controllers/Portal/PageController.php:67
* @route '/disclaimer'
*/
disclaimer.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: disclaimer.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\PageController::disclaimer
* @see app/Http/Controllers/Portal/PageController.php:67
* @route '/disclaimer'
*/
disclaimer.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: disclaimer.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Portal\PageController::disclaimer
* @see app/Http/Controllers/Portal/PageController.php:67
* @route '/disclaimer'
*/
const disclaimerForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: disclaimer.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\PageController::disclaimer
* @see app/Http/Controllers/Portal/PageController.php:67
* @route '/disclaimer'
*/
disclaimerForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: disclaimer.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\PageController::disclaimer
* @see app/Http/Controllers/Portal/PageController.php:67
* @route '/disclaimer'
*/
disclaimerForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: disclaimer.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

disclaimer.form = disclaimerForm

/**
* @see \App\Http\Controllers\Portal\PageController::privacy
* @see app/Http/Controllers/Portal/PageController.php:72
* @route '/kebijakan-privasi'
*/
export const privacy = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: privacy.url(options),
    method: 'get',
})

privacy.definition = {
    methods: ["get","head"],
    url: '/kebijakan-privasi',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Portal\PageController::privacy
* @see app/Http/Controllers/Portal/PageController.php:72
* @route '/kebijakan-privasi'
*/
privacy.url = (options?: RouteQueryOptions) => {
    return privacy.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Portal\PageController::privacy
* @see app/Http/Controllers/Portal/PageController.php:72
* @route '/kebijakan-privasi'
*/
privacy.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: privacy.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\PageController::privacy
* @see app/Http/Controllers/Portal/PageController.php:72
* @route '/kebijakan-privasi'
*/
privacy.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: privacy.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Portal\PageController::privacy
* @see app/Http/Controllers/Portal/PageController.php:72
* @route '/kebijakan-privasi'
*/
const privacyForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: privacy.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\PageController::privacy
* @see app/Http/Controllers/Portal/PageController.php:72
* @route '/kebijakan-privasi'
*/
privacyForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: privacy.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\PageController::privacy
* @see app/Http/Controllers/Portal/PageController.php:72
* @route '/kebijakan-privasi'
*/
privacyForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: privacy.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

privacy.form = privacyForm

/**
* @see \App\Http\Controllers\Portal\PageController::show
* @see app/Http/Controllers/Portal/PageController.php:78
* @route '/{slug}'
*/
export const show = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/{slug}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Portal\PageController::show
* @see app/Http/Controllers/Portal/PageController.php:78
* @route '/{slug}'
*/
show.url = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { slug: args }
    }

    if (Array.isArray(args)) {
        args = {
            slug: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        slug: args.slug,
    }

    return show.definition.url
            .replace('{slug}', parsedArgs.slug.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Portal\PageController::show
* @see app/Http/Controllers/Portal/PageController.php:78
* @route '/{slug}'
*/
show.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\PageController::show
* @see app/Http/Controllers/Portal/PageController.php:78
* @route '/{slug}'
*/
show.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Portal\PageController::show
* @see app/Http/Controllers/Portal/PageController.php:78
* @route '/{slug}'
*/
const showForm = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\PageController::show
* @see app/Http/Controllers/Portal/PageController.php:78
* @route '/{slug}'
*/
showForm.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Portal\PageController::show
* @see app/Http/Controllers/Portal/PageController.php:78
* @route '/{slug}'
*/
showForm.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

show.form = showForm

const pages = {
    about: Object.assign(about, about),
    contact: Object.assign(contact, contact),
    editorial: Object.assign(editorial, editorial),
    guidelines: Object.assign(guidelines, guidelines),
    disclaimer: Object.assign(disclaimer, disclaimer),
    privacy: Object.assign(privacy, privacy),
    show: Object.assign(show, show),
}

export default pages