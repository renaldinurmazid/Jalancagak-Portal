import DashboardController from './DashboardController'
import MediaController from './MediaController'
import InteractionController from './InteractionController'
import SiteSettingController from './SiteSettingController'
import ResourceController from './ResourceController'

const Admin = {
    DashboardController: Object.assign(DashboardController, DashboardController),
    MediaController: Object.assign(MediaController, MediaController),
    InteractionController: Object.assign(InteractionController, InteractionController),
    SiteSettingController: Object.assign(SiteSettingController, SiteSettingController),
    ResourceController: Object.assign(ResourceController, ResourceController),
}

export default Admin