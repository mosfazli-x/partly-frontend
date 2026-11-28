<script setup lang="ts">
const { api, add, message } = useMarketplace()
const { vehicle, load: loadVehicle } = useVehicle()
const { vehicleOpen } = useUi()
const route = useRoute()
const router = useRouter()

const makeList = ref<any[]>([])
const categoryList = ref<any[]>([])
const makeId = ref(String(route.query.makeId || ''))
const modelId = ref(String(route.query.modelId || ''))
const year = ref(String(route.query.year || ''))
const category = ref(String(route.query.category || ''))
const query = ref(String(route.query.q || ''))
const min = ref(String(route.query.min || ''))
const max = ref(String(route.query.max || ''))
const available = ref(route.query.available === 'true')
const deals = ref(route.query.deals === 'true')
const SORT_OPTIONS = ['best-selling', 'newest', 'price-asc', 'price-desc', 'discount'] as const
const sort = ref<string>(SORT_OPTIONS.includes(String(route.query.sort) as any) ? String(route.query.sort) : 'newest')
const page = ref(Math.max(1, Number(route.query.page) || 1))

const products = ref<any[]>([])
const total = ref(0)
const pages = ref(0)
const busy = ref(true)
const error = ref('')
const notice = ref('')
const vehicleBusy = ref(true)
const filtersOpen = ref(false)
let request = 0
let mounted = false
let writtenQuery = ''

const makes = computed(() => makeList.value.filter((make: any) => (make.models || []).length))
const models = computed((): any[] => makeList.value.find((make: any) => make.id === makeId.value)?.models || [])
const selectedModel = computed((): any => models.value.find((model: any) => model.id === modelId.value) || null)
const selectedMake = computed((): any => makes.value.find((make: any) => make.id === makeId.value) || null)
const categoryTree = computed(() => filterCategoryTreeByEquipment(categoryList.value as any, 'CAR') as any[])
const flatCategories = computed(() => flattenCategoryTree(categoryTree.value as any) as any[])

function yearRange(value: string | null | undefined) {
  const match = String(value || '').trim().match(/^(\d{4})(?:\s*[-–—]\s*(\d{4}))?$/)
  if (!match) return null
  const from = Number(match[1]); const to = Number(match[2] ?? match[1])
  return from >= 1886 && to <= 2100 && from <= to ? { from, to } : null
}
const knownYears = computed(() => {
  const ranges = (selectedModel.value?.variants || []).map((variant: any) => yearRange(variant.years)).filter(Boolean) as { from: number; to: number }[]
  if (!ranges.length) return []
  const years = new Set<number>()
  for (const range of ranges) for (let value = range.from; value <= range.to; value++) years.add(value)
  return [...years].sort((a, b) => b - a)
})

const activeCategory = computed(() => flatCategories.value.find((item: any) => item.slug === category.value) || null)
const pageTitle = computed(() => {
  if (activeCategory.value) return activeCategory.value.name
  if (query.value.trim()) return `نتایج جستجو برای «${query.value.trim()}»`
  if (selectedMake.value) return `قطعات ${selectedMake.value.faName || selectedMake.value.name}`
  return 'همه محصولات'
})
const vehicleLabel = computed(() => [selectedMake.value?.faName || selectedMake.value?.name, selectedModel.value?.faName || selectedModel.value?.name, year.value ? `سال ${Number(year.value).toLocaleString('fa-IR', { useGrouping: false })}` : ''].filter(Boolean).join(' · '))
const activeFilters = computed(() => {
  const chips: { key: string; label: string }[] = []
  if (activeCategory.value) chips.push({ key: 'category', label: activeCategory.value.name })
  if (selectedMake.value) chips.push({ key: 'make', label: selectedMake.value.faName || selectedMake.value.name })
  if (selectedModel.value) chips.push({ key: 'model', label: selectedModel.value.faName || selectedModel.value.name })
  if (year.value) chips.push({ key: 'year', label: `سال ${Number(year.value).toLocaleString('fa-IR', { useGrouping: false })}` })
  if (min.value || max.value) chips.push({ key: 'price', label: `${min.value ? Number(min.value).toLocaleString('fa-IR') : '۰'} تا ${max.value ? Number(max.value).toLocaleString('fa-IR') : 'بی‌نهایت'} تومان` })
  if (available.value) chips.push({ key: 'available', label: 'فقط موجود' })
  if (deals.value) chips.push({ key: 'deals', label: 'فقط تخفیف‌دار' })
  if (query.value.trim()) chips.push({ key: 'query', label: `«${query.value.trim()}»` })
  return chips
})

async function loadVehicles() {
  vehicleBusy.value = true
  try {
    const [vehicles, allCategories] = await Promise.all([api('/api/vehicles?type=CAR'), api('/api/categories')])
    makeList.value = Array.isArray(vehicles) ? vehicles : []
    categoryList.value = Array.isArray(allCategories) ? allCategories : []
  } catch { /* filters stay empty; the grid still works */ } finally { vehicleBusy.value = false }
}

function queryParams() {
  return {
    ...(sort.value !== 'newest' && { sort: sort.value }),
    ...(page.value > 1 && { page: String(page.value) }),
    ...(makeId.value && { makeId: makeId.value }),
    ...(modelId.value && { modelId: modelId.value }),
    ...(year.value && { year: year.value }),
    ...(category.value && { category: category.value }),
    ...(min.value && { min: min.value }),
    ...(max.value && { max: max.value }),
    ...(available.value && { available: 'true' }),
    ...(deals.value && { deals: 'true' }),
    ...(query.value.trim() && { q: query.value.trim() }),
  } as Record<string, string>
}
function queryKey(value: Record<string, unknown>) {
  return JSON.stringify(Object.entries(value).filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => [k, String(v)]).sort(([a], [b]) => a.localeCompare(b)))
}
async function syncUrl() {
  const params = queryParams()
  writtenQuery = queryKey(params)
  if (queryKey(route.query) !== writtenQuery) await router.replace({ query: params })
}

async function load(reset = false) {
  if (reset) page.value = 1
  const current = ++request
  busy.value = true
  error.value = ''
  notice.value = ''
  try {
    await syncUrl()
    if (current !== request) return
    const params = new URLSearchParams({ vehicleType: 'CAR', limit: '12', sort: sort.value, page: String(page.value) })
    for (const [key, value] of Object.entries(queryParams())) if (key !== 'sort' && key !== 'page') params.set(key, value)
    const result: any = await api(`/api/products?${params}`)
    if (current !== request) return
    products.value = result.products || []
    total.value = result.total || 0
    pages.value = result.pages || 0
  } catch (e) {
    if (current === request) { error.value = message(e); products.value = []; total.value = 0; pages.value = 0 }
  } finally {
    if (current === request) busy.value = false
  }
}

function clearAll() {
  category.value = ''; makeId.value = ''; modelId.value = ''; year.value = ''; query.value = ''
  min.value = ''; max.value = ''; available.value = false; deals.value = false
  load(true)
}
function clearFilter(key: string) {
  if (key === 'category') category.value = ''
  if (key === 'make') { makeId.value = ''; modelId.value = ''; year.value = '' }
  if (key === 'model') { modelId.value = ''; year.value = '' }
  if (key === 'year') year.value = ''
  if (key === 'price') { min.value = ''; max.value = '' }
  if (key === 'available') available.value = false
  if (key === 'deals') deals.value = false
  if (key === 'query') query.value = ''
  load(true)
}
function applySort(value: string) { sort.value = value; load(true) }
function goToPage(next: number) {
  if (next < 1 || next > pages.value) return
  page.value = next
  load()
  requestAnimationFrame(() => document.getElementById('product-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
}
function addItem(product: any) {
  if (!product.stock) return
  add(product)
  notice.value = `«${product.name}» به سبد خرید اضافه شد.`
}
const pageNumbers = computed(() => {
  const list: (number | '…')[] = []
  const last = pages.value
  for (let i = 1; i <= last; i++) {
    if (i === 1 || i === last || Math.abs(i - page.value) <= 1) list.push(i)
    else if (list[list.length - 1] !== '…') list.push('…')
  }
  return list
})

watch(() => route.query, (params) => {
  if (!mounted || queryKey(params) === writtenQuery) return
  makeId.value = String(params.makeId || '')
  modelId.value = String(params.modelId || '')
  year.value = String(params.year || '')
  category.value = String(params.category || '')
  query.value = String(params.q || '')
  min.value = String(params.min || '')
  max.value = String(params.max || '')
  available.value = params.available === 'true'
  deals.value = params.deals === 'true'
  sort.value = SORT_OPTIONS.includes(String(params.sort) as any) ? String(params.sort) : 'newest'
  page.value = Math.max(1, Math.floor(Number(params.page) || 1))
  load()
})
onMounted(async () => { loadVehicle(); await loadVehicles(); await load(); mounted = true })

useHead({
  title: 'خرید قطعات خودرو | پارتلی',
  meta: [{ name: 'description', content: 'فهرست قطعات و لوازم یدکی خودرو پارتلی با فیلتر برند خودرو، مدل، سال ساخت، دسته‌بندی و قیمت.' }],
})
</script>

<template>
  <div class="min-h-[70vh] pb-8">
    <!-- page head -->
    <div class="border-b border-ui-line bg-white/60">
      <div class="mx-auto max-w-shell px-4 py-3 sm:px-6 lg:py-4">
        <nav class="flex flex-wrap items-center gap-1 text-[11.5px] font-semibold text-ui-muted" aria-label="مسیر صفحه">
          <NuxtLink to="/" class="hover:text-ui-teal-deep">خانه</NuxtLink>
          <span class="text-ui-subtle">/</span>
          <NuxtLink to="/brands" class="hover:text-ui-teal-deep">فروشگاه</NuxtLink>
          <template v-if="activeCategory?.path?.length">
            <span class="text-ui-subtle">/</span>
            <span class="text-ui-ink">{{ activeCategory.name }}</span>
          </template>
          <template v-else-if="query">
            <span class="text-ui-subtle">/</span>
            <span class="text-ui-ink">جستجو</span>
          </template>
        </nav>
        <div class="mt-1.5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h1 class="text-[19px] font-black text-ui-ink sm:text-[23px]">{{ pageTitle }}</h1>
            <p class="mt-1 text-[11.5px] font-semibold text-ui-muted" aria-live="polite">
              <template v-if="busy">در حال دریافت کالاها…</template>
              <template v-else>{{ total.toLocaleString('fa-IR') }} کالا در این فهرست</template>
            </p>
          </div>
          <button type="button" class="hidden items-center gap-1.5 rounded-xl px-3 py-2 text-[12px] font-bold transition-colors lg:flex" :class="vehicle ? 'bg-ui-teal-soft text-ui-teal-deep hover:bg-ui-teal hover:text-white' : 'border border-ui-line bg-white text-ui-ink hover:border-ui-teal'" @click="vehicleOpen = true">
            <UiIcon name="car" :size="16" />
            {{ vehicle ? vehicleLabel : 'خودروی من را انتخاب کن' }}
          </button>
        </div>
      </div>
    </div>

    <div class="mx-auto max-w-shell px-4 pt-3 sm:px-6">
      <!-- toolbar -->
      <div class="mb-2.5 flex flex-wrap items-center gap-2">
        <form class="relative min-w-0 flex-1" role="search" @submit.prevent="load(true)">
          <span class="pointer-events-none absolute inset-y-0 start-3 grid place-items-center text-ui-muted"><UiIcon name="search" :size="17" /></span>
          <input v-model="query" type="search" class="field h-11 ps-10" placeholder="جستجو در این فهرست: نام قطعه، کد فنی یا خودرو…" aria-label="جستجو در فهرست کالاها">
        </form>
        <button type="button" class="btn-outline h-11 shrink-0 lg:hidden" @click="filtersOpen = true">
          <UiIcon name="filter" :size="17" />
          فیلترها
          <span v-if="activeFilters.length" class="grid h-5 min-w-[20px] place-items-center rounded-full bg-ui-orange px-1 text-[10px] font-black text-white">{{ activeFilters.length.toLocaleString('fa-IR') }}</span>
        </button>
        <div class="hidden items-center gap-1 lg:flex">
          <span class="me-1 text-[11.5px] font-bold text-ui-muted">مرتب‌سازی:</span>
          <button v-for="option in [{ key: 'best-selling', label: 'پرفروش‌ترین' }, { key: 'newest', label: 'جدیدترین' }, { key: 'price-asc', label: 'ارزان‌ترین' }, { key: 'price-desc', label: 'گران‌ترین' }, { key: 'discount', label: 'بیشترین تخفیف' }]" :key="option.key" type="button" class="chip h-8" :class="sort === option.key ? 'chip-active' : ''" @click="applySort(option.key)">{{ option.label }}</button>
        </div>
      </div>

      <!-- mobile sort -->
      <label class="mb-2 flex h-10 items-center gap-2 rounded-xl border border-ui-line bg-white px-3 lg:hidden">
        <UiIcon name="sliders" :size="16" class="shrink-0 text-ui-teal" />
        <span class="shrink-0 text-[11px] font-bold text-ui-muted">مرتب‌سازی:</span>
        <select :value="sort" class="min-w-0 flex-1 bg-transparent text-[12px] font-extrabold text-ui-ink outline-none" aria-label="مرتب‌سازی محصولات" @change="applySort(($event.target as HTMLSelectElement).value)">
          <option value="best-selling">پرفروش‌ترین</option>
          <option value="newest">جدیدترین</option>
          <option value="price-asc">ارزان‌ترین</option>
          <option value="price-desc">گران‌ترین</option>
          <option value="discount">بیشترین تخفیف</option>
        </select>
      </label>
      <!-- active filters -->
      <ul v-if="activeFilters.length" class="mb-3 flex flex-wrap items-center gap-1.5" aria-label="فیلترهای فعال">
        <li v-for="filter in activeFilters" :key="filter.key">
          <button type="button" class="chip h-7 border-ui-teal-soft bg-ui-teal-wash text-ui-teal-deep" :aria-label="`حذف فیلتر ${filter.label}`" @click="clearFilter(filter.key)">
            {{ filter.label }}
            <UiIcon name="close" :size="12" :stroke="2.6" />
          </button>
        </li>
        <li><button type="button" class="text-[11.5px] font-bold text-ui-orange-text hover:underline" @click="clearAll">حذف همه</button></li>
      </ul>

      <div class="grid gap-3 lg:grid-cols-[268px_minmax(0,1fr)]">
        <!-- results -->
        <div id="product-results" class="lg:col-start-2" :aria-busy="busy">
          <div v-if="notice" class="alert-success mb-3 flex items-center justify-between gap-2" role="status">
            <span>{{ notice }}</span>
            <NuxtLink to="/cart" class="shrink-0 font-black underline">مشاهده سبد</NuxtLink>
          </div>
          <div v-if="error" class="alert-error mb-3" role="alert">
            {{ error }}
            <button type="button" class="ms-2 font-black underline" @click="load()">تلاش دوباره</button>
          </div>

          <ul v-if="busy" class="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-4" aria-hidden="true">
            <li v-for="index in 8" :key="index" class="rounded-[18px] border border-ui-line bg-white p-2">
              <span class="skel aspect-square w-full" />
              <span class="skel mt-2 h-3 w-4/5" />
              <span class="skel mt-1.5 h-3 w-3/5" />
              <span class="skel mt-3 h-5 w-1/2" />
            </li>
          </ul>

          <ul v-else-if="products.length" class="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-4">
            <li v-for="product in products" :key="product.id">
              <ProductCard :product="product" @add="addItem" />
            </li>
          </ul>

          <div v-else-if="!error" class="empty-state">
            <UiIcon name="package" :size="40" :stroke="1.3" class="text-ui-subtle" />
            <strong class="text-[14px] text-ui-ink">{{ activeFilters.length ? 'کالایی با این فیلترها پیدا نشد.' : 'هنوز کالایی در این فهرست ثبت نشده است.' }}</strong>
            <p>{{ activeFilters.length ? 'فیلترها را تغییر دهید یا قطعه را با نام دیگری جستجو کنید.' : 'به‌زودی قطعات خودرو در پارتلی ارائه می‌شود.' }}</p>
            <button v-if="activeFilters.length" type="button" class="btn-soft btn-sm" @click="clearAll">نمایش همه کالاها</button>
          </div>

          <nav v-if="pages > 1 && !busy" class="mt-5 flex items-center justify-center gap-1.5" aria-label="صفحه‌بندی">
            <button type="button" class="grid h-9 w-9 place-items-center rounded-xl border border-ui-line bg-white text-ui-ink transition-colors hover:border-ui-teal disabled:opacity-40" :disabled="page <= 1" aria-label="صفحه قبل" @click="goToPage(page - 1)">
              <UiIcon name="chevron-end" :size="16" />
            </button>
            <template v-for="(value, index) in pageNumbers" :key="index">
              <span v-if="value === '…'" class="px-1 text-ui-subtle">…</span>
              <button
                v-else
                type="button"
                class="grid h-9 min-w-9 place-items-center rounded-xl border px-2 text-[12.5px] font-bold transition-colors"
                :class="value === page ? 'border-ui-teal bg-ui-teal text-white' : 'border-ui-line bg-white text-ui-ink hover:border-ui-teal'"
                :aria-current="value === page ? 'page' : undefined"
                @click="goToPage(Number(value))"
              >{{ Number(value).toLocaleString('fa-IR') }}</button>
            </template>
            <button type="button" class="grid h-9 w-9 place-items-center rounded-xl border border-ui-line bg-white text-ui-ink transition-colors hover:border-ui-teal disabled:opacity-40" :disabled="page >= pages" aria-label="صفحه بعد" @click="goToPage(page + 1)">
              <UiIcon name="chevron-start" :size="16" />
            </button>
          </nav>
        </div>

        <!-- sidebar -->
        <aside class="hidden lg:col-start-1 lg:row-start-1 lg:block" aria-label="فیلترها">
          <div class="sticky top-[168px]">
            <ProductFilters
              v-model:category="category"
              v-model:make-id="makeId"
              v-model:model-id="modelId"
              v-model:year="year"
              v-model:min="min"
              v-model:max="max"
              v-model:available="available"
              v-model:deals="deals"
              :categories="categoryTree"
              :makes="makes"
              :models="models"
              :years="knownYears"
              :busy="vehicleBusy"
              :total="total"
              @change="load(true)"
              @clear="clearAll"
            />
          </div>
        </aside>
      </div>
    </div>

    <!-- mobile filter sheet -->
    <UiModal :open="filtersOpen" labelled-by="mobile-filters-title" @close="filtersOpen = false">
      <div class="flex items-center justify-between border-b border-ui-hair px-4 py-3">
        <h2 id="mobile-filters-title" class="text-[15px] font-black text-ui-ink">فیلترها</h2>
        <div class="flex items-center gap-2">
          <button type="button" class="text-[11.5px] font-bold text-ui-orange-text" @click="clearAll">حذف همه</button>
          <button type="button" class="btn-icon h-9 w-9" aria-label="بستن" @click="filtersOpen = false"><UiIcon name="close" :size="18" /></button>
        </div>
      </div>
      <div class="max-h-[68dvh] overflow-y-auto p-3">
        <ProductFilters
          v-model:category="category"
          v-model:make-id="makeId"
          v-model:model-id="modelId"
          v-model:year="year"
          v-model:min="min"
          v-model:max="max"
          v-model:available="available"
          v-model:deals="deals"
          :categories="categoryTree"
          :makes="makes"
          :models="models"
          :years="knownYears"
          :busy="vehicleBusy"
          :total="total"
          @change="load(true)"
          @clear="clearAll"
        />
      </div>
      <div class="border-t border-ui-hair p-3">
        <button type="button" class="btn-teal h-11 w-full" @click="filtersOpen = false">نمایش {{ total.toLocaleString('fa-IR') }} کالا</button>
      </div>
    </UiModal>
  </div>
</template>
