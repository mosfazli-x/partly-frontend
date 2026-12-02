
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

interface _GlobalComponents {
  BrandLogo: typeof import("../../components/BrandLogo.vue")['default']
  CarArt: typeof import("../../components/CarArt.vue")['default']
  CatalogBrowser: typeof import("../../components/CatalogBrowser.vue")['default']
  CategoryIcon: typeof import("../../components/CategoryIcon.vue")['default']
  CategoryMegaMenu: typeof import("../../components/CategoryMegaMenu.vue")['default']
  CategoryPicker: typeof import("../../components/CategoryPicker.vue")['default']
  CategoryTree: typeof import("../../components/CategoryTree.vue")['default']
  MobileTabBar: typeof import("../../components/MobileTabBar.vue")['default']
  ProductCard: typeof import("../../components/ProductCard.vue")['default']
  ProductFilters: typeof import("../../components/ProductFilters.vue")['default']
  RailScroller: typeof import("../../components/RailScroller.vue")['default']
  SearchSelect: typeof import("../../components/SearchSelect.vue")['default']
  SiteFooter: typeof import("../../components/SiteFooter.vue")['default']
  SiteHeader: typeof import("../../components/SiteHeader.vue")['default']
  SiteLogo: typeof import("../../components/SiteLogo.vue")['default']
  UiIcon: typeof import("../../components/UiIcon.vue")['default']
  UiModal: typeof import("../../components/UiModal.vue")['default']
  VehicleBrandStrip: typeof import("../../components/VehicleBrandStrip.vue")['default']
  VehicleFitmentPicker: typeof import("../../components/VehicleFitmentPicker.vue")['default']
  VehicleGarage: typeof import("../../components/VehicleGarage.vue")['default']
  VehiclePickerDialog: typeof import("../../components/VehiclePickerDialog.vue")['default']
  VehicleScene: typeof import("../../components/VehicleScene.client.vue")['default']
  ManageAreaChart: typeof import("../../components/manage/AreaChart.vue")['default']
  ManageCategories: typeof import("../../components/manage/Categories.vue")['default']
  ManageCategoryDrawer: typeof import("../../components/manage/CategoryDrawer.vue")['default']
  ManageConfirmDialog: typeof import("../../components/manage/ConfirmDialog.vue")['default']
  ManageDrawer: typeof import("../../components/manage/Drawer.vue")['default']
  ManageEmptyState: typeof import("../../components/manage/EmptyState.vue")['default']
  ManageNav: typeof import("../../components/manage/Nav.vue")['default']
  ManageOrderCard: typeof import("../../components/manage/OrderCard.vue")['default']
  ManageOrders: typeof import("../../components/manage/Orders.vue")['default']
  ManageOverview: typeof import("../../components/manage/Overview.vue")['default']
  ManageProductDrawer: typeof import("../../components/manage/ProductDrawer.vue")['default']
  ManageProductRow: typeof import("../../components/manage/ProductRow.vue")['default']
  ManageProducts: typeof import("../../components/manage/Products.vue")['default']
  ManageProfile: typeof import("../../components/manage/Profile.vue")['default']
  ManageSearchField: typeof import("../../components/manage/SearchField.vue")['default']
  ManageSegmented: typeof import("../../components/manage/Segmented.vue")['default']
  ManageSidebar: typeof import("../../components/manage/Sidebar.vue")['default']
  ManageSparkline: typeof import("../../components/manage/Sparkline.vue")['default']
  ManageStatCard: typeof import("../../components/manage/StatCard.vue")['default']
  ManageStatusPill: typeof import("../../components/manage/StatusPill.vue")['default']
  ManageUserDrawer: typeof import("../../components/manage/UserDrawer.vue")['default']
  ManageUserRow: typeof import("../../components/manage/UserRow.vue")['default']
  ManageUsers: typeof import("../../components/manage/Users.vue")['default']
  NuxtWelcome: typeof import("../../node_modules/nuxt/dist/app/components/welcome.vue")['default']
  NuxtLayout: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-layout")['default']
  NuxtErrorBoundary: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']
  ClientOnly: typeof import("../../node_modules/nuxt/dist/app/components/client-only")['default']
  DevOnly: typeof import("../../node_modules/nuxt/dist/app/components/dev-only")['default']
  ServerPlaceholder: typeof import("../../node_modules/nuxt/dist/app/components/server-placeholder")['default']
  NuxtLink: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-link")['default']
  NuxtLoadingIndicator: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-loading-indicator")['default']
  NuxtTime: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-time.vue")['default']
  NuxtRouteAnnouncer: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-route-announcer")['default']
  NuxtImg: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtImg']
  NuxtPicture: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtPicture']
  NuxtPage: typeof import("../../node_modules/nuxt/dist/pages/runtime/page")['default']
  NoScript: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['NoScript']
  Link: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Link']
  Base: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Base']
  Title: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Title']
  Meta: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Meta']
  Style: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Style']
  Head: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Head']
  Html: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Html']
  Body: typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Body']
  NuxtIsland: typeof import("../../node_modules/nuxt/dist/app/components/nuxt-island")['default']
  LazyBrandLogo: LazyComponent<typeof import("../../components/BrandLogo.vue")['default']>
  LazyCarArt: LazyComponent<typeof import("../../components/CarArt.vue")['default']>
  LazyCatalogBrowser: LazyComponent<typeof import("../../components/CatalogBrowser.vue")['default']>
  LazyCategoryIcon: LazyComponent<typeof import("../../components/CategoryIcon.vue")['default']>
  LazyCategoryMegaMenu: LazyComponent<typeof import("../../components/CategoryMegaMenu.vue")['default']>
  LazyCategoryPicker: LazyComponent<typeof import("../../components/CategoryPicker.vue")['default']>
  LazyCategoryTree: LazyComponent<typeof import("../../components/CategoryTree.vue")['default']>
  LazyMobileTabBar: LazyComponent<typeof import("../../components/MobileTabBar.vue")['default']>
  LazyProductCard: LazyComponent<typeof import("../../components/ProductCard.vue")['default']>
  LazyProductFilters: LazyComponent<typeof import("../../components/ProductFilters.vue")['default']>
  LazyRailScroller: LazyComponent<typeof import("../../components/RailScroller.vue")['default']>
  LazySearchSelect: LazyComponent<typeof import("../../components/SearchSelect.vue")['default']>
  LazySiteFooter: LazyComponent<typeof import("../../components/SiteFooter.vue")['default']>
  LazySiteHeader: LazyComponent<typeof import("../../components/SiteHeader.vue")['default']>
  LazySiteLogo: LazyComponent<typeof import("../../components/SiteLogo.vue")['default']>
  LazyUiIcon: LazyComponent<typeof import("../../components/UiIcon.vue")['default']>
  LazyUiModal: LazyComponent<typeof import("../../components/UiModal.vue")['default']>
  LazyVehicleBrandStrip: LazyComponent<typeof import("../../components/VehicleBrandStrip.vue")['default']>
  LazyVehicleFitmentPicker: LazyComponent<typeof import("../../components/VehicleFitmentPicker.vue")['default']>
  LazyVehicleGarage: LazyComponent<typeof import("../../components/VehicleGarage.vue")['default']>
  LazyVehiclePickerDialog: LazyComponent<typeof import("../../components/VehiclePickerDialog.vue")['default']>
  LazyVehicleScene: LazyComponent<typeof import("../../components/VehicleScene.client.vue")['default']>
  LazyManageAreaChart: LazyComponent<typeof import("../../components/manage/AreaChart.vue")['default']>
  LazyManageCategories: LazyComponent<typeof import("../../components/manage/Categories.vue")['default']>
  LazyManageCategoryDrawer: LazyComponent<typeof import("../../components/manage/CategoryDrawer.vue")['default']>
  LazyManageConfirmDialog: LazyComponent<typeof import("../../components/manage/ConfirmDialog.vue")['default']>
  LazyManageDrawer: LazyComponent<typeof import("../../components/manage/Drawer.vue")['default']>
  LazyManageEmptyState: LazyComponent<typeof import("../../components/manage/EmptyState.vue")['default']>
  LazyManageNav: LazyComponent<typeof import("../../components/manage/Nav.vue")['default']>
  LazyManageOrderCard: LazyComponent<typeof import("../../components/manage/OrderCard.vue")['default']>
  LazyManageOrders: LazyComponent<typeof import("../../components/manage/Orders.vue")['default']>
  LazyManageOverview: LazyComponent<typeof import("../../components/manage/Overview.vue")['default']>
  LazyManageProductDrawer: LazyComponent<typeof import("../../components/manage/ProductDrawer.vue")['default']>
  LazyManageProductRow: LazyComponent<typeof import("../../components/manage/ProductRow.vue")['default']>
  LazyManageProducts: LazyComponent<typeof import("../../components/manage/Products.vue")['default']>
  LazyManageProfile: LazyComponent<typeof import("../../components/manage/Profile.vue")['default']>
  LazyManageSearchField: LazyComponent<typeof import("../../components/manage/SearchField.vue")['default']>
  LazyManageSegmented: LazyComponent<typeof import("../../components/manage/Segmented.vue")['default']>
  LazyManageSidebar: LazyComponent<typeof import("../../components/manage/Sidebar.vue")['default']>
  LazyManageSparkline: LazyComponent<typeof import("../../components/manage/Sparkline.vue")['default']>
  LazyManageStatCard: LazyComponent<typeof import("../../components/manage/StatCard.vue")['default']>
  LazyManageStatusPill: LazyComponent<typeof import("../../components/manage/StatusPill.vue")['default']>
  LazyManageUserDrawer: LazyComponent<typeof import("../../components/manage/UserDrawer.vue")['default']>
  LazyManageUserRow: LazyComponent<typeof import("../../components/manage/UserRow.vue")['default']>
  LazyManageUsers: LazyComponent<typeof import("../../components/manage/Users.vue")['default']>
  LazyNuxtWelcome: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/welcome.vue")['default']>
  LazyNuxtLayout: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-layout")['default']>
  LazyNuxtErrorBoundary: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']>
  LazyClientOnly: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/client-only")['default']>
  LazyDevOnly: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/dev-only")['default']>
  LazyServerPlaceholder: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/server-placeholder")['default']>
  LazyNuxtLink: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-link")['default']>
  LazyNuxtLoadingIndicator: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-loading-indicator")['default']>
  LazyNuxtTime: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-time.vue")['default']>
  LazyNuxtRouteAnnouncer: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-route-announcer")['default']>
  LazyNuxtImg: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtImg']>
  LazyNuxtPicture: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtPicture']>
  LazyNuxtPage: LazyComponent<typeof import("../../node_modules/nuxt/dist/pages/runtime/page")['default']>
  LazyNoScript: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['NoScript']>
  LazyLink: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Link']>
  LazyBase: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Base']>
  LazyTitle: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Title']>
  LazyMeta: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Meta']>
  LazyStyle: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Style']>
  LazyHead: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Head']>
  LazyHtml: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Html']>
  LazyBody: LazyComponent<typeof import("../../node_modules/nuxt/dist/head/runtime/components")['Body']>
  LazyNuxtIsland: LazyComponent<typeof import("../../node_modules/nuxt/dist/app/components/nuxt-island")['default']>
}

declare module 'vue' {
  export interface GlobalComponents extends _GlobalComponents { }
}

export {}
