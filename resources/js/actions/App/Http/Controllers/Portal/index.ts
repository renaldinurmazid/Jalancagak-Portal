import HomeController from './HomeController'
import NewsController from './NewsController'
import GalleryController from './GalleryController'
import PageController from './PageController'

const Portal = {
    HomeController: Object.assign(HomeController, HomeController),
    NewsController: Object.assign(NewsController, NewsController),
    GalleryController: Object.assign(GalleryController, GalleryController),
    PageController: Object.assign(PageController, PageController),
}

export default Portal