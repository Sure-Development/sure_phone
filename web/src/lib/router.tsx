import { createHashHistory, createRootRoute, createRoute, createRouter } from '@tanstack/react-router'
import { BankPage, BankTransferPage } from '../apps/bank/ui'
import { CallPage } from '../apps/call/ui'
import { CalculatorPage } from '../apps/calculator/ui'
import { CameraPage } from '../apps/camera/ui'
import { ContactsPage } from '../apps/contacts/ui'
import { DevtoolsPage } from '../apps/devtools/ui'
import { HomePage } from '../apps/home/ui'
import { InstagramPage } from '../apps/instagram/ui'
import { MessagesPage } from '../apps/messages/ui'
import { PhotosPage } from '../apps/photos/ui'
import { SettingsPage } from '../apps/settings/ui'
import { XPage } from '../apps/x/ui'
import { PhoneFrame } from '../components/PhoneFrame'

const rootRoute = createRootRoute({ component: PhoneFrame })

const indexRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', component: HomePage })
const contactsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/contacts',
  component: ContactsPage,
})
const callRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/call',
  component: CallPage,
})
const instagramRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/instagram',
  component: InstagramPage,
})
const xRoute = createRoute({ getParentRoute: () => rootRoute, path: '/x', component: XPage })
const messagesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/messages',
  component: MessagesPage,
})
const bankRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/bank',
  component: BankPage,
})
const bankTransferRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/bank/transfer',
  component: BankTransferPage,
})
const calculatorRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/calculator',
  component: CalculatorPage,
})
const devtoolsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/devtools',
  component: DevtoolsPage,
})
const cameraRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/camera',
  component: CameraPage,
})
const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/settings',
  component: SettingsPage,
})
const photosRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/photos',
  component: PhotosPage,
})

const appRoutes = [
  indexRoute,
  contactsRoute,
  callRoute,
  instagramRoute,
  xRoute,
  messagesRoute,
  bankRoute,
  bankTransferRoute,
  calculatorRoute,
  cameraRoute,
  settingsRoute,
  photosRoute,
]

const routeTree = rootRoute.addChildren(import.meta.env.DEV ? [...appRoutes, devtoolsRoute] : appRoutes)

export const router = createRouter({
  routeTree,
  history: createHashHistory(),
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
