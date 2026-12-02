<script setup lang="ts">
import { SITE, TRUST_POINTS } from '~/utils/site'
import { formatTomanFull, discountPercent } from '~/utils/price'
import { categoryEquipmentType } from '~/utils/categories'
import { carBrands } from '~/utils/carBrands'

/**
 * Storefront landing page.
 * The layout is intentionally editorial: one cinematic entry point, a functional
 * finder, then a rhythm of catalogue sections (categories, deals, best sellers,
 * process, new arrivals, brands) that alternate light and dark surfaces.
 */
const { api, add } = useMarketplace()
const { vehicle, load, label: vehicleLabel } = useVehicle()
const { vehicleOpen } = useUi()

const { data: home } = await useAsyncData('home-merchandising', () => api<any>('/api/home').catch(() => ({
  deals: [], bestSellers: [], newest: [], brands: [], categories: [],
})))

/* ---------------------------------------------------------------- catalogue */
const deals = computed<any[]>(() => home.value?.deals ?? [])
const rawBest = computed<any[]>(() => home.value?.bestSellers ?? [])
const rawNew = computed<any[]>(() => home.value?.newest ?? [])
// A fresh catalog has no sales history yet. In that state the spotlight becomes
// a curated selection and the separate "newest" rail is hidden to avoid repeating
// the exact same products twice on one page.
const hasSalesHistory = computed(() => rawBest.value.length > 0)
const bestSellers = computed(() => hasSalesHistory.value ? rawBest.value : rawNew.value.slice(0, 8))
const newest = computed(() => rawNew.value.length ? rawNew.value : deals.value.slice(0, 8))
const showNewest = computed(() => hasSalesHistory.value && newest.value.length > 0)
const bestTitle = computed(() => hasSalesHistory.value ? 'پرفروش‌ترین‌ها' : 'منتخب پلاک ۲')
const bestEyebrow = computed(() => hasSalesHistory.value ? 'انتخاب خریداران' : 'گلچین فروشگاه')
const bestSub = computed(() => hasSalesHistory.value
  ? 'قطعاتی که بیشترین سفارش را دارند و خریداران به آن‌ها اعتماد کرده‌اند.'
  : 'گزیده‌ای از کالاهای تازه و محبوب پلاک ۲ برای شروع خرید.')
const bestHref = computed(() => hasSalesHistory.value ? '/brands?sort=best-selling' : '/brands?sort=newest')

const allCategories = computed<any[]>(() => home.value?.categories ?? [])
const categoryTiles = computed(() => {
  const list = allCategories.value.filter(cat => Number(cat?.productCount ?? cat?.directProductCount ?? 0) > 0)
  // The listing surface is car-only, so motorcycle branches would lead to empty results.
  const cars = list.filter(cat => (cat?.equipmentType ?? categoryEquipmentType(cat?.code)) !== 'MOTORCYCLE')
  return (cars.length ? cars : list).slice(0, 8)
})
const categoryCount = (cat: any) => Number(cat?.productCount ?? cat?.directProductCount ?? 0)
const categoryHref = (cat: any) => `/brands?category=${encodeURIComponent(cat.slug)}`

const partsBrands = computed<any[]>(() => (home.value?.brands ?? []).slice(0, 12))
const featuredBrands = computed(() => {
  const order = ['pride', 'peugeot', 'samand', 'dena', 'tara', 'shahin', 'tiba', 'quick']
  const bySlug = new Map(carBrands.map(brand => [brand.slug, brand]))
  return order.flatMap(slug => {
    const brand = bySlug.get(slug)
    return brand ? [brand] : []
  })
})
const brandCount = carBrands.length

const featuredDeal = computed(() => {
  if (!deals.value.length) return null
  return [...deals.value].sort((a, b) => discountPercent(b.compareAt, b.price) - discountPercent(a.compareAt, a.price))[0]
})
const dealRail = computed(() => featuredDeal.value ? deals.value.filter(item => item.id !== featuredDeal.value!.id) : deals.value)

/* ---------------------------------------------------------------- finder */
const term = ref('')
function submitSearch() {
  const q = term.value.trim()
  navigateTo({ path: '/brands', query: q ? { q } : {} })
}
const vehicleHref = computed(() => {
  if (!vehicle.value) return '/brands'
  const params = new URLSearchParams()
  if (vehicle.value.makeId) params.set('makeId', vehicle.value.makeId)
  if (vehicle.value.modelId) params.set('modelId', vehicle.value.modelId)
  const query = params.toString()
  return query ? `/brands?${query}` : '/brands'
})

/* ---------------------------------------------------------------- cart toast */
const notice = ref('')
let noticeTimer: ReturnType<typeof setTimeout> | undefined
function addItem(product: any) {
  add(product)
  notice.value = `«${product.name}» به سبد خرید اضافه شد.`
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => (notice.value = ''), 2800)
}

/* ---------------------------------------------------------------- countdown */
const now = ref(Date.now())
let ticker: ReturnType<typeof setInterval> | undefined
const remaining = computed(() => {
  const end = new Date()
  end.setHours(23, 59, 59, 999)
  const diff = Math.max(0, end.getTime() - now.value)
  return {
    hours: Math.floor(diff / 3_600_000),
    minutes: Math.floor((diff % 3_600_000) / 60_000),
    seconds: Math.floor((diff % 60_000) / 1000),
  }
})
const two = (value: number) => value.toLocaleString('fa-IR', { minimumIntegerDigits: 2, useGrouping: false })

const steps = [
  { title: 'خودرو را انتخاب کنید', text: 'برند و مدل خودروی خود را مشخص کنید.' },
  { title: 'قطعه سازگار را ببینید', text: 'فقط قطعاتی که با خودروی شما تطبیق دارند.' },
  { title: 'سفارش و تحویل', text: 'پرداخت در محل یا آنلاین، با ارسال سراسری.' },
]

onMounted(() => {
  load()
  ticker = setInterval(() => (now.value = Date.now()), 1000)
})
onBeforeUnmount(() => {
  if (ticker) clearInterval(ticker)
  clearTimeout(noticeTimer)
})

useHead({
  title: 'پلاک ۲ | فروشگاه آنلاین لوازم یدکی خودرو',
  meta: [{ name: 'description', content: SITE.description }],
  script: [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'AutoPartsStore',
      name: SITE.name,
      description: SITE.description,
      ...(SITE.phone ? { telephone: SITE.phone } : {}),
      ...(SITE.address ? { address: { '@type': 'PostalAddress', streetAddress: SITE.address, addressCountry: 'IR' } } : {}),
      ...(SITE.coordinates ? { geo: { '@type': 'GeoCoordinates', latitude: SITE.coordinates.lat, longitude: SITE.coordinates.lng } } : {}),
    }),
  }],
})
</script>

<template>
  <div class="home">
    <!-- ============================ hero ============================ -->
    <section class="hero" aria-labelledby="hero-title">
      <span class="hero-grid" aria-hidden="true" />
      <span class="hero-glow" aria-hidden="true" />

      <div class="shell hero-inner">
        <div class="hero-copy">
          <p class="hero-eyebrow">
            <span class="hero-pulse" aria-hidden="true" />
            فروشگاه تخصصی قطعات یدکی خودرو
          </p>

          <h1 id="hero-title" class="hero-title">
            قطعه‌ای که
            <em>دقیقاً می‌خوره.</em>
          </h1>

          <p class="hero-text">
            بدون حدس و گشت‌وگذار؛ خودروی خود را انتخاب کنید و قطعه سازگار را با ضمانت اصالت،
            قیمت شفاف و ارسال سریع تحویل بگیرید.
          </p>

          <div class="hero-actions">
            <NuxtLink to="/brands" class="hero-btn is-primary">
              شروع خرید
              <UiIcon name="chevron-start" :size="17" :stroke="2.6" />
            </NuxtLink>
            <NuxtLink to="/deals" class="hero-btn is-ghost">
              <UiIcon name="bolt" :size="16" />
              پیشنهادهای امروز
            </NuxtLink>
          </div>

          <ul class="hero-points">
            <li><UiIcon name="shield" :size="15" /> ضمانت اصالت کالا</li>
            <li><UiIcon name="truck" :size="15" /> ارسال به سراسر کشور</li>
            <li><UiIcon name="credit-card" :size="15" /> پرداخت در محل</li>
          </ul>
        </div>

        <div class="hero-visual">
          <figure class="hero-photo">
            <img
              src="/welcome-car.jpg"
              srcset="/welcome-car-small.jpg 900w, /welcome-car.jpg 1440w"
              sizes="(min-width: 1024px) 560px, 100vw"
              alt="خودروی اسپرت در نمایشگاه قطعات یدکی پلاک ۲"
              width="1440"
              height="850"
              fetchpriority="high"
            >
            <span class="hero-photo-shade" aria-hidden="true" />
            <figcaption class="hero-chip is-top">
              <span class="hero-chip-icon is-teal"><UiIcon name="check" :size="15" :stroke="2.8" /></span>
              <span><b>تطبیق هوشمند</b><small>قطعه سازگار با خودروی شما</small></span>
            </figcaption>
            <figcaption class="hero-chip is-bottom">
              <span class="hero-chip-icon is-orange"><UiIcon name="truck" :size="15" /></span>
              <span><b>ارسال سریع</b><small>تهران و سراسر کشور</small></span>
            </figcaption>
          </figure>
          <span class="hero-seal" aria-hidden="true"><b>P<span>/</span>2</b><small>PELAK 2</small></span>
        </div>
      </div>
    </section>

    <!-- ============================ finder ============================ -->
    <div class="shell">
      <section class="finder" aria-label="جستجوی قطعه">
        <button type="button" class="finder-vehicle" @click="vehicleOpen = true">
          <span class="finder-vehicle-icon"><UiIcon name="car" :size="19" /></span>
          <span class="min-w-0 flex-1 text-start">
            <span class="finder-vehicle-label">{{ vehicle ? 'خودروی شما' : 'خودروی خود را انتخاب کنید' }}</span>
            <span class="finder-vehicle-value">{{ vehicle ? vehicleLabel : 'برای دیدن قطعات سازگار' }}</span>
          </span>
          <span class="finder-vehicle-action">{{ vehicle ? 'تغییر' : 'انتخاب' }}</span>
        </button>

        <span class="finder-divider" aria-hidden="true" />

        <form class="finder-form" role="search" @submit.prevent="submitSearch">
          <UiIcon name="search" :size="18" class="finder-search-icon" />
          <label for="home-search" class="sr-only">جستجوی قطعه</label>
          <input
            id="home-search"
            v-model="term"
            type="search"
            class="finder-input"
            placeholder="نام قطعه، کد فنی یا مدل خودرو…"
            autocomplete="off"
          >
          <button type="submit" class="finder-submit">
            جستجو
            <UiIcon name="chevron-start" :size="15" />
          </button>
        </form>

        <NuxtLink v-if="vehicle" :to="vehicleHref" class="finder-compatible">
          <UiIcon name="sliders" :size="15" />
          قطعات سازگار
        </NuxtLink>
      </section>

      <ul class="assurance" aria-label="تضمین‌های خرید">
        <li v-for="point in TRUST_POINTS" :key="point.title">
          <span class="assurance-icon"><UiIcon :name="point.icon" :size="18" /></span>
          <span>
            <b>{{ point.title }}</b>
            <small>{{ point.text }}</small>
          </span>
        </li>
      </ul>
    </div>

    <div class="shell home-body">
      <!-- ============================ categories ============================ -->
      <section v-if="categoryTiles.length" class="home-section" aria-labelledby="categories-title">
        <header class="sec-head">
          <div>
            <p class="sec-eyebrow">مسیر خرید</p>
            <h2 id="categories-title" class="sec-title">دسته‌بندی قطعات</h2>
            <p class="sec-sub">از موتور و ترمز تا بدنه و برق؛ قطعه موردنیاز را سریع پیدا کنید.</p>
          </div>
          <NuxtLink to="/brands" class="sec-link">
            همه دسته‌بندی‌ها
            <UiIcon name="chevron-start" :size="14" />
          </NuxtLink>
        </header>

        <ul class="cat-grid">
          <li v-for="cat in categoryTiles" :key="cat.id || cat.slug">
            <NuxtLink :to="categoryHref(cat)" class="cat-card">
              <CategoryIcon :slug="cat.slug" :code="cat.code" size="md" />
              <span class="cat-body">
                <span class="cat-name">{{ cat.name }}</span>
                <span class="cat-count">{{ categoryCount(cat).toLocaleString('fa-IR') }} قطعه</span>
              </span>
              <span class="cat-arrow" aria-hidden="true"><UiIcon name="chevron-start" :size="15" /></span>
            </NuxtLink>
          </li>
        </ul>

        <div class="vehicle-strip">
          <div class="vehicle-strip-head">
            <span class="vehicle-strip-icon"><UiIcon name="car" :size="18" /></span>
            <span>
              <b>بر اساس خودروی خود انتخاب کنید</b>
              <small>{{ brandCount.toLocaleString('fa-IR') }} برند خودرو در دسترس</small>
            </span>
          </div>
          <ul class="vehicle-brands">
            <li v-for="brand in featuredBrands" :key="brand.slug">
              <NuxtLink :to="`/brands/${brand.slug}`" class="vehicle-brand" :aria-label="`قطعات ${brand.name}`">
                <BrandLogo :brand="brand" size="sm" decorative />
                <span>{{ brand.name }}</span>
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/brands" class="vehicle-brand is-more">
                همه برندها
                <UiIcon name="chevron-start" :size="13" />
              </NuxtLink>
            </li>
          </ul>
        </div>
      </section>

      <!-- ============================ deals ============================ -->
      <section v-if="deals.length" class="deals" aria-labelledby="deals-title">
        <span class="deals-glow" aria-hidden="true" />

        <header class="deals-head">
          <div class="deals-title">
            <span class="deals-icon"><UiIcon name="bolt" :size="19" /></span>
            <div>
              <p class="deals-eyebrow">فرصت محدود امروز</p>
              <h2 id="deals-title">پیشنهادهای شگفت‌انگیز</h2>
              <p class="deals-sub">تخفیف‌های ویژه تا پایان امشب معتبر است.</p>
            </div>
          </div>
          <div class="deals-side">
            <ClientOnly>
              <div class="countdown" dir="ltr" aria-label="زمان باقی‌مانده تا پایان تخفیف">
                <span>{{ two(remaining.hours) }}</span><i>:</i>
                <span>{{ two(remaining.minutes) }}</span><i>:</i>
                <span>{{ two(remaining.seconds) }}</span>
              </div>
              <template #fallback><div class="countdown-skel" /></template>
            </ClientOnly>
            <NuxtLink to="/deals" class="deals-all">
              همه پیشنهادها
              <UiIcon name="chevron-start" :size="13" />
            </NuxtLink>
          </div>
        </header>

        <div class="deals-layout" :class="{ 'is-single': !dealRail.length }">
          <article v-if="featuredDeal" class="deal-feature">
            <NuxtLink :to="`/products/${featuredDeal.slug}`" class="deal-feature-media">
              <img :src="featuredDeal.image" :alt="featuredDeal.name" loading="lazy">
              <span class="deal-feature-badge">
                {{ discountPercent(featuredDeal.compareAt, featuredDeal.price).toLocaleString('fa-IR') }}٪ تخفیف
              </span>
            </NuxtLink>
            <div class="deal-feature-body">
              <p class="deal-feature-label">بیشترین تخفیف امروز</p>
              <NuxtLink :to="`/products/${featuredDeal.slug}`" class="deal-feature-name">{{ featuredDeal.name }}</NuxtLink>
              <div class="deal-feature-prices">
                <s>{{ formatTomanFull(featuredDeal.compareAt) }}</s>
                <b>{{ formatTomanFull(featuredDeal.price) }} <small>تومان</small></b>
              </div>
              <button type="button" class="deal-feature-add" @click="addItem(featuredDeal)">
                <UiIcon name="cart" :size="16" />
                افزودن به سبد
              </button>
            </div>
          </article>

          <RailScroller v-if="dealRail.length" :arrows="true" class="deals-rail">
            <ProductCard v-for="product in dealRail" :key="product.id" :product="product" @add="addItem" />
          </RailScroller>
        </div>
      </section>

      <!-- ============================ best sellers ============================ -->
      <section v-if="bestSellers.length" class="home-section" aria-labelledby="best-title">
        <header class="sec-head">
          <div>
            <p class="sec-eyebrow">{{ bestEyebrow }}</p>
            <h2 id="best-title" class="sec-title">{{ bestTitle }}</h2>
            <p class="sec-sub">{{ bestSub }}</p>
          </div>
          <div class="sec-chips">
            <NuxtLink v-for="cat in categoryTiles.slice(0, 3)" :key="cat.id || cat.slug" :to="categoryHref(cat)" class="sec-chip">{{ cat.name }}</NuxtLink>
            <NuxtLink :to="bestHref" class="sec-chip is-active">همه</NuxtLink>
          </div>
        </header>

        <div class="best-layout">
          <RailScroller :to="bestHref" link-label="مشاهده همه">
            <ProductCard v-for="product in bestSellers" :key="product.id" :product="product" @add="addItem" />
          </RailScroller>

          <aside class="help-card">
            <span class="help-rings" aria-hidden="true" />
            <span class="help-icon"><UiIcon name="headset" :size="22" /></span>
            <p class="help-eyebrow">مشاوره تخصصی</p>
            <h3>در انتخاب قطعه شک دارید؟</h3>
            <p class="help-text">کارشناسان پلاک ۲ بر اساس خودروی شما، قطعه سازگار و جایگزین‌های مطمئن را پیشنهاد می‌دهند.</p>
            <a v-if="SITE.phone" :href="`tel:${SITE.phone}`" class="help-phone" dir="ltr">{{ SITE.phone }}</a>
            <NuxtLink to="/support" class="help-link">
              راهنمای خرید و پرسش‌های متداول
              <UiIcon name="chevron-start" :size="13" />
            </NuxtLink>
          </aside>
        </div>
      </section>

      <!-- ============================ process ============================ -->
      <section class="process" aria-labelledby="process-title">
        <div class="process-intro">
          <p class="sec-eyebrow">خرید مطمئن، در چند دقیقه</p>
          <h2 id="process-title">از انتخاب خودرو تا تحویل قطعه، بدون حدس و خطا.</h2>
          <p>هر قطعه در پلاک ۲ با مشخصات فنی و خودروهای سازگار ثبت می‌شود تا دقیقاً همان چیزی را بگیرید که نیاز دارید.</p>
          <NuxtLink to="/support" class="process-link">
            درباره پلاک ۲
            <UiIcon name="chevron-start" :size="14" />
          </NuxtLink>
        </div>

        <ol class="process-steps">
          <li v-for="(step, index) in steps" :key="step.title">
            <span class="process-index">{{ (index + 1).toLocaleString('fa-IR', { minimumIntegerDigits: 2, useGrouping: false }) }}</span>
            <span class="process-step-body">
              <b>{{ step.title }}</b>
              <small>{{ step.text }}</small>
            </span>
          </li>
        </ol>
      </section>

      <!-- ============================ newest ============================ -->
      <section v-if="showNewest" class="home-section" aria-labelledby="new-title">
        <header class="sec-head">
          <div>
            <p class="sec-eyebrow">تازه رسیده</p>
            <h2 id="new-title" class="sec-title">جدیدترین قطعات</h2>
            <p class="sec-sub">آخرین کالاهایی که به کاتالوگ پلاک ۲ اضافه شده‌اند.</p>
          </div>
          <NuxtLink to="/brands?sort=newest" class="sec-link">
            مشاهده همه
            <UiIcon name="chevron-start" :size="14" />
          </NuxtLink>
        </header>

        <RailScroller :arrows="true">
          <ProductCard v-for="product in newest" :key="product.id" :product="product" @add="addItem" />
        </RailScroller>
      </section>

      <!-- ============================ parts brands ============================ -->
      <section v-if="partsBrands.length" class="home-section" aria-labelledby="brands-title">
        <header class="sec-head">
          <div>
            <p class="sec-eyebrow">تأمین‌کنندگان</p>
            <h2 id="brands-title" class="sec-title">برندهای محبوب قطعات</h2>
            <p class="sec-sub">از برندهای شناخته‌شده بازار تا گزینه‌های اقتصادی مطمئن.</p>
          </div>
          <NuxtLink to="/brands" class="sec-link">
            همه برندها
            <UiIcon name="chevron-start" :size="14" />
          </NuxtLink>
        </header>

        <ul class="brand-grid">
          <li v-for="brand in partsBrands" :key="brand.name">
            <NuxtLink :to="`/brands?q=${encodeURIComponent(brand.name)}`" class="brand-tile">
              <span class="brand-monogram">{{ brand.name.slice(0, 2) }}</span>
              <span class="min-w-0 flex-1">
                <span class="brand-name">{{ brand.name }}</span>
                <span class="brand-count">{{ Number(brand.count || 0).toLocaleString('fa-IR') }} کالا</span>
              </span>
              <UiIcon name="chevron-start" :size="13" class="brand-arrow" />
            </NuxtLink>
          </li>
        </ul>
      </section>
    </div>

    <!-- ============================ add-to-cart toast ============================ -->
    <Transition
      enter-active-class="transition duration-300 ease-ui"
      enter-from-class="opacity-0 translate-y-3"
      leave-active-class="transition duration-200"
      leave-to-class="opacity-0 translate-y-2"
    >
      <div v-if="notice" class="home-toast" role="status" aria-live="polite">
        <span class="home-toast-icon"><UiIcon name="check" :size="14" :stroke="3" /></span>
        <span class="clamp-1">{{ notice }}</span>
        <NuxtLink to="/cart" class="home-toast-link">مشاهده سبد</NuxtLink>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
/* ================================================================
   Hero
================================================================ */
.hero {
  position: relative;
  overflow: hidden;
  color: #fff;
  background:
    radial-gradient(90% 120% at 88% 0%, rgba(11, 122, 117, .38), transparent 55%),
    radial-gradient(70% 90% at 8% 100%, rgba(242, 106, 27, .16), transparent 60%),
    linear-gradient(135deg, #0a201e 0%, #0e2b29 46%, #0a1d1b 100%);
}
.hero-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255, 255, 255, .035) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, .035) 1px, transparent 1px);
  background-size: 48px 48px;
  mask-image: radial-gradient(120% 100% at 72% 0%, #000 8%, transparent 72%);
  pointer-events: none;
}
.hero-glow {
  position: absolute;
  inset-inline-start: -120px;
  top: -160px;
  width: 420px;
  height: 420px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(11, 122, 117, .35), transparent 68%);
  filter: blur(10px);
  pointer-events: none;
}

.hero-inner {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1.04fr) minmax(0, .96fr);
  align-items: center;
  gap: clamp(26px, 4.5vw, 64px);
  padding-block: clamp(34px, 5vw, 68px);
}

.hero-copy { min-width: 0; }
.hero-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 12px;
  border: 1px solid rgba(255, 255, 255, .14);
  border-radius: 999px;
  background: rgba(255, 255, 255, .06);
  color: rgba(255, 255, 255, .82);
  font-size: 11px;
  font-weight: 700;
  backdrop-filter: blur(8px);
}
.hero-pulse {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: rgb(var(--c-amber));
  box-shadow: 0 0 0 4px rgba(245, 179, 50, .14);
}
.hero-title {
  margin-top: 16px;
  font-size: clamp(32px, 4.8vw, 62px);
  font-weight: 900;
  line-height: 1.32;
  letter-spacing: -.02em;
  text-wrap: balance;
  color: #fff;
}
.hero-title em {
  display: block;
  font-style: normal;
  color: rgb(var(--c-orange));
}
.hero-text {
  max-width: 520px;
  margin-top: 14px;
  color: rgba(255, 255, 255, .68);
  font-size: clamp(12.5px, 1.15vw, 14.5px);
  font-weight: 500;
  line-height: 2.15;
}
.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
  margin-top: 26px;
}
.hero-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  height: 50px;
  padding-inline: 22px;
  border-radius: 14px;
  font-size: 13px;
  font-weight: 800;
  white-space: nowrap;
  transition: transform .2s ease, background-color .2s ease, border-color .2s ease, color .2s ease;
}
.hero-btn:active { transform: scale(.985); }
.hero-btn.is-primary {
  background: rgb(var(--c-orange));
  color: #fff;
  box-shadow: 0 18px 40px -18px rgba(242, 106, 27, .85);
}
.hero-btn.is-primary:hover { background: rgb(var(--c-orange-deep)); }
.hero-btn.is-ghost {
  border: 1px solid rgba(255, 255, 255, .2);
  background: rgba(255, 255, 255, .06);
  color: #fff;
  backdrop-filter: blur(8px);
}
.hero-btn.is-ghost:hover { background: rgba(255, 255, 255, .13); border-color: rgba(255, 255, 255, .3); }

.hero-points {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 18px;
  margin: 26px 0 0;
  padding: 18px 0 0;
  border-top: 1px solid rgba(255, 255, 255, .1);
  list-style: none;
}
.hero-points li {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: rgba(255, 255, 255, .6);
  font-size: 10.5px;
  font-weight: 600;
}
.hero-points svg { color: rgb(var(--c-amber)); }

.hero-visual { position: relative; min-width: 0; }
.hero-visual::before {
  content: '';
  position: absolute;
  inset: -9% -7%;
  background: radial-gradient(circle at 62% 46%, rgba(242, 106, 27, .22), transparent 62%);
  filter: blur(12px);
  pointer-events: none;
}
.hero-photo {
  position: relative;
  margin: 0;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, .14);
  border-radius: 26px;
  aspect-ratio: 1.22;
  box-shadow: 0 40px 90px -40px rgba(0, 0, 0, .85);
}
.hero-photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 62% center;
}
.hero-photo-shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(7, 24, 22, .88), rgba(7, 24, 22, .04) 56%, transparent);
  pointer-events: none;
}
.hero-chip {
  position: absolute;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 9px 12px;
  border: 1px solid rgba(255, 255, 255, .16);
  border-radius: 14px;
  background: rgba(9, 28, 26, .72);
  box-shadow: 0 18px 40px -24px rgba(0, 0, 0, .85);
  backdrop-filter: blur(16px);
}
.hero-chip.is-top { top: 16px; inset-inline-start: 16px; }
.hero-chip.is-bottom { bottom: 16px; inset-inline-end: 16px; }
.hero-chip b { display: block; font-size: 11px; font-weight: 800; color: #fff; }
.hero-chip small { display: block; margin-top: 1px; font-size: 9px; font-weight: 600; color: rgba(255, 255, 255, .55); }
.hero-chip-icon { display: grid; place-items: center; flex: none; width: 30px; height: 30px; border-radius: 9px; }
.hero-chip-icon.is-teal { background: rgba(11, 122, 117, .35); color: #9fe3dd; }
.hero-chip-icon.is-orange { background: rgba(242, 106, 27, .28); color: #ffc9a8; }

.hero-seal {
  position: absolute;
  bottom: -18px;
  inset-inline-start: -18px;
  display: grid;
  place-items: center;
  width: 84px;
  height: 84px;
  border-radius: 50%;
  background: rgb(var(--c-orange));
  color: #fff;
  box-shadow: 0 18px 40px -16px rgba(242, 106, 27, .8);
  transform: rotate(-8deg);
}
.hero-seal b { font-size: 21px; font-weight: 900; line-height: 1; letter-spacing: -.05em; }
.hero-seal b span { opacity: .5; }
.hero-seal small { font-size: 7px; font-weight: 800; letter-spacing: .18em; }

/* ================================================================
   Finder + assurance
================================================================ */
.finder {
  position: relative;
  z-index: 5;
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: -34px;
  padding: 10px;
  border: 1px solid rgb(var(--c-line));
  border-radius: 20px;
  background: #fff;
  box-shadow: 0 30px 60px -38px rgba(14, 38, 36, .6);
}
.finder-vehicle {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 248px;
  max-width: 320px;
  padding: 8px 12px;
  border: 1px solid rgb(var(--c-line));
  border-radius: 14px;
  background: rgb(var(--c-bg));
  transition: border-color .18s, background-color .18s;
}
.finder-vehicle:hover { border-color: rgb(var(--c-teal)); background: rgb(var(--c-teal-wash)); }
.finder-vehicle-icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 38px;
  height: 38px;
  border: 1px solid rgb(var(--c-teal-soft));
  border-radius: 11px;
  background: #fff;
  color: rgb(var(--c-teal-deep));
}
.finder-vehicle-label { display: block; font-size: 9.5px; font-weight: 700; color: rgb(var(--c-muted)); }
.finder-vehicle-value { display: block; margin-top: 1px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11.5px; font-weight: 900; color: rgb(var(--c-ink)); }
.finder-vehicle-action { flex: none; font-size: 9.5px; font-weight: 800; color: rgb(var(--c-teal-deep)); }

.finder-divider { width: 1px; height: 34px; background: rgb(var(--c-line)); }
.finder-form { display: flex; align-items: center; gap: 8px; flex: 1; min-width: 0; }
.finder-search-icon { flex: none; color: rgb(var(--c-subtle)); }
.finder-input {
  flex: 1;
  min-width: 0;
  border: 0;
  background: transparent;
  outline: none;
  font-size: 12.5px;
  font-weight: 600;
  color: rgb(var(--c-ink));
}
.finder-input::placeholder { color: rgb(var(--c-muted)); }
.finder-input::-webkit-search-cancel-button { display: none; }
.finder-submit {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  flex: none;
  height: 44px;
  padding-inline: 20px;
  border-radius: 12px;
  background: rgb(var(--c-ink));
  color: #fff;
  font-size: 11.5px;
  font-weight: 800;
  transition: background-color .18s;
}
.finder-submit:hover { background: rgb(var(--c-teal-deep)); }
.finder-compatible {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  flex: none;
  height: 44px;
  padding-inline: 13px;
  border-radius: 12px;
  background: rgb(var(--c-teal-soft));
  color: rgb(var(--c-teal-deep));
  font-size: 10.5px;
  font-weight: 800;
  white-space: nowrap;
  transition: background-color .18s, color .18s;
}
.finder-compatible:hover { background: rgb(var(--c-teal)); color: #fff; }

.assurance {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  margin: 14px 0 0;
  padding: 0;
  list-style: none;
}
.assurance li { display: flex; align-items: center; gap: 9px; padding: 10px 8px; }
.assurance-icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 36px;
  height: 36px;
  border: 1px solid rgb(var(--c-line));
  border-radius: 11px;
  background: #fff;
  color: rgb(var(--c-teal-deep));
}
.assurance b { display: block; font-size: 11px; font-weight: 800; color: rgb(var(--c-ink)); }
.assurance small { display: block; margin-top: 1px; font-size: 9.5px; font-weight: 600; line-height: 1.7; color: rgb(var(--c-muted)); }
@media (min-width: 900px) {
  .assurance li + li {
    padding-inline-start: 18px;
    border-inline-start: 1px solid rgb(var(--c-line));
  }
}

/* ================================================================
   Section rhythm
================================================================ */
.home-body { padding-bottom: 10px; }
.home-section { margin-top: clamp(38px, 5vw, 66px); }
.sec-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 18px;
}
.sec-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 6px;
  color: rgb(var(--c-orange-text));
  font-size: 10.5px;
  font-weight: 800;
}
.sec-eyebrow::before {
  content: '';
  width: 16px;
  height: 2px;
  border-radius: 2px;
  background: currentColor;
}
.sec-title {
  color: rgb(var(--c-ink));
  font-size: clamp(20px, 2.4vw, 28px);
  font-weight: 900;
  letter-spacing: -.01em;
  line-height: 1.4;
}
.sec-sub {
  max-width: 540px;
  margin-top: 4px;
  color: rgb(var(--c-muted));
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.95;
}
.sec-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 34px;
  padding-inline: 12px;
  border: 1px solid rgb(var(--c-line));
  border-radius: 10px;
  background: #fff;
  color: rgb(var(--c-ink));
  font-size: 11px;
  font-weight: 800;
  white-space: nowrap;
  transition: border-color .18s, color .18s, background-color .18s;
}
.sec-link:hover { border-color: rgb(var(--c-teal)); background: rgb(var(--c-teal-wash)); color: rgb(var(--c-teal-deep)); }
.sec-chips { display: flex; flex-wrap: wrap; gap: 5px; }
.sec-chip {
  display: inline-flex;
  align-items: center;
  height: 30px;
  padding-inline: 11px;
  border: 1px solid rgb(var(--c-line));
  border-radius: 999px;
  background: #fff;
  color: rgb(var(--c-muted));
  font-size: 10.5px;
  font-weight: 800;
  white-space: nowrap;
  transition: border-color .18s, color .18s;
}
.sec-chip:hover { border-color: rgb(var(--c-teal-soft)); color: rgb(var(--c-teal-deep)); }
.sec-chip.is-active { border-color: transparent; background: rgb(var(--c-night)); color: #fff; }

/* ================================================================
   Categories
================================================================ */
.cat-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 9px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.cat-card {
  display: flex;
  align-items: center;
  gap: 11px;
  height: 100%;
  padding: 12px 13px;
  border: 1px solid rgb(var(--c-line));
  border-radius: 17px;
  background: #fff;
  transition: transform .22s ease, border-color .22s, box-shadow .22s;
}
.cat-card:hover {
  transform: translateY(-2px);
  border-color: rgb(var(--c-teal-soft));
  box-shadow: 0 18px 36px -28px rgba(18, 49, 47, .55);
}
.cat-body { display: flex; flex-direction: column; min-width: 0; }
.cat-name {
  display: -webkit-box;
  overflow: hidden;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  white-space: normal;
  color: rgb(var(--c-ink));
  font-size: 12px;
  font-weight: 800;
  line-height: 1.55;
}
.cat-count { margin-top: 1px; font-size: 9.5px; font-weight: 600; color: rgb(var(--c-muted)); }
.cat-arrow {
  display: grid;
  place-items: center;
  flex: none;
  width: 24px;
  height: 24px;
  margin-inline-start: auto;
  border-radius: 8px;
  color: rgb(var(--c-teal-deep));
  opacity: 0;
  transform: translateX(-4px);
  transition: opacity .2s, transform .2s;
}
.cat-card:hover .cat-arrow { opacity: 1; transform: none; }

.vehicle-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 18px;
  margin-top: 14px;
  padding: 12px 14px;
  border: 1px solid rgb(var(--c-line));
  border-radius: 18px;
  background: linear-gradient(120deg, rgb(var(--c-cream)), #fff 72%);
}
.vehicle-strip-head { display: flex; align-items: center; gap: 9px; min-width: 220px; }
.vehicle-strip-icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 38px;
  height: 38px;
  border: 1px solid rgb(var(--c-line));
  border-radius: 12px;
  background: #fff;
  color: rgb(var(--c-orange-text));
}
.vehicle-strip b { display: block; font-size: 11.5px; font-weight: 900; color: rgb(var(--c-ink)); }
.vehicle-strip small { display: block; margin-top: 1px; font-size: 9.5px; font-weight: 600; color: rgb(var(--c-muted)); }
.vehicle-brands { display: flex; flex-wrap: wrap; gap: 6px; margin: 0 0 0 auto; padding: 0; list-style: none; }
.vehicle-brand {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding-inline: 8px 11px;
  border: 1px solid rgb(var(--c-line));
  border-radius: 999px;
  background: #fff;
  color: rgb(var(--c-ink));
  font-size: 10.5px;
  font-weight: 700;
  white-space: nowrap;
  transition: border-color .18s, color .18s;
}
.vehicle-brand:hover { border-color: rgb(var(--c-teal)); color: rgb(var(--c-teal-deep)); }
.vehicle-brand.is-more { gap: 4px; border-style: dashed; color: rgb(var(--c-muted)); }

/* ================================================================
   Deals
================================================================ */
.deals {
  position: relative;
  overflow: hidden;
  margin-top: clamp(38px, 5vw, 66px);
  padding: clamp(18px, 3vw, 30px);
  border-radius: 28px;
  color: #fff;
  background:
    radial-gradient(80% 120% at 100% 0%, rgba(242, 106, 27, .3), transparent 55%),
    radial-gradient(90% 120% at 0% 100%, rgba(11, 122, 117, .45), transparent 60%),
    linear-gradient(135deg, #0b2321, #103a37 55%, #0b2321);
  box-shadow: 0 34px 70px -50px rgba(14, 38, 36, .9);
}
.deals-glow {
  position: absolute;
  inset-inline-end: -80px;
  top: -120px;
  width: 300px;
  height: 300px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(242, 106, 27, .35), transparent 66%);
  filter: blur(8px);
  pointer-events: none;
}
.deals-head {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 18px;
}
.deals-title { display: flex; align-items: center; gap: 11px; }
.deals-icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 42px;
  height: 42px;
  border-radius: 13px;
  background: rgb(var(--c-orange));
  color: #fff;
  box-shadow: 0 14px 30px -12px rgba(242, 106, 27, .8);
}
.deals-eyebrow { font-size: 9.5px; font-weight: 800; letter-spacing: .06em; color: rgb(var(--c-amber)); }
.deals h2 { margin-top: 1px; font-size: clamp(19px, 2.2vw, 26px); font-weight: 900; color: #fff; line-height: 1.4; }
.deals-sub { margin-top: 2px; font-size: 10.5px; font-weight: 600; color: rgba(255, 255, 255, .55); }
.deals-side { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.countdown { display: flex; align-items: center; gap: 4px; direction: ltr; }
.countdown span {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border: 1px solid rgba(255, 255, 255, .14);
  border-radius: 12px;
  background: rgba(255, 255, 255, .1);
  color: #fff;
  font-size: 14px;
  font-weight: 900;
  font-variant-numeric: tabular-nums;
}
.countdown i { font-style: normal; font-weight: 900; color: rgba(255, 255, 255, .35); }
.countdown-skel { width: 150px; height: 42px; border-radius: 12px; background: rgba(255, 255, 255, .08); }
.deals-all {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 42px;
  padding-inline: 14px;
  border: 1px solid rgba(255, 255, 255, .18);
  border-radius: 12px;
  background: rgba(255, 255, 255, .06);
  color: #fff;
  font-size: 11px;
  font-weight: 800;
  white-space: nowrap;
  transition: background-color .18s, color .18s;
}
.deals-all:hover { background: #fff; color: rgb(var(--c-teal-deep)); }

.deals-layout { position: relative; display: grid; gap: 14px; }
.deals-rail { min-width: 0; }
.deal-feature {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 20px;
  background: #fff;
  color: rgb(var(--c-ink));
}
.deal-feature-media { position: relative; display: block; aspect-ratio: 1.35; background: rgb(var(--c-bg)); }
.deal-feature-media img { width: 100%; height: 100%; object-fit: contain; padding: 14px; }
.deal-feature-badge {
  position: absolute;
  top: 10px;
  inset-inline-start: 10px;
  display: inline-flex;
  align-items: center;
  height: 26px;
  padding-inline: 9px;
  border-radius: 8px;
  background: rgb(var(--c-orange));
  color: #fff;
  font-size: 10px;
  font-weight: 900;
}
.deal-feature-body { display: flex; flex-direction: column; gap: 5px; padding: 12px 14px 14px; }
.deal-feature-label { font-size: 9px; font-weight: 800; letter-spacing: .04em; color: rgb(var(--c-orange-text)); }
.deal-feature-name {
  display: -webkit-box;
  overflow: hidden;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  color: rgb(var(--c-ink));
  font-size: 12px;
  font-weight: 800;
  line-height: 1.8;
}
.deal-feature-prices { display: flex; align-items: baseline; gap: 8px; }
.deal-feature-prices s { color: rgb(var(--c-subtle)); font-size: 10px; text-decoration: line-through; }
.deal-feature-prices b { color: rgb(var(--c-ink)); font-size: 16px; font-weight: 900; white-space: nowrap; }
.deal-feature-prices small { color: rgb(var(--c-muted)); font-size: 9.5px; font-weight: 600; }
.deal-feature-add {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 38px;
  margin-top: 4px;
  border-radius: 11px;
  background: rgb(var(--c-teal));
  color: #fff;
  font-size: 11px;
  font-weight: 800;
  transition: background-color .18s;
}
.deal-feature-add:hover { background: rgb(var(--c-teal-deep)); }

/* ================================================================
   Best sellers + help
================================================================ */
.best-layout { display: grid; gap: 14px; align-items: start; }
.help-card {
  position: relative;
  overflow: hidden;
  padding: 22px;
  border: 1px solid #f1e2cf;
  border-radius: 22px;
  background: linear-gradient(150deg, rgb(var(--c-cream)), #fff 78%);
}
.help-rings {
  position: absolute;
  inset-inline-end: -42px;
  top: -42px;
  width: 156px;
  height: 156px;
  border: 1px dashed rgba(242, 106, 27, .35);
  border-radius: 50%;
  pointer-events: none;
}
.help-rings::after {
  content: '';
  position: absolute;
  inset: 18px;
  border: 1px solid rgba(242, 106, 27, .16);
  border-radius: 50%;
}
.help-icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 1px solid #f1e2cf;
  border-radius: 14px;
  background: #fff;
  color: rgb(var(--c-orange-text));
}
.help-eyebrow { margin-top: 12px; color: rgb(var(--c-orange-text)); font-size: 9.5px; font-weight: 800; letter-spacing: .06em; }
.help-card h3 { margin-top: 3px; color: rgb(var(--c-ink)); font-size: 16px; font-weight: 900; line-height: 1.6; }
.help-text { margin-top: 6px; color: rgb(var(--c-muted)); font-size: 10.5px; font-weight: 600; line-height: 1.95; }
.help-phone { display: inline-block; margin-top: 12px; color: rgb(var(--c-ink)); font-size: 18px; font-weight: 900; letter-spacing: .02em; }
.help-phone:hover { color: rgb(var(--c-teal-deep)); }
.help-link {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 9px;
  color: rgb(var(--c-teal-deep));
  font-size: 10.5px;
  font-weight: 800;
}
.help-link:hover { color: rgb(var(--c-orange-text)); }

/* ================================================================
   Process
================================================================ */
.process {
  display: grid;
  gap: 24px;
  margin-top: clamp(38px, 5vw, 66px);
  padding: clamp(20px, 3.5vw, 38px);
  border: 1px solid rgb(var(--c-line));
  border-radius: 28px;
  background: linear-gradient(140deg, #fff 20%, rgb(var(--c-cream)) 140%);
}
.process-intro h2 {
  margin-top: 6px;
  color: rgb(var(--c-ink));
  font-size: clamp(20px, 2.4vw, 29px);
  font-weight: 900;
  line-height: 1.55;
  text-wrap: balance;
}
.process-intro p { margin-top: 8px; color: rgb(var(--c-muted)); font-size: 11.5px; font-weight: 600; line-height: 2; }
.process-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-top: 14px;
  color: rgb(var(--c-teal-deep));
  font-size: 11px;
  font-weight: 800;
}
.process-link:hover { color: rgb(var(--c-orange-text)); }
.process-steps { display: grid; gap: 8px; margin: 0; padding: 0; list-style: none; }
.process-steps li {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 13px 14px;
  border: 1px solid rgb(var(--c-hair));
  border-radius: 16px;
  background: #fff;
}
.process-index {
  display: grid;
  place-items: center;
  flex: none;
  width: 42px;
  height: 42px;
  border-radius: 13px;
  background: rgb(var(--c-teal-wash));
  color: rgb(var(--c-teal-deep));
  font-size: 13px;
  font-weight: 900;
}
.process-step-body b { display: block; color: rgb(var(--c-ink)); font-size: 12px; font-weight: 800; }
.process-step-body small { display: block; margin-top: 1px; color: rgb(var(--c-muted)); font-size: 10px; font-weight: 600; line-height: 1.7; }

/* ================================================================
   Brands
================================================================ */
.brand-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.brand-tile {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 10px 11px;
  border: 1px solid rgb(var(--c-line));
  border-radius: 14px;
  background: #fff;
  transition: border-color .18s, background-color .18s;
}
.brand-tile:hover { border-color: rgb(var(--c-teal-soft)); background: rgb(var(--c-teal-wash)); }
.brand-monogram {
  display: grid;
  place-items: center;
  flex: none;
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: rgb(var(--c-bg));
  color: rgb(var(--c-teal-deep));
  font-size: 12px;
  font-weight: 900;
}
.brand-name { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: rgb(var(--c-ink)); font-size: 11px; font-weight: 800; }
.brand-count { display: block; margin-top: 1px; color: rgb(var(--c-muted)); font-size: 9px; font-weight: 600; }
.brand-arrow { flex: none; color: rgb(var(--c-subtle)); }

/* ================================================================
   Toast
================================================================ */
.home-toast {
  position: fixed;
  bottom: 84px;
  left: 50%;
  z-index: 70;
  display: flex;
  align-items: center;
  gap: 9px;
  width: max-content;
  max-width: 92vw;
  padding: 9px 12px;
  border-radius: 16px;
  background: rgb(var(--c-night));
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  box-shadow: 0 24px 70px -24px rgba(14, 38, 36, .65);
  transform: translateX(-50%);
}
.home-toast-icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgb(var(--c-green));
  color: #fff;
}
.home-toast-link {
  flex: none;
  margin-inline-start: 4px;
  padding: 4px 8px;
  border-radius: 8px;
  background: rgba(255, 255, 255, .12);
  color: #fff;
  font-size: 10.5px;
  font-weight: 800;
}
.home-toast-link:hover { background: rgba(255, 255, 255, .22); }

/* ================================================================
   Responsive
================================================================ */
@media (min-width: 640px) {
  .cat-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .brand-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (min-width: 1024px) {
  .cat-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 11px; }
  .brand-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .deals-layout { grid-template-columns: 280px minmax(0, 1fr); align-items: stretch; }
  .deals-layout.is-single { grid-template-columns: minmax(0, 380px); justify-content: start; }
  .best-layout { grid-template-columns: minmax(0, 1fr) 290px; }
  .process { grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr); align-items: center; gap: 40px; }
  .home-toast { bottom: 24px; }
}
@media (min-width: 1280px) {
  .brand-grid { grid-template-columns: repeat(6, minmax(0, 1fr)); }
}

@media (max-width: 1023px) {
  .hero-inner { grid-template-columns: minmax(0, 1fr); gap: 28px; padding-block: 32px 56px; }
  .hero-title { font-size: clamp(30px, 7.4vw, 44px); }
  .hero-text { max-width: 620px; }
  .hero-photo { aspect-ratio: 16 / 10; }
  .hero-seal { display: none; }
  .hero-chip.is-top { display: none; }
  .finder { margin-top: -26px; }
}
@media (max-width: 767px) {
  .finder { flex-direction: column; align-items: stretch; }
  .finder-divider { display: none; }
  .finder-vehicle { min-width: 0; max-width: none; }
  .finder-form { flex-wrap: wrap; padding: 2px 4px 4px; }
  .finder-input { min-height: 40px; }
  .finder-submit { width: 100%; }
  .finder-compatible { width: 100%; }
  .assurance { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .vehicle-brands {
    flex-wrap: nowrap;
    width: 100%;
    margin: 0;
    overflow-x: auto;
    padding-bottom: 2px;
    scrollbar-width: none;
  }
  .vehicle-brands::-webkit-scrollbar { display: none; }
  .vehicle-brand { flex: none; }
  .deals-side { width: 100%; }
  .countdown { margin-inline-end: auto; }
}
@media (max-width: 1023px) {
  .deal-feature { flex-direction: row; }
  .deal-feature-media {
    flex: none;
    width: 42%;
    min-height: 170px;
    aspect-ratio: auto;
    align-self: stretch;
  }
  .deal-feature-media img { padding: 10px; }
  .deal-feature-body { flex: 1; min-width: 0; justify-content: center; padding: 11px 12px; }
  .deal-feature-name { font-size: 11.5px; }
  .deal-feature-prices b { font-size: 14px; }
  .deal-feature-add { height: 34px; margin-top: 2px; }
}
@media (max-width: 639px) {
  .cat-card {
    position: relative;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    padding: 12px;
  }
  .cat-body { width: 100%; }
  .cat-name { font-size: 11.5px; }
  .cat-arrow {
    position: absolute;
    top: 12px;
    inset-inline-end: 12px;
    margin: 0;
  }
}
@media (max-width: 479px) {
  .assurance small { display: none; }
  .hero-chip { display: none; }
  .hero-actions .hero-btn { flex: 1; }
  .sec-link { width: 100%; justify-content: center; }
  .deals-all { width: 100%; justify-content: center; }
}

@media (hover: none) {
  .cat-arrow { opacity: 1; transform: none; }
}
@media (prefers-reduced-motion: reduce) {
  .cat-card, .hero-btn { transition: none; }
  .cat-card:hover { transform: none; }
}
</style>
