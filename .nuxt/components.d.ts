
import type { DefineComponent, SlotsType } from 'vue'
type IslandComponent<T> = DefineComponent<{}, {refresh: () => Promise<void>}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, SlotsType<{ fallback: { error: unknown } }>> & T

type HydrationStrategies = {
  hydrateOnVisible?: IntersectionObserverInit | true
  hydrateOnIdle?: number | true
  hydrateOnInteraction?: keyof HTMLElementEventMap | Array<keyof HTMLElementEventMap> | true
  hydrateOnMediaQuery?: string
  hydrateAfter?: number
  hydrateWhen?: boolean
  hydrateNever?: true
}
type LazyComponent<T> = DefineComponent<HydrationStrategies, {}, {}, {}, {}, {}, {}, { hydrated: () => void }> & T


export const BrandLogo: typeof import("../components/BrandLogo.vue")['default']
export const CarArt: typeof import("../components/CarArt.vue")['default']
export const CatalogBrowser: typeof import("../components/CatalogBrowser.vue")['default']
export const CategoryIcon: typeof import("../components/CategoryIcon.vue")['default']
export const CategoryMegaMenu: typeof import("../components/CategoryMegaMenu.vue")['default']
export const CategoryPicker: typeof import("../components/CategoryPicker.vue")['default']
export const CategoryTree: typeof import("../components/CategoryTree.vue")['default']
export const MobileTabBar: typeof import("../components/MobileTabBar.vue")['default']
export const ProductCard: typeof import("../components/ProductCard.vue")['default']
export const ProductFilters: typeof import("../components/ProductFilters.vue")['default']
export const RailScroller: typeof import("../components/RailScroller.vue")['default']
export const SearchSelect: typeof import("../components/SearchSelect.vue")['default']
export const SiteFooter: typeof import("../components/SiteFooter.vue")['default']
export const SiteHeader: typeof import("../components/SiteHeader.vue")['default']
export const SiteLogo: typeof import("../components/SiteLogo.vue")['default']
export const UiIcon: typeof import("../components/UiIcon.vue")['default']
export const UiModal: typeof import("../components/UiModal.vue")['default']
export const VehicleBrandStrip: typeof import("../components/VehicleBrandStrip.vue")['default']
export const VehicleFitmentPicker: typeof import("../components/VehicleFitmentPicker.vue")['default']
export const VehicleGarage: typeof import("../components/VehicleGarage.vue")['default']
export const VehiclePickerDialog: typeof import("../components/VehiclePickerDialog.vue")['default']
export const VehicleScene: typeof import("../components/VehicleScene.client.vue")['default']
export const ManageAreaChart: typeof import("../components/manage/AreaChart.vue")['default']
export const ManageCategories: typeof import("../components/manage/Categories.vue")['default']
export const ManageCategoryDrawer: typeof import("../components/manage/CategoryDrawer.vue")['default']
export const ManageConfirmDialog: typeof import("../components/manage/ConfirmDialog.vue")['default']
export const ManageDrawer: typeof import("../components/manage/Drawer.vue")['default']
export const ManageEmptyState: typeof import("../components/manage/EmptyState.vue")['default']
export const ManageNav: typeof import("../components/manage/Nav.vue")['default']
export const ManageOrderCard: typeof import("../components/manage/OrderCard.vue")['default']
export const ManageOrders: typeof import("../components/manage/Orders.vue")['default']
export const ManageOverview: typeof import("../components/manage/Overview.vue")['default']
export const ManageProductDrawer: typeof import("../components/manage/ProductDrawer.vue")['default']
export const ManageProductRow: typeof import("../components/manage/ProductRow.vue")['default']
export const ManageProducts: typeof import("../components/manage/Products.vue")['default']
export const ManageProfile: typeof import("../components/manage/Profile.vue")['default']
export const ManageSearchField: typeof import("../components/manage/SearchField.vue")['default']
export const ManageSegmented: typeof import("../components/manage/Segmented.vue")['default']
export const ManageSidebar: typeof import("../components/manage/Sidebar.vue")['default']
export const ManageSparkline: typeof import("../components/manage/Sparkline.vue")['default']
export const ManageStatCard: typeof import("../components/manage/StatCard.vue")['default']
export const ManageStatusPill: typeof import("../components/manage/StatusPill.vue")['default']
export const ManageUserDrawer: typeof import("../components/manage/UserDrawer.vue")['default']
export const ManageUserRow: typeof import("../components/manage/UserRow.vue")['default']
export const ManageUsers: typeof import("../components/manage/Users.vue")['default']
export const NuxtWelcome: typeof import("../node_modules/nuxt/dist/app/components/welcome.vue")['default']
export const NuxtLayout: typeof import("../node_modules/nuxt/dist/app/components/nuxt-layout")['default']
export const NuxtErrorBoundary: typeof import("../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']
export const ClientOnly: typeof import("../node_modules/nuxt/dist/app/components/client-only")['default']
export const DevOnly: typeof import("../node_modules/nuxt/dist/app/components/dev-only")['default']
export const ServerPlaceholder: typeof import("../node_modules/nuxt/dist/app/components/server-placeholder")['default']
export const NuxtLink: typeof import("../node_modules/nuxt/dist/app/components/nuxt-link")['default']
export const NuxtLoadingIndicator: typeof import("../node_modules/nuxt/dist/app/components/nuxt-loading-indicator")['default']
export const NuxtTime: typeof import("../node_modules/nuxt/dist/app/components/nuxt-time.vue")['default']
export const NuxtRouteAnnouncer: typeof import("../node_modules/nuxt/dist/app/components/nuxt-route-announcer")['default']
export const NuxtImg: typeof import("../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtImg']
export const NuxtPicture: typeof import("../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtPicture']
export const NuxtPage: typeof import("../node_modules/nuxt/dist/pages/runtime/page")['default']
export const NoScript: typeof import("../node_modules/nuxt/dist/head/runtime/components")['NoScript']
export const Link: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Link']
export const Base: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Base']
export const Title: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Title']
export const Meta: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Meta']
export const Style: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Style']
export const Head: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Head']
export const Html: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Html']
export const Body: typeof import("../node_modules/nuxt/dist/head/runtime/components")['Body']
export const NuxtIsland: typeof import("../node_modules/nuxt/dist/app/components/nuxt-island")['default']
export const LazyBrandLogo: LazyComponent<typeof import("../components/BrandLogo.vue")['default']>
export const LazyCarArt: LazyComponent<typeof import("../components/CarArt.vue")['default']>
export const LazyCatalogBrowser: LazyComponent<typeof import("../components/CatalogBrowser.vue")['default']>
export const LazyCategoryIcon: LazyComponent<typeof import("../components/CategoryIcon.vue")['default']>
export const LazyCategoryMegaMenu: LazyComponent<typeof import("../components/CategoryMegaMenu.vue")['default']>
export const LazyCategoryPicker: LazyComponent<typeof import("../components/CategoryPicker.vue")['default']>
export const LazyCategoryTree: LazyComponent<typeof import("../components/CategoryTree.vue")['default']>
export const LazyMobileTabBar: LazyComponent<typeof import("../components/MobileTabBar.vue")['default']>
export const LazyProductCard: LazyComponent<typeof import("../components/ProductCard.vue")['default']>
export const LazyProductFilters: LazyComponent<typeof import("../components/ProductFilters.vue")['default']>
export const LazyRailScroller: LazyComponent<typeof import("../components/RailScroller.vue")['default']>
export const LazySearchSelect: LazyComponent<typeof import("../components/SearchSelect.vue")['default']>
export const LazySiteFooter: LazyComponent<typeof import("../components/SiteFooter.vue")['default']>
export const LazySiteHeader: LazyComponent<typeof import("../components/SiteHeader.vue")['default']>
export const LazySiteLogo: LazyComponent<typeof import("../components/SiteLogo.vue")['default']>
export const LazyUiIcon: LazyComponent<typeof import("../components/UiIcon.vue")['default']>
export const LazyUiModal: LazyComponent<typeof import("../components/UiModal.vue")['default']>
export const LazyVehicleBrandStrip: LazyComponent<typeof import("../components/VehicleBrandStrip.vue")['default']>
export const LazyVehicleFitmentPicker: LazyComponent<typeof import("../components/VehicleFitmentPicker.vue")['default']>
export const LazyVehicleGarage: LazyComponent<typeof import("../components/VehicleGarage.vue")['default']>
export const LazyVehiclePickerDialog: LazyComponent<typeof import("../components/VehiclePickerDialog.vue")['default']>
export const LazyVehicleScene: LazyComponent<typeof import("../components/VehicleScene.client.vue")['default']>
export const LazyManageAreaChart: LazyComponent<typeof import("../components/manage/AreaChart.vue")['default']>
export const LazyManageCategories: LazyComponent<typeof import("../components/manage/Categories.vue")['default']>
export const LazyManageCategoryDrawer: LazyComponent<typeof import("../components/manage/CategoryDrawer.vue")['default']>
export const LazyManageConfirmDialog: LazyComponent<typeof import("../components/manage/ConfirmDialog.vue")['default']>
export const LazyManageDrawer: LazyComponent<typeof import("../components/manage/Drawer.vue")['default']>
export const LazyManageEmptyState: LazyComponent<typeof import("../components/manage/EmptyState.vue")['default']>
export const LazyManageNav: LazyComponent<typeof import("../components/manage/Nav.vue")['default']>
export const LazyManageOrderCard: LazyComponent<typeof import("../components/manage/OrderCard.vue")['default']>
export const LazyManageOrders: LazyComponent<typeof import("../components/manage/Orders.vue")['default']>
export const LazyManageOverview: LazyComponent<typeof import("../components/manage/Overview.vue")['default']>
export const LazyManageProductDrawer: LazyComponent<typeof import("../components/manage/ProductDrawer.vue")['default']>
export const LazyManageProductRow: LazyComponent<typeof import("../components/manage/ProductRow.vue")['default']>
export const LazyManageProducts: LazyComponent<typeof import("../components/manage/Products.vue")['default']>
export const LazyManageProfile: LazyComponent<typeof import("../components/manage/Profile.vue")['default']>
export const LazyManageSearchField: LazyComponent<typeof import("../components/manage/SearchField.vue")['default']>
export const LazyManageSegmented: LazyComponent<typeof import("../components/manage/Segmented.vue")['default']>
export const LazyManageSidebar: LazyComponent<typeof import("../components/manage/Sidebar.vue")['default']>
export const LazyManageSparkline: LazyComponent<typeof import("../components/manage/Sparkline.vue")['default']>
export const LazyManageStatCard: LazyComponent<typeof import("../components/manage/StatCard.vue")['default']>
export const LazyManageStatusPill: LazyComponent<typeof import("../components/manage/StatusPill.vue")['default']>
export const LazyManageUserDrawer: LazyComponent<typeof import("../components/manage/UserDrawer.vue")['default']>
export const LazyManageUserRow: LazyComponent<typeof import("../components/manage/UserRow.vue")['default']>
export const LazyManageUsers: LazyComponent<typeof import("../components/manage/Users.vue")['default']>
export const LazyNuxtWelcome: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/welcome.vue")['default']>
export const LazyNuxtLayout: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-layout")['default']>
export const LazyNuxtErrorBoundary: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']>
export const LazyClientOnly: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/client-only")['default']>
export const LazyDevOnly: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/dev-only")['default']>
export const LazyServerPlaceholder: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/server-placeholder")['default']>
export const LazyNuxtLink: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-link")['default']>
export const LazyNuxtLoadingIndicator: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-loading-indicator")['default']>
export const LazyNuxtTime: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-time.vue")['default']>
export const LazyNuxtRouteAnnouncer: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-route-announcer")['default']>
export const LazyNuxtImg: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtImg']>
export const LazyNuxtPicture: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtPicture']>
export const LazyNuxtPage: LazyComponent<typeof import("../node_modules/nuxt/dist/pages/runtime/page")['default']>
export const LazyNoScript: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['NoScript']>
export const LazyLink: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Link']>
export const LazyBase: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Base']>
export const LazyTitle: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Title']>
export const LazyMeta: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Meta']>
export const LazyStyle: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Style']>
export const LazyHead: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Head']>
export const LazyHtml: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Html']>
export const LazyBody: LazyComponent<typeof import("../node_modules/nuxt/dist/head/runtime/components")['Body']>
export const LazyNuxtIsland: LazyComponent<typeof import("../node_modules/nuxt/dist/app/components/nuxt-island")['default']>

export const componentNames: string[]
