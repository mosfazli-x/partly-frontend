<script setup lang="ts">
const { api, add, message } = useMarketplace()
const products = ref<any[]>([])
const page = ref(1)
const total = ref(0)
const pages = ref(0)
const busy = ref(true)
const error = ref('')
const notice = ref('')
const minDiscount = ref(0)
const tiers = [
  { value: 0, label: 'همه' },
  { value: 10, label: '۱۰٪ و بیشتر' },
  { value: 20, label: '۲۰٪ و بیشتر' },
  { value: 30, label: '۳۰٪ و بیشتر' },
]

async function load(reset = false) {
  if (reset) page.value = 1
  busy.value = true
  error.value = ''
  try {
    const result: any = await api(`/api/products?deals=true&sort=discount&limit=24&page=${page.value}`)
    products.value = result.products || []
    total.value = result.total
    pages.value = result.pages
  } catch (e) { error.value = message(e); products.value = [] } finally { busy.value = false }
}
function addItem(product: any) { add(product); notice.value = `«${product.name}» به سبد خرید اضافه شد.` }
const filtered = computed(() => minDiscount.value ? products.value.filter(p => discountPercent(p.compareAt, p.price) >= minDiscount.value) : products.value)

/* countdown to midnight, client-only so SSR markup stays stable */
const remaining = ref({ hours: 0, minutes: 0, seconds: 0 })
let ticker: ReturnType<typeof setInterval> | undefined
function tick() {
  const end = new Date(); end.setHours(23, 59, 59, 999)
  const diff = Math.max(0, end.getTime() - Date.now())
  remaining.value = { hours: Math.floor(diff / 3_600_000), minutes: Math.floor((diff % 3_600_000) / 60_000), seconds: Math.floor((diff % 60_000) / 1000) }
}
onMounted(() => { load(); tick(); ticker = setInterval(tick, 1000) })
onBeforeUnmount(() => { if (ticker) clearInterval(ticker) })
const two = (value: number) => value.toLocaleString('fa-IR', { minimumIntegerDigits: 2, useGrouping: false })

function goToPage(next: number) {
  if (next < 1 || next > pages.value) return
  page.value = next
  load()
  window.scrollTo({ top: 320, behavior: 'smooth' })
}
useHead({ title: 'پیشنهادهای شگفت‌انگیز | پارتلی' })
</script>

<template>
  <div class="bg-ui-night pb-10 text-white">
    <!-- hero -->
    <section class="relative overflow-hidden">
      <div class="absolute inset-0" aria-hidden="true">
        <span class="absolute left-[12%] top-10 h-2 w-2 rounded-full bg-ui-amber/70" />
        <span class="absolute left-[22%] top-24 h-1.5 w-1.5 rounded-full bg-ui-orange/70" />
        <span class="absolute right-[8%] top-16 h-1.5 w-1.5 rounded-full bg-ui-teal-soft/60" />
      </div>

      <div class="relative mx-auto max-w-shell px-4 pt-5 sm:px-6">
        <nav class="flex items-center gap-1 text-[11.5px] font-semibold text-white/55" aria-label="مسیر صفحه">
          <NuxtLink to="/" class="hover:text-white">خانه</NuxtLink>
          <span>/</span>
          <span class="text-white">پیشنهادهای شگفت‌انگیز</span>
        </nav>

        <div class="grid items-center gap-4 py-6 lg:grid-cols-[1fr_320px] lg:py-10">
          <div class="order-2 lg:order-1">
            <span class="inline-flex items-center gap-1.5 rounded-full bg-ui-amber/15 px-3 py-1.5 text-[11.5px] font-extrabold text-ui-amber">
              <UiIcon name="bolt" :size="14" />
              تا پایان موجودی
            </span>
            <h1 class="mt-3 text-[26px] font-black leading-[1.45] sm:text-[34px] lg:text-[42px] lg:leading-[1.35]">
              پیشنهادهای <span class="text-ui-amber">شگفت‌انگیز</span> پارتلی
            </h1>
            <p class="mt-2 max-w-[520px] text-[12.5px] leading-7 text-white/70 sm:text-[13.5px]">
              قطعات پرفروش با تخفیف ویژه؛ موجودی محدود است و قیمت‌ها تا پایان امروز معتبر می‌مانند.
            </p>

            <div class="mt-4 flex flex-wrap items-center gap-2">
              <span class="text-[11.5px] font-bold text-white/60">تا پایان تخفیف:</span>
              <ClientOnly>
                <div class="flex items-center gap-1">
                  <span class="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-[13px] font-black tabular-nums">{{ two(remaining.hours) }}</span>
                  <span class="text-white/40">:</span>
                  <span class="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-[13px] font-black tabular-nums">{{ two(remaining.minutes) }}</span>
                  <span class="text-white/40">:</span>
                  <span class="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-[13px] font-black tabular-nums">{{ two(remaining.seconds) }}</span>
                </div>
                <template #fallback><div class="h-10 w-[124px] rounded-xl bg-white/10" /></template>
              </ClientOnly>
              <span class="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-white/70">{{ total.toLocaleString('fa-IR') }} کالای تخفیف‌دار</span>
            </div>
          </div>

          <div class="order-1 flex justify-center lg:order-2">
            <div class="relative grid h-[170px] w-[170px] place-items-center rounded-[40px] bg-gradient-to-b from-ui-orange to-ui-orange-deep shadow-[0_30px_60px_-30px_rgba(242,106,27,.9)] lg:h-[220px] lg:w-[220px]">
              <UiIcon name="gift" :size="86" :stroke="1.4" class="text-white/95 animate-ui-float" />
              <span class="absolute -bottom-2 rounded-full bg-ui-amber px-3 py-1 text-[11px] font-black text-ui-night">ورود و باز کردن جعبه</span>
            </div>
          </div>
        </div>

        <div class="mb-4 flex flex-wrap items-center gap-1.5 rounded-2xl bg-white/5 p-2">
          <span class="px-1 text-[11.5px] font-bold text-white/60">میزان تخفیف:</span>
          <button
            v-for="tier in tiers"
            :key="tier.value"
            type="button"
            class="h-8 rounded-lg px-3 text-[12px] font-extrabold transition-colors"
            :class="minDiscount === tier.value ? 'bg-ui-amber text-ui-night' : 'text-white/70 hover:bg-white/10 hover:text-white'"
            @click="minDiscount = tier.value"
          >{{ tier.label }}</button>
        </div>
      </div>
    </section>

    <!-- grid -->
    <div class="mx-auto max-w-shell px-4 sm:px-6">
      <div v-if="notice" class="mb-3 flex items-center justify-between gap-2 rounded-xl bg-ui-teal px-3 py-2 text-[12px] font-bold text-white" role="status">
        <span>{{ notice }}</span>
        <NuxtLink to="/cart" class="shrink-0 underline">مشاهده سبد</NuxtLink>
      </div>
      <div v-if="error" class="mb-3 rounded-xl bg-ui-coral/20 px-3 py-2 text-[12px] font-bold text-ui-coral" role="alert">
        {{ error }}
        <button type="button" class="ms-2 underline" @click="load()">تلاش دوباره</button>
      </div>

      <ul v-if="busy" class="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5" aria-hidden="true">
        <li v-for="index in 10" :key="index" class="rounded-[18px] border border-white/10 bg-white/5 p-2">
          <span class="skel aspect-square w-full opacity-20" />
          <span class="skel mt-2 h-3 w-4/5 opacity-20" />
          <span class="skel mt-3 h-5 w-1/2 opacity-20" />
        </li>
      </ul>

      <template v-else-if="filtered.length">
        <ul class="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          <li v-for="product in filtered" :key="product.id">
            <ProductCard :product="product" @add="addItem" />
          </li>
        </ul>

        <nav v-if="pages > 1" class="mt-5 flex items-center justify-center gap-1.5" aria-label="صفحه‌بندی">
          <button type="button" class="grid h-9 w-9 place-items-center rounded-xl border border-white/15 text-white transition-colors hover:bg-white/10 disabled:opacity-40" :disabled="page <= 1" aria-label="صفحه قبل" @click="goToPage(page - 1)">
            <UiIcon name="chevron-end" :size="16" />
          </button>
          <span class="px-2 text-[12px] font-bold text-white/70">صفحه {{ page.toLocaleString('fa-IR') }} از {{ pages.toLocaleString('fa-IR') }}</span>
          <button type="button" class="grid h-9 w-9 place-items-center rounded-xl border border-white/15 text-white transition-colors hover:bg-white/10 disabled:opacity-40" :disabled="page >= pages" aria-label="صفحه بعد" @click="goToPage(page + 1)">
            <UiIcon name="chevron-start" :size="16" />
          </button>
        </nav>
      </template>

      <div v-else class="rounded-[22px] border border-dashed border-white/15 px-6 py-16 text-center">
        <UiIcon name="gift" :size="44" :stroke="1.3" class="mx-auto text-white/40" />
        <p class="mt-3 text-[14px] font-black text-white">در حال حاضر پیشنهاد فعالی وجود ندارد</p>
        <p class="mt-1 text-[12px] text-white/60">تخفیف‌های جدید در همین صفحه منتشر می‌شود.</p>
        <NuxtLink to="/brands" class="btn-white btn-md mt-4">مشاهده همه محصولات</NuxtLink>
      </div>
    </div>
  </div>
</template>
