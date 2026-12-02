<script setup lang="ts">
/** Product moderation queue for administrators and listing manager for vendors. */
const props = withDefaults(defineProps<{
  items: any[]
  role: 'admin' | 'vendor'
  categories: any[]
  busy: boolean
  saving: boolean
}>(), { items: () => [], categories: () => [] })
const emit = defineEmits<{
  create: []
  edit: [product: any]
  status: [product: any, status: string]
  delete: [product: any]
}>()

const query = ref('')
const statusFilter = ref('ALL')
const categoryFilter = ref('')
const sort = ref('newest')
const limit = ref(12)
// Deleting is confirmed in a dialog that shows exactly which listing is affected.
const deleteTarget = ref<any>(null)

const countOf = (status: string) => props.items.filter(item => item.status === status).length
const statusOptions = computed(() => [
  { value: 'ALL', label: 'همه', count: props.items.length },
  { value: 'PENDING', label: 'در انتظار', count: countOf('PENDING') },
  { value: 'ACTIVE', label: 'فعال', count: countOf('ACTIVE') },
  { value: 'REJECTED', label: 'رد شده', count: countOf('REJECTED') },
])

const summary = computed(() => [
  { key: 'all', label: 'کل کالاها', value: consoleNumber(props.items.length), tone: 'teal' as ConsoleTone },
  { key: 'active', label: 'فعال در فروشگاه', value: consoleNumber(countOf('ACTIVE')), tone: 'green' as ConsoleTone },
  { key: 'pending', label: 'در انتظار بررسی', value: consoleNumber(countOf('PENDING')), tone: 'amber' as ConsoleTone },
  { key: 'low', label: 'موجودی کم', value: consoleNumber(props.items.filter(item => Number(item.stock) <= 5).length), tone: 'coral' as ConsoleTone },
])

const scope = computed(() => {
  if (!categoryFilter.value) return null
  const node = findCategoryNode(props.categories, categoryFilter.value, 'id')
  if (!node) return null
  const ids = new Set<string>()
  const visit = (item: any) => {
    ids.add(item.id)
    for (const child of item.children || []) visit(child)
  }
  visit(node)
  return ids
})

const needle = computed(() => normalizeCategoryText(query.value))

const filtered = computed(() => {
  const list = props.items.filter(item => {
    if (statusFilter.value !== 'ALL' && item.status !== statusFilter.value) return false
    if (scope.value && !scope.value.has(item.categoryId)) return false
    if (!needle.value) return true
    return normalizeCategoryText([
      item.name, item.sku, item.brand,
      item.vendor?.shopName, item.vendor?.name,
    ].join(' ')).includes(needle.value)
  })
  const sorted = [...list]
  if (sort.value === 'price-asc') sorted.sort((a, b) => Number(a.price) - Number(b.price))
  else if (sort.value === 'price-desc') sorted.sort((a, b) => Number(b.price) - Number(a.price))
  else if (sort.value === 'stock-asc') sorted.sort((a, b) => Number(a.stock) - Number(b.stock))
  else sorted.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
  return sorted
})

const visible = computed(() => filtered.value.slice(0, limit.value))
const hasMore = computed(() => filtered.value.length > limit.value)
watch([query, statusFilter, categoryFilter, sort], () => { limit.value = 12 })

function categoryLabelOf(product: any) {
  const node = findCategoryNode(props.categories, product?.categoryId, 'id')
  return node ? categoryPathLabel(node, ' › ') : ''
}

function requestDelete(product: any) {
  deleteTarget.value = product
}
// The dialog stays open with a busy state until the list reloads without the
// product, which also means a failed request leaves it open for a retry.
function confirmDelete() {
  if (!deleteTarget.value || props.saving) return
  emit('delete', deleteTarget.value)
}
// A successful delete reloads the list, so a stale target is never left behind.
watch(() => props.items, () => { if (deleteTarget.value && !props.items.some(item => item.id === deleteTarget.value.id)) deleteTarget.value = null })
</script>

<template>
  <section class="grid gap-4">
    <header class="mg-page-head">
      <div>
        <p class="mg-eyebrow">{{ role === 'admin' ? 'مدیریت کاتالوگ' : 'کاتالوگ فروشگاه من' }}</p>
        <h2 class="mg-page-title">{{ role === 'admin' ? 'صف بررسی کالا' : 'کالاهای من' }}</h2>
        <p class="mg-page-sub">
          {{ role === 'admin'
            ? 'کالاهای فروشندگان را تأیید یا رد کنید. کالاهای فروشگاه پلاک ۲ بی‌نیاز از بررسی‌اند.'
            : 'کالاهای شما پس از هر ویرایش دوباره به صف بررسی مدیر می‌روند.' }}
        </p>
      </div>
      <button type="button" class="btn-teal btn-md" @click="emit('create')">
        <UiIcon name="plus" :size="16" :stroke="2.6" />
        {{ role === 'admin' ? 'ثبت کالای فروشگاه' : 'افزودن کالا' }}
      </button>
    </header>

    <div class="mg-summary">
      <div v-for="cell in summary" :key="cell.key" class="mg-summary-item">
        <span class="mg-summary-dot" :class="CONSOLE_TONE_CLASS[cell.tone].dot" aria-hidden="true" />
        <span class="mg-summary-label">{{ cell.label }}</span>
        <span class="mg-summary-value">{{ cell.value }}</span>
      </div>
    </div>

    <div class="mg-card">
      <div class="mg-toolbar">
        <div class="mg-toolbar-search">
          <ManageSearchField v-model="query" placeholder="جستجوی نام، کد کالا یا برند…" aria-label="جستجو در کالاها" />
        </div>
        <div class="min-w-0 sm:w-60">
          <CategoryPicker v-model="categoryFilter" :categories="categories" value-key="id" placeholder="همه دسته‌بندی‌ها" compact aria-label="فیلتر دسته‌بندی کالاها" />
        </div>
        <select v-model="sort" class="mg-input mg-input-sm w-auto min-w-[120px]" aria-label="ترتیب نمایش">
          <option value="newest">جدیدترین</option>
          <option value="price-asc">ارزان‌ترین</option>
          <option value="price-desc">گران‌ترین</option>
          <option value="stock-asc">کم‌ترین موجودی</option>
        </select>
        <p class="mg-result-count">
          {{ consoleNumber(filtered.length) }} کالا
          <span v-if="filtered.length !== items.length" class="text-ui-subtle">از {{ consoleNumber(items.length) }}</span>
        </p>
      </div>

      <div class="mg-toolbar is-secondary">
        <ManageSegmented v-model="statusFilter" :options="statusOptions" aria-label="فیلتر وضعیت کالا" />
      </div>

      <div v-if="busy" class="grid gap-2 p-4">
        <div v-for="index in 5" :key="index" class="skel h-16 rounded-xl" />
      </div>

      <ManageEmptyState
        v-else-if="!filtered.length"
        icon="package"
        :title="items.length ? 'کالایی با این فیلترها پیدا نشد' : 'هنوز کالایی ثبت نشده است'"
        :description="items.length ? 'عبارت جستجو یا فیلترها را تغییر دهید.' : (role === 'admin' ? 'برای شروع، نخستین کالای فروشگاه را ثبت کنید.' : 'نخستین کالای خود را ثبت کنید تا پس از تأیید مدیر در فروشگاه نمایش داده شود.')"
        tone="teal"
      >
        <button v-if="!items.length" type="button" class="btn-teal btn-sm" @click="emit('create')">
          {{ role === 'admin' ? 'ثبت کالای فروشگاه' : 'افزودن کالا' }}
        </button>
      </ManageEmptyState>

      <template v-else>
        <div class="mg-list-head" aria-hidden="true">
          <span>کالا</span>
          <span>قیمت</span>
          <span>موجودی</span>
          <span>وضعیت</span>
          <span class="text-end">عملیات</span>
        </div>
        <ManageProductRow
          v-for="product in visible"
          :key="product.id"
          :product="product"
          :role="role"
          :saving="saving"
          :category-label="categoryLabelOf(product)"
          @edit="emit('edit', $event)"
          @status="(item, status) => emit('status', item, status)"
          @delete="requestDelete"
        />
        <div v-if="hasMore" class="mg-card-foot flex justify-center">
          <button type="button" class="mg-btn" @click="limit += 12">
            نمایش بیشتر
            <span class="text-ui-subtle">({{ consoleNumber(filtered.length - visible.length) }})</span>
          </button>
        </div>
      </template>
    </div>

    <ManageConfirmDialog
      :open="!!deleteTarget"
      :title="`حذف «${deleteTarget?.name || ''}»`"
      :description="role === 'admin'
        ? 'این کالا برای همیشه از کاتالوگ و صفحه مدیریت حذف می‌شود. اگر کالا در سفارشی ثبت شده باشد، به‌جای حذف کامل آرشیو می‌شود تا سابقه سفارش‌ها سالم بماند.'
        : 'این کالا برای همیشه از فروشگاه شما حذف می‌شود. اگر کالا در سفارشی ثبت شده باشد، به‌جای حذف کامل آرشیو می‌شود تا سابقه سفارش‌ها سالم بماند.'"
      confirm-label="حذف کالا"
      :busy="saving"
      @close="deleteTarget = null"
      @confirm="confirmDelete"
    >
      <div v-if="deleteTarget" class="mg-delete-preview">
        <span class="mg-delete-thumb">
          <img v-if="deleteTarget.image" :src="deleteTarget.image" alt="" loading="lazy">
          <UiIcon v-else name="package" :size="16" class="text-ui-subtle" />
        </span>
        <span class="min-w-0">
          <span class="mg-delete-name">{{ deleteTarget.name }}</span>
          <span class="mg-delete-meta" dir="ltr">{{ deleteTarget.sku }}</span>
        </span>
      </div>
      <p class="mg-delete-warning">
        <UiIcon name="alert-triangle" :size="13" />
        این کار قابل بازگشت نیست.
      </p>
    </ManageConfirmDialog>
  </section>
</template>

<style scoped>
.mg-delete-preview {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-top: 11px;
  padding: 8px 9px;
  border: 1px solid rgb(var(--c-hair));
  border-radius: 12px;
  background: rgb(var(--c-bg));
}
.mg-delete-thumb {
  display: grid;
  place-items: center;
  flex: none;
  width: 34px;
  height: 34px;
  overflow: hidden;
  border: 1px solid rgb(var(--c-line));
  border-radius: 9px;
  background: #fff;
}
.mg-delete-thumb img { width: 100%; height: 100%; object-fit: contain; padding: 3px; }
.mg-delete-name { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11.5px; font-weight: 800; color: rgb(var(--c-ink)); }
.mg-delete-meta { display: block; margin-top: 1px; font-size: 9.5px; font-weight: 600; color: rgb(var(--c-muted)); }
.mg-delete-warning {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 9px;
  color: rgb(var(--c-coral));
  font-size: 10.5px;
  font-weight: 800;
}
</style>
