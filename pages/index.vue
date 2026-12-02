<script setup lang="ts">
const { api, add } = useMarketplace()
const { vehicle, load, label: vehicleLabel } = useVehicle()
const { vehicleOpen } = useUi()

const { data: home } = await useAsyncData('home-merchandising', () => api<any>('/api/home').catch(() => ({ deals: [], bestSellers: [], newest: [], brands: [], categories: [] })))

const deals = computed(() => (home.value?.deals ?? []) as any[])
const rawBest = computed(() => (home.value?.bestSellers ?? []) as any[])
const rawNew = computed(() => (home.value?.newest ?? []) as any[])
const categories = computed(() => (home.value?.categories ?? []).filter((cat: any) => Number(cat?.productCount ?? cat?.directProductCount ?? 0) > 0) as any[])
// A fresh catalog has no sales history yet; fall back so the rails never render empty.
const bestSellers = computed(() => rawBest.value.length ? rawBest.value : rawNew.value.slice(0, 8))
const newest = computed(() => rawNew.value.length ? rawNew.value : deals.value.slice(0, 8))
const topSellers = computed(() => (rawBest.value.length ? rawBest.value : [...newest.value, ...deals.value]).slice(0, 9))

const notice = ref('')
let noticeTimer: ReturnType<typeof setTimeout> | undefined
function addItem(product: any) {
  add(product)
  notice.value = `«${product.name}» به سبد خرید اضافه شد.`
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => (notice.value = ''), 2800)
}
function price(product: any) { return formatTomanFull(product?.price) }

/* ---------------- hero ---------------- */
const slides = [
  {
    eyebrow: 'پیشنهاد ویژه پلاک ۲',
    title: 'با ارسال رایگان و تخفیف ویژه!',
    text: 'قطعه موردنیاز خودروی خود را انتخاب کنید و با قیمت تخفیف‌خورده، بدون هزینه ارسال سفارش دهید.',
    cta: 'خرید با تخفیف',
    to: '/deals',
    bg: 'rgb(var(--c-orange-text))',
    btn: { bg: 'rgb(var(--c-ink))', ink: '#fff' },
    art: { body: '#0B7A75', glass: '#12312F', accent: '#F5B332', road: '#ffffff' },
  },
  {
    eyebrow: 'تطبیق دقیق با خودرو',
    title: 'قطعه درست، برای خودروی شما',
    text: 'با انتخاب برند و مدل خودرو، فقط قطعات سازگار را ببینید؛ بدون حدس و گشت‌وگذار بین کالاهای نامرتبط.',
    cta: 'انتخاب خودرو',
    to: '/brands',
    bg: 'rgb(var(--c-teal))',
    btn: { bg: '#ffffff', ink: 'rgb(var(--c-teal-deep))' },
    art: { body: '#F26A1B', glass: '#12312F', accent: '#F5B332', road: '#ffffff' },
  },
  {
    eyebrow: 'ارسال سریع',
    title: 'سفارش امروز، تحویل فردا در تهران',
    text: 'ارسال با پیک در تهران و پست پیشتاز به سراسر کشور، همراه با ضمانت اصالت و امکان مرجوعی.',
    cta: 'شروع خرید',
    to: '/brands',
    bg: 'rgb(var(--c-ink))',
    btn: { bg: 'rgb(var(--c-amber))', ink: 'rgb(var(--c-night))' },
    art: { body: '#F5B332', glass: '#12312F', accent: '#F26A1B', road: '#ffffff' },
  },
]

const slideIndex = ref(0)
const slide = computed(() => slides[slideIndex.value])
let autoplay: ReturnType<typeof setInterval> | undefined
function goSlide(index: number) { slideIndex.value = (index + slides.length) % slides.length }
function startAutoplay() { stopAutoplay(); autoplay = setInterval(() => goSlide(slideIndex.value + 1), 7000) }
function stopAutoplay() { if (autoplay) clearInterval(autoplay); autoplay = undefined }

/* ---------------- deals countdown ---------------- */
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
  { title: 'انتخاب قطعه', text: 'جستجو بر اساس خودرو یا نام قطعه' },
  { title: 'افزودن به سبد', text: 'بررسی موجودی و قیمت لحظه‌ای' },
  { title: 'اطلاعات ارسال', text: 'ثبت نشانی و شماره تماس' },
  { title: 'ثبت و پیگیری', text: 'پرداخت در محل یا پرداخت آنلاین' },
]

const heroCategories = computed(() => categories.value.slice(0, 8))
const popularBrands = computed(() => (home.value?.brands ?? []).slice(0, 8) as any[])
const hasCategory = (slug: string) => categories.value.some((cat: any) => cat.slug === slug)
const showBrakingPromo = computed(() => hasCategory('braking-system'))
const showEnginePromo = computed(() => hasCategory('engine-drivetrain'))

onMounted(() => {
  load()
  startAutoplay()
  ticker = setInterval(() => (now.value = Date.now()), 1000)
})
onBeforeUnmount(() => {
  stopAutoplay()
  if (ticker) clearInterval(ticker)
  clearTimeout(noticeTimer)
})

useHead({
  title: 'پلاک ۲ | فروشگاه آنلاین لوازم یدکی خودرو',
  meta: [{ name: 'description', content: 'خرید آنلاین لوازم یدکی خودرو با ضمانت اصالت، انتخاب بر اساس خودرو و ارسال به سراسر کشور.' }],
})
</script>

<template>
  <div>
    <!-- hero -->
    <section
      class="relative z-0 overflow-hidden"
      :style="{ background: slide.bg }"
      aria-roledescription="carousel"
      aria-label="پیشنهادهای ویژه"
      @mouseenter="stopAutoplay"
      @mouseleave="startAutoplay"
    >
      <div class="absolute -left-36 -top-40 hidden h-[520px] w-[520px] rounded-full border-[3px] border-dashed border-white/30 animate-ui-spin-slow lg:block" aria-hidden="true" />
      <div class="absolute -bottom-24 -left-10 hidden h-[320px] w-[320px] rounded-full bg-white/5 lg:block" aria-hidden="true" />

      <div class="relative mx-auto flex h-[220px] max-w-shell items-center gap-4 px-4 sm:px-6 lg:h-[520px] lg:gap-12 lg:pb-14">
        <Transition
          mode="out-in"
          enter-active-class="transition-[opacity,transform] duration-500 ease-ui"
          enter-from-class="opacity-0 translate-y-2"
          leave-active-class="transition-opacity duration-300"
          leave-to-class="opacity-0"
        >
          <div :key="slideIndex" class="flex min-w-0 flex-1 flex-col gap-2 lg:gap-5">
            <span class="self-start rounded-full bg-ui-night px-2.5 py-1 text-[11px] font-extrabold text-white lg:px-3.5 lg:py-1.5 lg:text-[13px]">{{ slide.eyebrow }}</span>
            <h1 class="max-w-[640px] text-[22px] font-black leading-[1.55] text-white lg:text-[38px] lg:leading-[1.35] xl:text-[50px]">{{ slide.title }}</h1>
            <p class="hidden max-w-[520px] text-[15px] leading-8 text-white/90 lg:block">{{ slide.text }}</p>
            <div class="mt-1 flex flex-wrap items-center gap-3">
              <NuxtLink
                :to="slide.to"
                class="btn h-[38px] rounded-xl px-3.5 text-[12.5px] font-extrabold lg:h-14 lg:rounded-2xl lg:px-8 lg:text-[15px]"
                :style="{ background: slide.btn.bg, color: slide.btn.ink }"
              >
                {{ slide.cta }}
                <UiIcon name="chevron-start" :size="16" :stroke="2.6" />
              </NuxtLink>
              <button
                v-if="slideIndex === 1"
                type="button"
                class="hidden h-14 items-center gap-2 rounded-2xl border border-white/35 px-6 text-[14px] font-extrabold text-white transition-colors hover:bg-white/10 lg:flex"
                @click="vehicleOpen = true"
              >
                <UiIcon name="car" :size="18" />
                {{ vehicle ? vehicleLabel : 'خودروی من' }}
              </button>
            </div>
          </div>
        </Transition>

        <div class="hidden h-[300px] w-[300px] shrink-0 items-center justify-center rounded-full bg-white/15 lg:flex xl:h-[400px] xl:w-[400px]">
          <CarArt
            class="h-[270px] w-[270px] xl:h-[370px] xl:w-[370px]"
            :body="slide.art.body"
            :glass="slide.art.glass"
            :accent="slide.art.accent"
            :road="slide.art.road"
          />
        </div>
      </div>

      <div class="absolute bottom-4 start-1/2 hidden -translate-x-1/2 items-center gap-1.5 sm:flex lg:bottom-6">
        <button
          v-for="(item, index) in slides"
          :key="item.title"
          type="button"
          class="h-1.5 rounded-full transition-all duration-300"
          :class="index === slideIndex ? 'w-8 bg-white' : 'w-3 bg-white/40 hover:bg-white/70'"
          :aria-label="`اسلاید ${(index + 1).toLocaleString('fa-IR')}`"
          :aria-current="index === slideIndex"
          @click="goSlide(index)"
        />
      </div>
    </section>

    <div class="relative z-10 mx-auto max-w-shell px-4 pb-6 sm:px-6">
      <!-- category tiles -->
      <section v-if="heroCategories.length" class="-mt-4 rounded-[22px] border border-ui-line bg-white p-3 shadow-card lg:-mt-12 lg:p-4" aria-label="دسته‌بندی قطعات">
        <ul class="grid grid-cols-4 gap-1 sm:gap-1.5 lg:grid-cols-8">
          <li v-for="cat in heroCategories" :key="cat.id || cat.slug">
            <NuxtLink :to="`/brands?category=${cat.slug}`" class="group flex h-full flex-col items-center gap-1.5 rounded-2xl px-1 py-2 text-center transition-colors hover:bg-ui-teal-wash lg:gap-2 lg:px-2 lg:py-2.5">
              <CategoryIcon :slug="cat.slug" :code="cat.code" size="md" />
              <span class="clamp-2 text-[10px] font-extrabold leading-[1.55] text-ui-ink group-hover:text-ui-teal-deep lg:text-[11.5px] lg:leading-[1.6]">{{ cat.name }}</span>
            </NuxtLink>
          </li>
        </ul>
      </section>

      <!-- order steps -->
      <section class="mt-3 rounded-[22px] border border-ui-line bg-white p-2" aria-label="مراحل خرید">
        <ul class="grid gap-1 sm:grid-cols-2 lg:grid-cols-4">
          <li v-for="(step, index) in steps" :key="step.title" class="flex items-center gap-2.5 rounded-xl px-2 py-2">
            <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-ui-teal-soft text-[13px] font-black text-ui-teal-deep">{{ (index + 1).toLocaleString('fa-IR') }}</span>
            <span class="min-w-0">
              <span class="block text-[12.5px] font-extrabold text-ui-ink">{{ step.title }}</span>
              <span class="block truncate text-[10.5px] font-medium text-ui-muted">{{ step.text }}</span>
            </span>
            <UiIcon v-if="index < 3" name="chevron-start" :size="15" class="ms-auto hidden text-ui-subtle lg:block" />
          </li>
        </ul>
      </section>

      <!-- deals band -->
      <section v-if="deals.length" class="mt-4 overflow-hidden rounded-[26px] bg-ui-teal-deep p-3.5 text-white lg:p-6" aria-label="پیشنهادهای شگفت‌انگیز">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2.5">
            <span class="grid h-9 w-9 place-items-center rounded-full bg-ui-orange text-white shadow-[0_8px_20px_-8px_rgba(242,106,27,.9)] lg:h-11 lg:w-11">
              <UiIcon name="bolt" :size="19" />
            </span>
            <div>
              <h2 class="text-[16px] font-black text-white lg:text-[19px]">پیشنهادهای شگفت‌انگیز</h2>
              <p class="mt-0.5 text-[10.5px] font-medium text-white/65 lg:text-[11.5px]">تخفیف‌های امروز؛ تا پایان شبانه‌روز معتبر است.</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <ClientOnly>
              <div class="flex items-center gap-1" aria-label="زمان باقی‌مانده تا پایان تخفیف">
                <span class="grid h-9 w-9 place-items-center rounded-lg border border-white/15 bg-white/20 text-[13px] font-black text-white tabular-nums lg:h-10 lg:w-10">{{ two(remaining.hours) }}</span>
                <span class="text-white/50">:</span>
                <span class="grid h-9 w-9 place-items-center rounded-lg border border-white/15 bg-white/20 text-[13px] font-black text-white tabular-nums lg:h-10 lg:w-10">{{ two(remaining.minutes) }}</span>
                <span class="text-white/50">:</span>
                <span class="grid h-9 w-9 place-items-center rounded-lg border border-white/15 bg-white/20 text-[13px] font-black text-white tabular-nums lg:h-10 lg:w-10">{{ two(remaining.seconds) }}</span>
              </div>
              <template #fallback>
                <div class="h-9 w-[104px] rounded-lg bg-white/10 lg:h-10 lg:w-[116px]" />
              </template>
            </ClientOnly>
            <NuxtLink to="/deals" class="inline-flex h-9 items-center gap-1 rounded-full bg-white/12 px-3 text-[11.5px] font-extrabold text-white transition-colors hover:bg-white hover:text-ui-teal-deep lg:h-10 lg:text-[12.5px]">
              مشاهده همه
              <UiIcon name="chevron-start" :size="13" />
            </NuxtLink>
          </div>
        </div>

        <RailScroller :arrows="true" class="rail-wide">
          <ProductCard v-for="product in deals" :key="product.id" :product="product" @add="addItem" />
        </RailScroller>
      </section>

      <!-- best sellers -->
      <section v-if="bestSellers.length" class="mt-5" aria-label="پرفروش‌ترین‌ها">
        <div class="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="grid h-7 w-7 place-items-center rounded-lg bg-ui-teal-soft text-ui-teal-deep"><UiIcon name="trend-up" :size="16" /></span>
            <h2 class="section-title">پرفروش‌ترین‌ها</h2>
          </div>
          <div class="flex flex-wrap items-center gap-1.5">
            <NuxtLink to="/brands" class="chip chip-active h-8">همه</NuxtLink>
            <NuxtLink v-for="cat in heroCategories.slice(0, 4)" :key="cat.id" :to="`/brands?category=${cat.slug}`" class="chip h-8">{{ cat.name }}</NuxtLink>
          </div>
        </div>
        <RailScroller to="/brands?sort=best-selling" link-label="مشاهده همه">
          <ProductCard v-for="product in bestSellers" :key="product.id" :product="product" @add="addItem" />
        </RailScroller>
      </section>

      <!-- promo duo -->
      <section v-if="showBrakingPromo || showEnginePromo" class="mt-4 grid gap-3 md:grid-cols-2" aria-label="معرفی خدمات">
        <article v-if="showBrakingPromo" class="relative overflow-hidden rounded-[24px] bg-ui-teal-deep px-5 py-5 text-white lg:px-7 lg:py-7">
          <div class="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-white/5" aria-hidden="true" />
          <div class="relative flex items-center gap-3">
            <div class="min-w-0 flex-1">
              <p class="mb-1 text-[10.5px] font-bold text-ui-amber">اصالت و تطبیق در خرید</p>
              <h2 class="text-[17px] font-black leading-8 lg:text-[21px]">خرید لنت ترمز با کیفیت و مطمئن</h2>
              <p class="mt-2 text-[11.5px] leading-6 text-white/70">انتخاب لنت ترمز متناسب با خودرو شما، با ضمانت اصالت و امکان بازگشت کالا.</p>
              <NuxtLink to="/brands?category=braking-system" class="mt-3 inline-flex h-9 items-center gap-1.5 rounded-xl bg-white px-3.5 text-[12px] font-extrabold text-ui-teal-deep transition-transform hover:-translate-y-0.5 lg:h-10">
                خرید کنید
                <UiIcon name="chevron-start" :size="14" />
              </NuxtLink>
            </div>
            <div class="grid h-[92px] w-[92px] shrink-0 place-items-center rounded-full bg-white/10 lg:h-[128px] lg:w-[128px]">
              <CarArt class="h-[74px] w-[74px] lg:h-[104px] lg:w-[104px]" body="#F26A1B" glass="#12312F" accent="#F5B332" road="#ffffff" />
            </div>
          </div>
        </article>

        <article v-if="showEnginePromo" class="relative overflow-hidden rounded-[24px] bg-ui-night px-5 py-5 text-white lg:px-7 lg:py-7">
          <div class="absolute -left-12 -top-12 h-44 w-44 rounded-full bg-white/5" aria-hidden="true" />
          <div class="relative flex items-center gap-3">
            <div class="min-w-0 flex-1">
              <p class="mb-1 text-[10.5px] font-bold text-ui-amber">کیفیت و اصالت در انتخاب</p>
              <h2 class="text-[17px] font-black leading-8 lg:text-[21px]">تأمین انواع لوازم مکانیکی خودرو</h2>
              <p class="mt-2 text-[11.5px] leading-6 text-white/70">مجموعه‌ای متنوع از قطعات مکانیکی، متناسب با نیاز خودروی شما.</p>
              <NuxtLink to="/brands?category=engine-drivetrain" class="mt-3 inline-flex h-9 items-center gap-1.5 rounded-xl bg-white px-3.5 text-[12px] font-extrabold text-ui-night transition-transform hover:-translate-y-0.5 lg:h-10">
                خرید کنید
                <UiIcon name="chevron-start" :size="14" />
              </NuxtLink>
            </div>
            <div class="grid h-[92px] w-[92px] shrink-0 place-items-center rounded-full bg-white/10 lg:h-[128px] lg:w-[128px]">
              <UiIcon name="wrench" :size="52" :stroke="1.5" class="text-ui-amber" />
            </div>
          </div>
        </article>
      </section>

      <!-- top selling list -->
      <section v-if="topSellers.length" class="mt-4 rounded-[22px] border border-ui-line bg-white p-3.5 lg:p-5" aria-label="محصولات پرفروش">
        <div class="mb-3 flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="grid h-7 w-7 place-items-center rounded-lg bg-ui-orange-wash text-ui-orange-text"><UiIcon name="star" :size="16" /></span>
            <h2 class="section-title">پرفروش‌ترین‌ها</h2>
          </div>
          <NuxtLink to="/brands?sort=best-selling" class="chip chip-soft h-8">
            مشاهده همه
            <UiIcon name="chevron-start" :size="13" />
          </NuxtLink>
        </div>
        <ol class="grid gap-x-6 gap-y-1 md:grid-cols-2 lg:grid-cols-3">
          <li v-for="(product, index) in topSellers" :key="product.id">
            <NuxtLink :to="`/products/${product.slug}`" class="flex items-center gap-2.5 rounded-xl border-b border-ui-hair py-2.5 transition-colors last:border-0 hover:bg-ui-bg">
              <span class="w-5 shrink-0 text-center text-[17px] font-black text-ui-subtle">{{ (index + 1).toLocaleString('fa-IR') }}</span>
              <img :src="product.image" :alt="product.name" class="h-12 w-12 shrink-0 rounded-xl border border-ui-hair bg-white object-contain p-1" loading="lazy">
              <span class="min-w-0 flex-1">
                <span class="clamp-1 block text-[12px] font-bold leading-6 text-ui-ink">{{ product.name }}</span>
                <span class="mt-0.5 flex items-baseline gap-1 text-[11.5px] font-black text-ui-ink">
                  {{ price(product) }}
                  <span class="text-[10px] font-semibold text-ui-muted">تومان</span>
                </span>
              </span>
              <UiIcon name="chevron-start" :size="15" class="shrink-0 text-ui-subtle" />
            </NuxtLink>
          </li>
        </ol>
      </section>

      <!-- newest -->
      <section v-if="newest.length" class="mt-4 rounded-[22px] bg-white/70 p-3.5 ring-1 ring-ui-line lg:p-5" aria-label="تازه‌های فروشگاه">
        <div class="mb-3 flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="grid h-7 w-7 place-items-center rounded-lg bg-ui-violet-soft text-ui-violet"><UiIcon name="sparkle" :size="16" /></span>
            <h2 class="section-title">تازه‌های فروشگاه</h2>
          </div>
          <NuxtLink to="/brands?sort=newest" class="chip chip-soft h-8">
            مشاهده همه
            <UiIcon name="chevron-start" :size="13" />
          </NuxtLink>
        </div>
        <RailScroller to="/brands?sort=newest" :arrows="true">
          <ProductCard v-for="product in newest" :key="product.id" :product="product" @add="addItem" />
        </RailScroller>
      </section>

      <!-- popular brands -->
      <section v-if="popularBrands.length" class="mt-4 rounded-[22px] border border-ui-line bg-white p-3.5 lg:p-5" aria-label="برندهای محبوب">
        <h2 class="section-title mb-3">برندهای محبوب</h2>
        <ul class="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
          <li v-for="brand in popularBrands" :key="brand.name">
            <NuxtLink :to="`/brands?q=${encodeURIComponent(brand.name)}`" class="flex h-16 flex-col items-center justify-center gap-1 rounded-xl border border-ui-line bg-white transition-colors hover:border-ui-teal hover:bg-ui-teal-wash">
              <span class="text-[12.5px] font-black text-ui-ink">{{ brand.name }}</span>
              <span class="text-[10px] font-semibold text-ui-muted">{{ Number(brand.count || 0).toLocaleString('fa-IR') }} کالا</span>
            </NuxtLink>
          </li>
        </ul>
      </section>

      <!-- trust strip -->
      <section class="mt-4" aria-label="مزیت‌های خرید">
        <ul class="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <li v-for="point in TRUST_POINTS" :key="point.title" class="flex items-center gap-3 rounded-2xl border border-ui-line bg-white px-3.5 py-3">
            <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ui-teal-soft text-ui-teal-deep"><UiIcon :name="point.icon" :size="20" /></span>
            <span class="min-w-0">
              <span class="block text-[12.5px] font-extrabold text-ui-ink">{{ point.title }}</span>
              <span class="block text-[10.5px] font-medium leading-5 text-ui-muted">{{ point.text }}</span>
            </span>
          </li>
        </ul>
      </section>
    </div>

    <!-- add to cart toast -->
    <Transition
      enter-active-class="transition duration-300 ease-ui"
      enter-from-class="opacity-0 translate-y-4"
      leave-active-class="transition duration-200"
      leave-to-class="opacity-0 translate-y-2"
    >
      <div v-if="notice" class="fixed bottom-20 left-1/2 z-[70] w-max max-w-[92vw] -translate-x-1/2 lg:bottom-6" role="status" aria-live="polite">
        <div class="flex items-center gap-2 rounded-2xl bg-ui-night px-4 py-2.5 text-[12.5px] font-bold text-white shadow-pop">
          <span class="grid h-6 w-6 place-items-center rounded-full bg-ui-green text-white"><UiIcon name="check" :size="14" :stroke="3" /></span>
          <span class="clamp-1">{{ notice }}</span>
          <NuxtLink to="/cart" class="ms-2 rounded-lg bg-white/12 px-2 py-1 text-[11px] font-extrabold text-white hover:bg-white/20">مشاهده سبد</NuxtLink>
        </div>
      </div>
    </Transition>
  </div>
</template>
