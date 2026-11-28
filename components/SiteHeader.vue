<script setup lang="ts">
const { api, cart, user } = useMarketplace()
const { vehicle, load, label } = useVehicle()
const route = useRoute()

const megaOpen = useState<boolean>('ui-mega-open', () => false)
const vehicleOpen = useState<boolean>('ui-vehicle-open', () => false)
const mobileMenuOpen = useState<boolean>('ui-mobile-menu-open', () => false)
const scrolled = ref(false)

const { data: categories } = await useAsyncData('nav-categories', () => api<any[]>('/api/categories').catch(() => []))
const roots = computed(() => (categories.value || []).filter((c: any) => c?.slug && !c.hideInNav).slice(0, 6))

const count = computed(() => cart.value.reduce((sum, item) => sum + Number(item.quantity || 0), 0))
const accountPath = computed(() => user.value?.role === 'ADMIN' ? '/admin' : user.value?.role === 'VENDOR' ? '/vendor' : user.value ? '/account' : '/login')
const accountLabel = computed(() => user.value ? (user.value.name || 'حساب من') : 'ورود | ثبت‌نام')

/* ---------- search ---------- */
const term = ref(typeof route.query.q === 'string' ? route.query.q : '')
const focused = ref(false)
const searching = ref(false)
const results = ref<any[]>([])
let timer: ReturnType<typeof setTimeout> | undefined

watch(term, (value) => {
  clearTimeout(timer)
  const q = value.trim()
  if (q.length < 2) { results.value = []; searching.value = false; return }
  searching.value = true
  timer = setTimeout(async () => {
    try {
      const data: any = await api('/api/products', { query: { q, limit: 5 } })
      results.value = data?.products || []
    } catch { results.value = [] } finally { searching.value = false }
  }, 260)
})

const showSuggest = computed(() => focused.value && term.value.trim().length >= 2)

function closeSuggest() {
  window.setTimeout(() => (focused.value = false), 160)
}

async function submitSearch() {
  const q = term.value.trim()
  focused.value = false
  await navigateTo({ path: '/brands', query: q ? { q } : {} })
}

function onScroll() { scrolled.value = window.scrollY > 8 }

function loadVehicle() { load() }

onMounted(() => {
  loadVehicle()
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
})
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))

watch(() => route.fullPath, () => {
  megaOpen.value = false
  mobileMenuOpen.value = false
  vehicleOpen.value = false
  focused.value = false
})
</script>

<template>
  <div class="site-top">
    <!-- announcement -->
    <div class="bg-ui-ink text-ui-teal-soft">
      <div class="mx-auto flex max-w-shell flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2 text-[11.5px] sm:px-6 lg:text-[12.5px]">
        <ul class="flex min-w-0 flex-wrap items-center gap-x-2 text-[11px] sm:text-[12.5px]">
          <li v-for="(item, index) in ANNOUNCEMENTS" :key="item" class="flex items-center gap-2">
            <span v-if="index" aria-hidden="true" class="text-ui-teal-soft/50">•</span>
            <span class="whitespace-nowrap">{{ item }}</span>
          </li>
        </ul>
        <NuxtLink to="/contact" class="hidden font-extrabold text-white transition-colors hover:text-ui-amber sm:inline-flex">
          تماس با پشتیبانی
        </NuxtLink>
      </div>
    </div>

    <!-- desktop header -->
    <header class="sticky top-0 z-40 hidden border-b border-ui-line bg-white lg:block" :class="scrolled ? 'shadow-rail' : ''">
      <div class="mx-auto flex max-w-shell items-center gap-4 px-6 py-3.5">
        <SiteLogo />

        <form class="relative min-w-0 flex-1" role="search" @submit.prevent="submitSearch">
          <div class="flex h-12 min-w-0 items-center gap-2 rounded-[14px] border border-ui-line bg-ui-bg px-3 transition-colors focus-within:border-ui-teal focus-within:bg-white">
            <UiIcon name="search" :size="18" class="text-ui-muted" />
            <label for="site-search" class="sr-only">جستجو</label>
            <input
              id="site-search"
              v-model="term"
              type="search"
              autocomplete="off"
              placeholder="نام قطعه، کد فنی یا مدل خودرو را جستجو کنید"
              class="min-w-0 flex-1 appearance-none border-0 bg-transparent text-sm text-ui-ink outline-none placeholder:text-ui-muted [&::-webkit-search-cancel-button]:hidden"
              role="combobox"
              :aria-expanded="showSuggest"
              aria-controls="search-suggestions"
              aria-autocomplete="list"
              @focus="focused = true"
              @blur="closeSuggest"
            >
          </div>

          <div
            v-if="showSuggest"
            id="search-suggestions"
            class="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-ui-line bg-white shadow-lift animate-ui-fade"
            role="listbox"
          >
            <p v-if="searching" class="px-4 py-3 text-[12.5px] font-semibold text-ui-muted">در حال جستجو…</p>
            <template v-else-if="results.length">
              <NuxtLink
                v-for="product in results"
                :key="product.id"
                :to="`/products/${product.slug}`"
                class="flex items-center gap-3 border-b border-ui-hair px-3 py-2.5 transition-colors last:border-0 hover:bg-ui-teal-wash"
                role="option"
              >
                <img :src="product.image" :alt="product.name" class="h-11 w-11 rounded-lg border border-ui-hair object-contain" loading="lazy">
                <span class="min-w-0 flex-1">
                  <span class="block truncate text-[12.5px] font-bold text-ui-ink">{{ product.name }}</span>
                  <span class="mt-0.5 block text-[11px] font-semibold text-ui-muted">{{ product.brand || 'پارتلی' }}</span>
                </span>
                <span class="shrink-0 text-[12px] font-black text-ui-ink">{{ formatTomanFull(product.price) }}<span class="ms-0.5 text-[10px] font-semibold text-ui-muted">تومان</span></span>
              </NuxtLink>
              <button type="button" class="flex w-full items-center justify-center gap-1 bg-ui-bg py-2.5 text-[12px] font-extrabold text-ui-teal-deep hover:bg-ui-teal-wash" @click="submitSearch">
                همه نتایج «{{ term.trim() }}»
                <UiIcon name="chevron-start" :size="14" />
              </button>
            </template>
            <p v-else class="px-4 py-4 text-center text-[12.5px] font-semibold text-ui-muted">
              موردی پیدا نشد. نام قطعه یا خودرو را ساده‌تر بنویسید.
            </p>
          </div>
        </form>

        <button
          type="button"
          class="btn-soft h-12 max-w-[220px] shrink-0 px-4"
          :class="vehicle ? 'bg-ui-teal text-white hover:bg-ui-teal-deep' : ''"
          :title="vehicle ? `خودروی من: ${label}` : 'انتخاب خودرو برای یافتن قطعات سازگار'"
          @click="vehicleOpen = true"
        >
          <UiIcon name="car" :size="19" />
          <span class="truncate">{{ label }}</span>
        </button>

        <NuxtLink :to="accountPath" class="btn-outline h-12 shrink-0 px-[18px]">
          <UiIcon name="user" :size="18" />
          <span class="max-w-[130px] truncate">{{ accountLabel }}</span>
        </NuxtLink>

        <NuxtLink to="/cart" class="btn-teal h-12 shrink-0 px-[18px]" :aria-label="`سبد خرید، ${count.toLocaleString('fa-IR')} کالا`">
          <UiIcon name="cart" :size="20" />
          سبد خرید
          <span class="grid h-6 min-w-[24px] place-items-center rounded-full bg-white px-1.5 text-[13px] font-black text-ui-teal-deep">{{ count.toLocaleString('fa-IR') }}</span>
        </NuxtLink>
      </div>

      <nav class="mx-auto flex max-w-shell gap-0.5 overflow-x-auto px-6 pb-2 no-scrollbar" aria-label="منوی اصلی">
        <button type="button" class="nav-link nav-link-active shrink-0" :aria-expanded="megaOpen" aria-haspopup="dialog" @click="megaOpen = true">
          <UiIcon name="grid" :size="16" /> همه دسته‌بندی‌ها
        </button>
        <NuxtLink v-for="(cat, index) in roots" :key="cat.id || cat.slug" :to="`/brands?category=${cat.slug}`" class="nav-link shrink-0" :class="index > 3 ? 'hidden xl:flex' : ''">{{ cat.name }}</NuxtLink>
        <NuxtLink to="/deals" class="nav-link ms-auto shrink-0 font-extrabold text-ui-orange-text hover:bg-ui-orange-wash hover:text-ui-orange-deep">
          <UiIcon name="bolt" :size="15" /> پیشنهادهای شگفت‌انگیز
        </NuxtLink>
        <NuxtLink to="/brands?sort=best-selling" class="nav-link shrink-0">پرفروش‌ترین‌ها</NuxtLink>
        <NuxtLink to="/support" class="nav-link shrink-0">راهنمای خرید</NuxtLink>
      </nav>
    </header>

    <!-- mobile header -->
    <header class="sticky top-0 z-40 border-b border-ui-line bg-white lg:hidden">
      <div class="flex items-center gap-2.5 px-4 pb-1 pt-3">
        <SiteLogo size="sm" />
        <span class="flex-1" />
        <button
          type="button"
          class="flex h-10 max-w-[52%] items-center gap-1.5 rounded-xl border-0 bg-ui-teal-soft px-3 text-[12px] font-extrabold text-ui-teal-deep"
          @click="vehicleOpen = true"
        >
          <UiIcon name="car" :size="16" />
          <span class="truncate">{{ label }}</span>
        </button>
        <button type="button" class="grid h-10 w-10 place-items-center rounded-xl bg-ui-bg text-ui-ink" aria-label="منو" @click="mobileMenuOpen = true">
          <UiIcon name="menu" :size="20" />
        </button>
      </div>
      <form class="px-4 pb-3 pt-2" role="search" @submit.prevent="submitSearch">
        <div class="flex h-11 min-w-0 items-center gap-2 rounded-[14px] border border-ui-line bg-ui-bg px-3 focus-within:border-ui-teal focus-within:bg-white">
          <UiIcon name="search" :size="17" class="text-ui-muted" />
          <input
            v-model="term"
            type="search"
            aria-label="جستجو"
            placeholder="نام قطعه، کد فنی یا مدل خودرو را جستجو کنید"
            class="min-w-0 flex-1 appearance-none border-0 bg-transparent text-[13px] outline-none placeholder:text-ui-muted [&::-webkit-search-cancel-button]:hidden"
          >
        </div>
      </form>
    </header>

    <CategoryMegaMenu :open="megaOpen" :categories="categories || []" @close="megaOpen = false" />
    <VehiclePickerDialog :open="vehicleOpen" @close="vehicleOpen = false" />

    <!-- mobile navigation sheet -->
    <UiModal :open="mobileMenuOpen" labelled-by="mobile-menu-title" @close="mobileMenuOpen = false">
      <div class="flex items-center justify-between border-b border-ui-hair px-5 py-4">
        <h2 id="mobile-menu-title" class="text-[16px] font-black text-ui-ink">منوی پارتلی</h2>
        <button type="button" class="btn-icon h-9 w-9" aria-label="بستن" @click="mobileMenuOpen = false"><UiIcon name="close" :size="18" /></button>
      </div>
      <nav class="max-h-[70dvh] overflow-y-auto px-5 py-4" aria-label="منوی موبایل">
        <p class="mb-2 text-[11.5px] font-extrabold text-ui-muted">دسته‌بندی‌ها</p>
        <div class="grid grid-cols-2 gap-2">
          <NuxtLink
            v-for="cat in roots"
            :key="cat.id || cat.slug"
            :to="`/brands?category=${cat.slug}`"
            class="flex items-center gap-2 rounded-xl border border-ui-line px-2.5 py-2"
          >
            <CategoryIcon :slug="cat.slug" :code="cat.code" size="sm" />
            <span class="min-w-0 flex-1 text-[12px] font-bold leading-5 text-ui-ink">{{ cat.name }}</span>
          </NuxtLink>
        </div>
        <p class="mb-2 mt-5 text-[11.5px] font-extrabold text-ui-muted">دسترسی سریع</p>
        <div class="grid gap-1">
          <NuxtLink to="/brands" class="flex items-center gap-2 rounded-xl px-2 py-2.5 text-[13.5px] font-bold text-ui-ink hover:bg-ui-bg"><UiIcon name="package" :size="18" class="text-ui-teal" /> همه محصولات</NuxtLink>
          <NuxtLink to="/deals" class="flex items-center gap-2 rounded-xl px-2 py-2.5 text-[13.5px] font-bold text-ui-orange-text hover:bg-ui-orange-wash"><UiIcon name="bolt" :size="18" /> پیشنهادهای شگفت‌انگیز</NuxtLink>
          <NuxtLink to="/brands?sort=best-selling" class="flex items-center gap-2 rounded-xl px-2 py-2.5 text-[13.5px] font-bold text-ui-ink hover:bg-ui-bg"><UiIcon name="trend-up" :size="18" class="text-ui-teal" /> پرفروش‌ترین‌ها</NuxtLink>
          <NuxtLink to="/support" class="flex items-center gap-2 rounded-xl px-2 py-2.5 text-[13.5px] font-bold text-ui-ink hover:bg-ui-bg"><UiIcon name="headset" :size="18" class="text-ui-teal" /> راهنمای خرید</NuxtLink>
          <NuxtLink to="/contact" class="flex items-center gap-2 rounded-xl px-2 py-2.5 text-[13.5px] font-bold text-ui-ink hover:bg-ui-bg"><UiIcon name="phone" :size="18" class="text-ui-teal" /> تماس با ما</NuxtLink>
          <NuxtLink :to="accountPath" class="flex items-center gap-2 rounded-xl px-2 py-2.5 text-[13.5px] font-bold text-ui-ink hover:bg-ui-bg"><UiIcon name="user" :size="18" class="text-ui-teal" /> {{ user ? 'حساب کاربری' : 'ورود و ثبت‌نام' }}</NuxtLink>
        </div>
      </nav>
    </UiModal>
  </div>
</template>
