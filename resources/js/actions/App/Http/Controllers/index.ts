import Portal from './Portal'
import Admin from './Admin'
import Settings from './Settings'

const Controllers = {
    Portal: Object.assign(Portal, Portal),
    Admin: Object.assign(Admin, Admin),
    Settings: Object.assign(Settings, Settings),
}

export default Controllers