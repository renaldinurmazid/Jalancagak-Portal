import HomeController from './HomeController'
import NewsController from './NewsController'
import GalleryController from './GalleryController'
import PageController from './PageController'
import CommentController from './CommentController'
import ContactController from './ContactController'
import NewsletterController from './NewsletterController'
import AdController from './AdController'

const Portal = {
    HomeController: Object.assign(HomeController, HomeController),
    NewsController: Object.assign(NewsController, NewsController),
    GalleryController: Object.assign(GalleryController, GalleryController),
    PageController: Object.assign(PageController, PageController),
    CommentController: Object.assign(CommentController, CommentController),
    ContactController: Object.assign(ContactController, ContactController),
    NewsletterController: Object.assign(NewsletterController, NewsletterController),
    AdController: Object.assign(AdController, AdController),
}

export default Portal