<script setup lang="ts">
/**
 * Management console for /admin, /vendor and /account.
 * The page owns data loading and mutations; every section below it is a
 * presentational panel that receives rows and emits intent.
 */
definePageMeta({ layout: 'management' })

const route = useRoute()
const router = useRouter()
const { user, api, restore, logout, message } = useMarketplace()

const workspace = computed(() => String(route.params.workspace))
if (!['admin', 'vendor', 'account'].includes(workspace.value)) {
  throw createError({ statusCode: 404, statusMessage: 'صفحه پیدا نشد' })
}

const isAdmin = computed(() => workspace.value === 'admin')
const isVendor = computed(() => workspace.value === 'vendor')
const role = computed<'admin' | 'vendor' | 'customer'>(() => isAdmin.value ? 'admin' : isVendor.value ? 'vendor' : 'customer')
const prefix = computed(() => `/api/${workspace.value}`)
const allowed = computed(() => !!user.value && (isAdmin.value ? user.value.role === 'ADMIN' : isVendor.value ? user.value.role === 'VENDOR' : true))
const vendorBlocked = computed(() => isVendor.value && !!user.value && user.value.status !== 'ACTIVE')

const tab = ref('dashboard')
const busy = ref(true)
const saving = ref(false)
const error = ref('')
const notice = ref('')
const rows = ref<any[]>([])
const dashboard = ref<any>(null)
const categories = ref<any[]>([])
const categoriesBusy = ref(false)
const vehicles = ref<any[]>([])
const brands = ref<string[]>([])
const lastLoaded = ref<Date | null>(null)

const productDrawer = ref(false)
const editingProduct = ref<any>(null)
const userDrawer = ref(false)
const editingUser = ref<any>(null)
const categoryDrawer = ref(false)
const editingCategory = ref<any>(null)
const categoryParentId = ref<string | null>(null)

let loadVersion = 0
let noticeTimer: ReturnType<typeof setTimeout> | undefined

/* ---------------------------------------------------------------- navigation */
const pendingProductCount = computed(() => Number(dashboard.value?.stats?.pendingProducts || 0))
const vendorApprovalCount = computed(() => (dashboard.value?.approvals || []).length)
const activeOrderCount = computed(() => {
  if (role.value === 'customer') return rows.value.filter(order => ['PENDING', 'PROCESSING', 'SHIPPED'].includes(order.status)).length
  return Number(dashboard.value?.statusCounts?.PENDING || 0)
})

const navGroups = computed(() => {
  if (isAdmin.value) {
    return [
      { label: 'مرور', items: [{ key: 'dashboard', label: 'نمای کلی', icon: 'grid' }] },
      {
        label: 'عملیات',
        items: [
          { key: 'orders', label: 'سفارش‌ها', icon: 'receipt', badge: activeOrderCount.value },
          { key: 'products', label: 'صف بررسی کالا', icon: 'package', badge: pendingProductCount.value },
          { key: 'users', label: 'کاربران و فروشندگان', icon: 'users', badge: vendorApprovalCount.value },
        ],
      },
      { label: 'کاتالوگ', items: [{ key: 'categories', label: 'دسته‌بندی‌ها', icon: 'layers' }] },
      { label: 'حساب', items: [{ key: 'profile', label: 'حساب کاربری', icon: 'settings' }] },
    ]
  }
  if (isVendor.value) {
    return [
      { label: 'مرور', items: [{ key: 'dashboard', label: 'نمای کلی', icon: 'grid' }] },
      {
        label: 'فروشگاه من',
        items: [
          { key: 'orders', label: 'سفارش‌ها', icon: 'receipt', badge: activeOrderCount.value },
          { key: 'products', label: 'کالاهای من', icon: 'package', badge: pendingProductCount.value },
        ],
      },
      { label: 'حساب', items: [{ key: 'profile', label: 'اطلاعات فروشگاه', icon: 'settings' }] },
    ]
  }
  return [
    {
      label: 'حساب من',
      items: [
        { key: 'dashboard', label: 'نمای کلی', icon: 'grid' },
        { key: 'orders', label: 'سفارش‌های من', icon: 'receipt', badge: activeOrderCount.value },
      ],
    },
    { label: 'تنظیمات', items: [{ key: 'profile', label: 'اطلاعات حساب', icon: 'settings' }] },
  ]
})

/* ---------------------------------------------------------------- data loading */
function clearNoticeSoon() {
  if (noticeTimer) clearTimeout(noticeTimer)
  if (!notice.value) return
  noticeTimer = setTimeout(() => { notice.value = '' }, 5200)
}
watch(notice, () => clearNoticeSoon())

async function load() {
  const version = ++loadVersion
  const currentTab = tab.value
  const currentWorkspace = workspace.value
  const isCurrent = () => version === loadVersion && currentWorkspace === workspace.value && currentTab === tab.value
  if (!allowed.value || vendorBlocked.value) { busy.value = false; return }
  if (currentTab === 'profile' || currentTab === 'categories') {
    busy.value = false
    return
  }
  busy.value = true
  error.value = ''
  try {
    if (currentWorkspace === 'account') {
      // Customers have no server dashboard; the overview is derived from their orders.
      const orders = await api('/api/orders')
      if (!isCurrent()) return
      rows.value = orders
      dashboard.value = null
    } else if (currentTab === 'dashboard') {
      const overview = await api(`${prefix.value}/dashboard`)
      if (!isCurrent()) return
      dashboard.value = overview
    } else {
      const list = await api(`${prefix.value}/${currentTab}`)
      if (!isCurrent()) return
      rows.value = list
    }
    lastLoaded.value = new Date()
  } catch (e) {
    if (isCurrent()) error.value = message(e)
  } finally {
    if (isCurrent()) busy.value = false
  }
}

async function refreshCategories() {
  categoriesBusy.value = true
  try {
    categories.value = await api(isAdmin.value ? '/api/admin/categories' : '/api/categories')
  } catch (e) {
    error.value = message(e)
  } finally {
    categoriesBusy.value = false
  }
}

async function select(value: string) {
  if (tab.value === value) return
  tab.value = value
  error.value = ''
  notice.value = ''
  productDrawer.value = false
  userDrawer.value = false
  categoryDrawer.value = false
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
  // Keep the current section linkable without reloading the page.
  router.replace({ query: value === 'dashboard' ? {} : { tab: value } }).catch(() => {})
  // Never let a previous tab's rows flash under the new heading.
  if (value !== 'dashboard' && value !== 'categories' && value !== 'profile') rows.value = []
  await load()
}
onMounted(async () => {
  await restore()
  if (!user.value) { await navigateTo('/login'); return }
  if (!allowed.value || vendorBlocked.value) { busy.value = false; return }
  // A `?tab=` link opens that section directly; unknown values fall back to the overview.
  const requested = String(route.query.tab || '')
  if (requested && navGroups.value.some(group => group.items.some(item => item.key === requested))) tab.value = requested
  try {
    categoriesBusy.value = true
    const requests: Promise<any>[] = [api(isAdmin.value ? '/api/admin/categories' : '/api/categories')]
    if (isAdmin.value || isVendor.value) requests.push(api('/api/vehicles'), api('/api/brands'))
    const [categoryResult, vehicleResult, brandResult] = await Promise.all(requests)
    categories.value = categoryResult
    vehicles.value = vehicleResult || []
    brands.value = brandResult || []
  } catch (e) {
    error.value = message(e)
  } finally {
    categoriesBusy.value = false
  }
  await load()
})
onBeforeUnmount(() => { loadVersion++; if (noticeTimer) clearTimeout(noticeTimer) })

/* ---------------------------------------------------------------- mutations */
async function setProductStatus(product: any, status: string) {
  saving.value = true
  error.value = ''
  try {
    await api(`/api/admin/products/${product.id}`, { method: 'PATCH', body: { status } })
    notice.value = status === 'ACTIVE' ? `«${product.name}» تأیید و در فروشگاه منتشر شد.` : status === 'REJECTED' ? `«${product.name}» رد شد.` : `«${product.name}» به صف بررسی بازگشت.`
    await load()
  } catch (e) {
    error.value = message(e)
  } finally {
    saving.value = false
  }
}

async function setUserStatus(account: any, status: string) {
  saving.value = true
  error.value = ''
  try {
    await api(`/api/admin/users/${account.id}`, { method: 'PATCH', body: { status } })
    notice.value = status === 'ACTIVE' ? 'دسترسی حساب فعال شد.' : status === 'SUSPENDED' ? 'حساب تعلیق شد.' : 'وضعیت حساب به‌روزرسانی شد.'
    await load()
  } catch (e) {
    error.value = message(e)
  } finally {
    saving.value = false
  }
}

// Deletion removes the listing from the catalog. The API reports whether the
// row was destroyed outright or archived because orders reference it.
async function deleteProduct(product: any) {
  saving.value = true
  error.value = ''
  try {
    const result: any = await api(`${prefix.value}/products/${product.id}`, { method: 'DELETE' })
    notice.value = result?.mode === 'archived'
      ? `«${product.name}» از کاتالوگ حذف شد و برای حفظ سابقه سفارش‌ها آرشیو شد.`
      : `«${product.name}» برای همیشه حذف شد.`
    await load()
  } catch (e) {
    error.value = message(e)
  } finally {
    saving.value = false
  }
}

async function advanceOrder(order: any, status: string) {
  saving.value = true
  error.value = ''
  try {
    await api(`${prefix.value}/orders/${order.id}`, { method: 'PATCH', body: { status } })
    notice.value = `وضعیت سفارش #${shortOrderId(order.id)} به «${consoleLabel(status)}» تغییر کرد.`
    await load()
  } catch (e) {
    error.value = message(e)
  } finally {
    saving.value = false
  }
}

async function removeCategory(node: any) {
  if (!import.meta.client || !window.confirm(`دسته‌بندی «${node.name}» حذف شود؟ این کار قابل بازگشت نیست.`)) return
  saving.value = true
  error.value = ''
  try {
    await api(`/api/admin/categories/${node.id}`, { method: 'DELETE' })
    notice.value = 'دسته‌بندی حذف شد.'
    if (editingCategory.value?.id === node.id) categoryDrawer.value = false
    await refreshCategories()
  } catch (e) {
    error.value = message(e)
  } finally {
    saving.value = false
  }
}

async function saveProfile(payload: any) {
  saving.value = true
  error.value = ''
  try {
    user.value = await api('/api/account', { method: 'PATCH', body: payload })
    notice.value = 'اطلاعات حساب ذخیره شد.'
  } catch (e) {
    error.value = message(e)
  } finally {
    saving.value = false
  }
}

/* ---------------------------------------------------------------- drawers */
function openProduct(product: any = null) {
  editingProduct.value = product
  productDrawer.value = true
}
async function productSaved(text: string) {
  productDrawer.value = false
  notice.value = text
  await load()
}
function openUser(account: any) {
  editingUser.value = account
  userDrawer.value = true
}
async function userSaved(text: string) {
  userDrawer.value = false
  notice.value = text
  await load()
}
function openCategory(node: any = null, parentId: string | null = null) {
  editingCategory.value = node
  categoryParentId.value = parentId
  categoryDrawer.value = true
}
async function categorySaved(text: string) {
  categoryDrawer.value = false
  notice.value = text
  await refreshCategories()
}

/* ---------------------------------------------------------------- meta */
const sectionTitle = computed(() => {
  const labels: Record<string, string> = isAdmin.value
    ? { dashboard: 'نمای کلی', orders: 'سفارش‌ها', products: 'صف بررسی کالا', users: 'کاربران و فروشندگان', categories: 'دسته‌بندی‌ها', profile: 'حساب کاربری' }
    : isVendor.value
      ? { dashboard: 'نمای کلی', orders: 'سفارش‌های فروشگاه', products: 'کالاهای من', profile: 'اطلاعات فروشگاه' }
      : { dashboard: 'نمای کلی', orders: 'سفارش‌های من', profile: 'اطلاعات حساب' }
  return labels[tab.value] || 'کنسول'
})
const workspaceTitle = computed(() => isAdmin.value ? 'مدیریت پلاک ۲' : isVendor.value ? 'پنل فروشندگان' : 'حساب کاربری')
const syncLabel = computed(() => lastLoaded.value ? `آخرین همگام‌سازی ${consoleRelativeTime(lastLoaded.value)}` : 'در انتظار همگام‌سازی')

useHead({
  title: computed(() => isAdmin.value ? 'کنسول مدیریت | پلاک ۲' : isVendor.value ? 'پنل فروشندگان | پلاک ۲' : 'حساب من | پلاک ۲'),
})
</script>

<template>
  <div class="grid grid-cols-1 gap-5 lg:grid-cols-[266px_minmax(0,1fr)]" data-console>
    <div class="hidden lg:block">
      <ManageSidebar
        :groups="navGroups"
        :active="tab"
        :user="user"
        :workspace="workspace"
        @select="select"
        @logout="logout"
      />
    </div>

    <div class="min-w-0">
      <div class="mg-console-bar">
        <div class="mg-console-crumb">
          <span class="mg-console-root">{{ workspaceTitle }}</span>
          <UiIcon name="chevron-start" :size="11" class="text-ui-subtle" />
          <span class="mg-console-current">{{ sectionTitle }}</span>
        </div>
        <div class="mg-console-actions">
          <span class="mg-sync" :class="{ 'is-live': !busy && lastLoaded }">
            <span class="mg-sync-dot" aria-hidden="true" />
            <span class="hidden sm:inline">{{ busy ? 'در حال دریافت داده…' : syncLabel }}</span>
          </span>
          <button type="button" class="mg-btn is-sm" :disabled="busy" aria-label="به‌روزرسانی داده‌ها" @click="load">
            <UiIcon name="refresh" :size="14" :class="{ 'mg-spin': busy }" />
            <span class="hidden sm:inline">به‌روزرسانی</span>
          </button>
        </div>
      </div>

      <div class="mt-3 lg:hidden">
        <ManageNav :groups="navGroups" :active="tab" @select="select" />
      </div>

      <div v-if="error || notice" class="mt-4 grid gap-2">
        <div v-if="error" class="mg-alert is-error" role="alert">
          <span class="mg-alert-icon"><UiIcon name="alert-triangle" :size="15" /></span>
          <span class="flex-1">{{ error }}</span>
          <button type="button" class="mg-link" @click="load">تلاش دوباره</button>
        </div>
        <div v-if="notice" class="mg-alert is-success" role="status">
          <span class="mg-alert-icon"><UiIcon name="check-circle" :size="15" /></span>
          <span class="flex-1">{{ notice }}</span>
        </div>
      </div>

      <div class="mt-4">
        <div v-if="!allowed" class="mg-card">
          <ManageEmptyState icon="shield" title="دسترسی به این بخش مجاز نیست" description="این فضا مخصوص نقش دیگری است. با حساب مناسب وارد شوید یا به حساب خود بازگردید." tone="coral">
            <NuxtLink to="/account" class="btn-outline btn-sm">بازگشت به حساب من</NuxtLink>
          </ManageEmptyState>
        </div>

        <div v-else-if="vendorBlocked" class="mg-card">
          <div class="mg-blocked">
            <span class="mg-blocked-icon"><UiIcon name="clock" :size="26" :stroke="1.7" /></span>
            <p class="mg-blocked-title">فروشگاه در انتظار تأیید است</p>
            <p class="mg-blocked-text">
              درخواست ثبت فروشگاه دریافت شد. پس از بررسی مدیر، امکان ثبت کالا و مدیریت سفارش‌ها فعال می‌شود.
            </p>
            <ManageStatusPill :status="user?.status" class="mt-1" />
          </div>
        </div>

        <Transition v-else name="mg-swap" mode="out-in">
          <ManageOverview
            v-if="tab === 'dashboard'"
            key="dashboard"
            :role="role"
            :dashboard="dashboard"
            :orders="rows"
            :busy="busy"
            :user="user"
            :saving="saving"
            @navigate="select"
            @product-status="setProductStatus"
            @user-status="setUserStatus"
          />

          <ManageProducts
            v-else-if="tab === 'products'"
            key="products"
            :items="rows"
            :role="role === 'vendor' ? 'vendor' : 'admin'"
            :categories="categories"
            :busy="busy"
            :saving="saving"
            @create="openProduct()"
            @edit="openProduct($event)"
            @status="setProductStatus"
            @delete="deleteProduct"
          />

          <ManageUsers
            v-else-if="tab === 'users'"
            key="users"
            :items="rows"
            :busy="busy"
            :saving="saving"
            @status="setUserStatus"
            @edit="openUser"
          />

          <ManageOrders
            v-else-if="tab === 'orders'"
            key="orders"
            :items="rows"
            :role="role"
            :busy="busy"
            :saving="saving"
            @advance="advanceOrder"
          />

          <ManageCategories
            v-else-if="tab === 'categories'"
            key="categories"
            :categories="categories"
            :busy="categoriesBusy"
            :saving="saving"
            @create="openCategory()"
            @edit="openCategory($event)"
            @add-child="openCategory(null, $event.id)"
            @remove="removeCategory"
          />

          <ManageProfile
            v-else-if="tab === 'profile'"
            key="profile"
            :user="user"
            :role="role"
            :saving="saving"
            @save="saveProfile"
          />
        </Transition>
      </div>
    </div>

    <ManageProductDrawer
      :open="productDrawer"
      :product="editingProduct"
      :categories="categories"
      :vehicles="vehicles"
      :brands="brands"
      :admin="isAdmin"
      @close="productDrawer = false"
      @saved="productSaved"
    />

    <ManageCategoryDrawer
      :open="categoryDrawer"
      :node="editingCategory"
      :parent-id="categoryParentId"
      :categories="categories"
      @close="categoryDrawer = false"
      @saved="categorySaved"
    />

    <ManageUserDrawer
      :open="userDrawer"
      :account="editingUser"
      @close="userDrawer = false"
      @saved="userSaved"
    />
  </div>
</template>

<style scoped>
.mg-console-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 10px;
  border-bottom: 1px solid rgb(var(--c-line));
}
.mg-console-crumb { display: flex; align-items: center; gap: 5px; min-width: 0; font-size: 11px; font-weight: 700; }
.mg-console-root { color: rgb(var(--c-muted)); }
.mg-console-current { color: rgb(var(--c-ink)); font-weight: 900; }
.mg-console-actions { display: flex; align-items: center; gap: 8px; }

.mg-sync {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 26px;
  padding-inline: 9px;
  border-radius: 999px;
  background: rgb(var(--c-hair));
  color: rgb(var(--c-muted));
  font-size: 10px;
  font-weight: 700;
}
.mg-sync.is-live { background: rgb(var(--c-green-soft)); color: rgb(var(--c-green)); }
.mg-sync-dot { width: 5px; height: 5px; border-radius: 50%; background: currentColor; }
.mg-sync.is-live .mg-sync-dot { animation: mg-pulse 2.4s ease-in-out infinite; }
@keyframes mg-pulse { 0%, 100% { opacity: 1; } 50% { opacity: .35; } }

.mg-alert {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 13px;
  border-radius: 13px;
  border: 1px solid transparent;
  font-size: 12px;
  font-weight: 700;
}
.mg-alert.is-error { border-color: rgba(216, 67, 74, .24); background: rgb(var(--c-coral-soft)); color: rgb(var(--c-coral)); }
.mg-alert.is-success { border-color: rgba(35, 132, 77, .24); background: rgb(var(--c-green-soft)); color: rgb(var(--c-green)); }
.mg-alert-icon { display: grid; place-items: center; flex: none; }

.mg-blocked { display: grid; justify-items: center; gap: 6px; padding: 52px 20px; text-align: center; }
.mg-blocked-icon { display: grid; place-items: center; width: 56px; height: 56px; border-radius: 19px; background: rgb(var(--c-orange-wash)); color: rgb(var(--c-orange-text)); }
.mg-blocked-title { font-size: 15px; font-weight: 900; color: rgb(var(--c-ink)); }
.mg-blocked-text { max-width: 430px; font-size: 11.5px; font-weight: 600; line-height: 1.9; color: rgb(var(--c-muted)); }

.mg-spin { animation: mg-spin 1s linear infinite; }
@keyframes mg-spin { to { transform: rotate(360deg); } }

.mg-swap-enter-active, .mg-swap-leave-active { transition: opacity .18s ease, transform .18s ease; }
.mg-swap-enter-from { opacity: 0; transform: translateY(6px); }
.mg-swap-leave-to { opacity: 0; transform: translateY(-4px); }
</style>
