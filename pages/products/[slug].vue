<script setup lang="ts">
const route = useRoute()
const { api, add, message } = useMarketplace()
const { vehicle, label: vehicleLabel } = useVehicle()

const slug = computed(() => encodeURIComponent(String(route.params.slug)))
const { data: product, error, refresh } = await useAsyncData(`product-${route.params.slug}`, () => api<any>(`/api/products/${slug.value}`))
const { data: related } = await useAsyncData(`related-${route.params.slug}`, () => api<any>(`/api/products/${slug.value}/related`).catch(() => ({ related: [], sameVehicle: [] })))

const relatedProducts = computed(() => (related.value?.related ?? []) as any[])
const sameVehicleProducts = computed(() => (related.value?.sameVehicle ?? []) as any[])
const discount = computed(() => discountPercent(product.value?.compareAt, product.value?.price))
const gallery = computed(() => (product.value?.images ?? []) as { id: string; url: string }[])
const activeIndex = ref(0)
const failedImages = ref<string[]>([])
const activeImage = computed(() => {
  const list = gallery.value
  const index = Math.max(0, Math.min(activeIndex.value, list.length - 1))
  return list[index]?.url ?? product.value?.image ?? ''
})
const isVideoUrl = (url: string) => /\.(?:mp4|webm|ogv|mov|m4v|avi|mpeg|mpg|3gp|mkv)(?:[?#]|$)/i.test(url || '')
function imageFailed(url: string) { if (url && !failedImages.value.includes(url)) failedImages.value.push(url) }

const quantity = ref(1)
const added = ref(false)
const shareState = ref('')
const tab = ref<'intro' | 'specs' | 'fitment'>('intro')
const inStock = computed(() => Number(product.value?.stock) > 0)
const lowStock = computed(() => inStock.value && Number(product.value?.stock) <= 3)

function addCurrent() {
  if (!product.value || !inStock.value) return
  for (let i = 0; i < quantity.value; i++) add(product.value)
  added.value = true
  setTimeout(() => (added.value = false), 2600)
}
function addRelated(item: any) { add(item) }
async function share() {
  if (!import.meta.client || !product.value) return
  const url = window.location.href
  try {
    if (navigator.share) { await navigator.share({ title: product.value.name, url }); return }
    await navigator.clipboard.writeText(url)
    shareState.value = 'نشانی کالا کپی شد.'
    setTimeout(() => (shareState.value = ''), 2400)
  } catch { shareState.value = '' }
}

const facts = computed(() => {
  const item = product.value
  if (!item) return []
  return [
    { label: 'کد کالا', value: item.sku },
    { label: 'برند', value: item.brand },
    { label: 'دسته‌بندی', value: item.category?.name },
    item.packaging ? { label: 'بسته‌بندی', value: packagingLabel(item.packaging) } : null,
    item.quantityPerPackage ? { label: 'تعداد در بسته', value: `${Number(item.quantityPerPackage).toLocaleString('fa-IR')} عدد` } : null,
    item.vendor?.shopName ? { label: 'فروشنده', value: item.vendor.shopName } : { label: 'فروشنده', value: 'فروشگاه پلاک ۲' },
  ].filter(Boolean) as { label: string; value: string }[]
})

useHead(() => ({
  title: product.value ? `${product.value.name} | پلاک ۲` : 'کالا | پلاک ۲',
  meta: product.value
    ? [{ name: 'description', content: String(product.value.description || product.value.name).slice(0, 160) }]
    : [],
}))
</script>

<template>
  <div class="mx-auto max-w-shell px-4 pb-24 pt-3 sm:px-6 lg:pb-10 lg:pt-5">
    <div v-if="error" class="alert-error mb-4" role="alert">
      {{ message(error) }}
      <button type="button" class="ms-2 font-black underline" @click="refresh()">تلاش دوباره</button>
    </div>

    <template v-else-if="product">
      <nav class="mb-2 flex flex-wrap items-center gap-1 text-[11.5px] font-semibold text-ui-muted" aria-label="مسیر صفحه">
        <NuxtLink to="/" class="hover:text-ui-teal-deep">خانه</NuxtLink>
        <span class="text-ui-subtle">/</span>
        <NuxtLink to="/brands" class="hover:text-ui-teal-deep">فروشگاه</NuxtLink>
        <template v-if="product.category">
          <span class="text-ui-subtle">/</span>
          <NuxtLink :to="{ path: '/brands', query: { category: product.category.slug } }" class="hover:text-ui-teal-deep">{{ product.category.name }}</NuxtLink>
        </template>
        <span class="text-ui-subtle">/</span>
        <span class="clamp-1 text-ui-ink">{{ product.name }}</span>
      </nav>

      <div class="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_356px] xl:grid-cols-[minmax(0,470px)_minmax(0,1fr)_344px]">
        <!-- gallery -->
        <div class="lg:col-start-1 lg:row-start-1 xl:col-start-1 xl:row-start-1">
          <div class="relative overflow-hidden rounded-[22px] border border-ui-line bg-white">
            <div class="flex aspect-square max-h-[520px] w-full items-center justify-center p-4 sm:p-7">
              <video v-if="activeImage && isVideoUrl(activeImage)" :key="activeImage" :src="activeImage" controls playsinline class="h-full w-full object-contain" :aria-label="product.name" />
              <img
                v-else-if="activeImage && !failedImages.includes(activeImage)"
                :key="activeImage"
                :src="activeImage"
                :alt="product.name"
                class="h-full w-full object-contain"
                @error="imageFailed(activeImage)"
              >
              <div v-else class="grid place-items-center gap-2 text-ui-subtle">
                <UiIcon name="package" :size="56" :stroke="1.2" />
                <span class="text-[12px] font-semibold">تصویر کالا در دسترس نیست</span>
              </div>
            </div>

            <span v-if="discount" class="absolute end-3 top-3 rounded-full bg-ui-orange px-3 py-1 text-[12px] font-black text-white shadow-[0_8px_18px_-8px_rgba(242,106,27,.95)]">
              {{ discount.toLocaleString('fa-IR') }}٪ تخفیف
            </span>

            <div class="absolute start-3 top-3 flex flex-col gap-1.5">
              <button type="button" class="grid h-9 w-9 place-items-center rounded-full border border-ui-line bg-white/95 text-ui-ink transition-colors hover:border-ui-teal hover:text-ui-teal-deep" aria-label="افزودن به علاقه‌مندی‌ها" @click="share">
                <UiIcon name="heart" :size="17" />
              </button>
              <button type="button" class="grid h-9 w-9 place-items-center rounded-full border border-ui-line bg-white/95 text-ui-ink transition-colors hover:border-ui-teal hover:text-ui-teal-deep" aria-label="کپی نشانی کالا" @click="share">
                <UiIcon name="compare" :size="17" />
              </button>
            </div>
          </div>

          <p v-if="shareState" class="alert-info mt-2 py-2 text-center" role="status">{{ shareState }}</p>

          <div v-if="gallery.length > 1" class="mt-2.5 flex flex-wrap gap-2" role="group" aria-label="انتخاب تصویر کالا">
            <button
              v-for="(image, index) in gallery"
              :key="image.id"
              type="button"
              class="relative h-16 w-16 overflow-hidden rounded-xl border bg-white p-1 transition-colors"
              :class="activeIndex === index ? 'border-ui-teal ring-1 ring-ui-teal' : 'border-ui-line hover:border-ui-subtle'"
              :aria-label="`نمایش رسانه ${(index + 1).toLocaleString('fa-IR')} از ${gallery.length.toLocaleString('fa-IR')}`"
              :aria-pressed="activeIndex === index"
              @click="activeIndex = index"
            >
              <video v-if="isVideoUrl(image.url)" :src="image.url" muted playsinline preload="metadata" class="h-full w-full object-contain" />
              <img v-else :src="image.url" alt="" loading="lazy" class="h-full w-full object-contain" @error="imageFailed(image.url)">
            </button>
          </div>
        </div>

        <!-- info -->
        <div class="grid gap-3 lg:col-start-1 lg:row-start-2 xl:col-start-2 xl:row-start-1">
          <div>
            <div class="flex flex-wrap items-center gap-1.5">
              <NuxtLink v-if="product.category" :to="{ path: '/brands', query: { category: product.category.slug } }" class="badge-teal h-6 px-2.5 text-[11px]">{{ product.category.name }}</NuxtLink>
              <span v-if="product.brand" class="text-[11px] font-semibold text-ui-muted">سازنده قطعه: <b class="font-extrabold text-ui-ink">{{ product.brand }}</b></span>
            </div>
            <h1 class="mt-2 text-[20px] font-black leading-9 text-ui-ink sm:text-[26px]">{{ product.name }}</h1>
            <div class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] font-semibold text-ui-muted">
              <span class="flex items-center gap-1"><UiIcon name="shield" :size="14" class="text-ui-green" /> ضمانت اصالت کالا</span>
              <span v-if="inStock" class="flex items-center gap-1 text-ui-green"><UiIcon name="check" :size="14" :stroke="2.6" /> موجود در انبار</span>
              <span v-else class="flex items-center gap-1 text-ui-coral"><UiIcon name="close" :size="14" /> ناموجود</span>
              <NuxtLink v-if="vehicle" :to="{ path: '/brands', query: { makeId: vehicle.makeId, ...(vehicle.modelId ? { modelId: vehicle.modelId } : {}) } }" class="flex items-center gap-1 text-ui-teal-deep hover:underline">
                <UiIcon name="car" :size="14" /> {{ vehicleLabel }}
              </NuxtLink>
            </div>
          </div>

          <!-- content tabs -->
          <section class="rounded-[20px] border border-ui-line bg-white p-3.5 lg:p-4" aria-label="اطلاعات کالا">
            <div class="flex items-center gap-1 overflow-x-auto border-b border-ui-hair pb-2.5 no-scrollbar">
              <button type="button" class="tab shrink-0 whitespace-nowrap px-2.5 text-[12px]" :class="tab === 'intro' ? 'tab-active' : ''" :aria-selected="tab === 'intro'" @click="tab = 'intro'">معرفی کالا</button>
              <button type="button" class="tab shrink-0 whitespace-nowrap px-2.5 text-[12px]" :class="tab === 'specs' ? 'tab-active' : ''" :aria-selected="tab === 'specs'" @click="tab = 'specs'">مشخصات فنی</button>
              <button type="button" class="tab shrink-0 whitespace-nowrap px-2.5 text-[12px]" :class="tab === 'fitment' ? 'tab-active' : ''" :aria-selected="tab === 'fitment'" @click="tab = 'fitment'">
                سازگاری با خودرو
                <span class="badge-teal h-5">{{ (product.fitments?.length || 0).toLocaleString('fa-IR') }}</span>
              </button>
            </div>

            <div v-if="tab === 'intro'" class="pt-4">
              <h2 class="mb-2 text-[15px] font-black text-ui-ink">درباره {{ product.name }}</h2>
              <p class="whitespace-pre-line text-[13px] leading-8 text-ui-muted">{{ product.description || 'توضیحاتی برای این کالا ثبت نشده است. برای دریافت اطلاعات بیشتر با پشتیبانی تماس بگیرید.' }}</p>

              <div class="mt-3 grid gap-1.5">
                <div v-for="fact in facts" :key="fact.label" class="flex items-center justify-between gap-2 rounded-xl bg-ui-bg px-3 py-2 text-[12px]">
                  <span class="text-ui-muted">{{ fact.label }}</span>
                  <b class="font-extrabold text-ui-ink">{{ fact.value }}</b>
                </div>
              </div>

              <div v-if="product.packagePrice" class="mt-3 rounded-xl bg-ui-orange-wash px-3 py-2.5 text-[12px] font-bold text-ui-orange-text">
                این کالا به‌صورت بسته‌ای هم عرضه می‌شود: {{ formatToman(product.packagePrice) }}
              </div>
            </div>

            <div v-else-if="tab === 'specs'" class="pt-4">
              <dl v-if="product.specifications?.length" class="grid">
                <div v-for="spec in product.specifications" :key="spec.id" class="flex justify-between gap-3 border-b border-ui-hair py-2.5 text-[12.5px] last:border-0">
                  <dt class="text-ui-muted">{{ spec.key || spec.name }}</dt>
                  <dd class="font-bold text-ui-ink">{{ spec.value }}</dd>
                </div>
              </dl>
              <p v-else class="py-6 text-center text-[13px] font-semibold text-ui-muted">مشخصات فنی برای این کالا ثبت نشده است.</p>
            </div>

            <div v-else class="pt-4">
              <ul v-if="product.fitments?.length" class="grid gap-1.5">
                <li v-for="fitment in product.fitments" :key="fitment.variantId" class="flex items-center gap-2.5 rounded-xl border border-ui-line px-3 py-2">
                  <span class="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-ui-teal-soft text-ui-teal-deep"><UiIcon name="car" :size="16" /></span>
                  <span class="min-w-0">
                    <span class="block truncate text-[12.5px] font-extrabold text-ui-ink">{{ fitment.variant.model.make.name }} / {{ fitment.variant.model.name }}</span>
                    <span class="block truncate text-[11px] font-semibold text-ui-muted">{{ fitment.variant.name }}<template v-if="fitment.variant.years"> · {{ fitment.variant.years }}</template></span>
                  </span>
                </li>
              </ul>
              <p v-else class="py-6 text-center text-[13px] font-semibold text-ui-muted">
                اطلاعات سازگاری ثبت نشده است. پیش از سفارش، تطبیق قطعه با خودروی خود را بررسی کنید.
              </p>
            </div>
          </section>

        </div>

        <!-- purchase box -->
        <div class="grid gap-3 lg:col-start-2 lg:row-start-1 lg:row-span-2 xl:col-start-3 xl:row-start-1 xl:sticky xl:top-[168px]">
          <section class="rounded-[20px] border border-ui-line bg-white p-3.5" aria-label="خرید کالا">
            <div class="flex items-center gap-2.5 rounded-xl bg-ui-teal-wash px-3 py-2">
              <span class="grid h-8 w-8 place-items-center rounded-full bg-ui-teal text-white"><UiIcon name="shield" :size="16" /></span>
              <span class="min-w-0 flex-1 text-[12px] font-extrabold text-ui-teal-deep">فروشنده: {{ product.vendor?.shopName || 'پلاک ۲' }}</span>
              <span class="shrink-0 text-[11px] font-bold text-ui-teal-deep">{{ inStock ? 'موجود در انبار' : 'ناموجود' }}</span>
            </div>

            <div class="mt-2.5 rounded-xl bg-ui-green-soft px-3 py-2.5">
              <p class="flex items-center gap-1.5 text-[12px] font-extrabold text-ui-green">
                <UiIcon name="truck" :size="16" />
                ارسال این کالا با ما، رایگان!
              </p>
              <p class="mt-1 text-[10.5px] font-medium leading-5 text-ui-green/80">هزینه‌ای بابت ارسال در تهران و شهرستان‌های منتخب دریافت نمی‌شود.</p>
            </div>

            <div class="mt-3 flex items-end justify-between gap-2">
              <div v-if="discount" class="flex items-center gap-1.5">
                <span class="badge-orange h-[22px] px-2 text-[11.5px]">{{ discount.toLocaleString('fa-IR') }}٪</span>
                <s class="price-old text-[12.5px]">{{ formatTomanFull(product.compareAt) }}</s>
              </div>
              <span v-else />
              <p class="flex items-baseline gap-1 whitespace-nowrap">
                <span class="text-[24px] font-black leading-none text-ui-ink">{{ formatTomanFull(product.price) }}</span>
                <span class="text-[11.5px] font-semibold text-ui-muted">تومان</span>
              </p>
            </div>
            <p class="mt-1 text-end text-[11px] font-medium text-ui-muted">{{ priceInWords(product.price) }}</p>
            <p v-if="lowStock" class="mt-1 text-end text-[11px] font-bold text-ui-orange-text">تنها {{ Number(product.stock).toLocaleString('fa-IR') }} عدد در انبار باقی مانده است.</p>

            <div class="mt-3 flex items-center gap-2">
              <div class="flex h-12 shrink-0 items-center gap-1 rounded-xl border border-ui-line bg-white px-1.5">
                <button type="button" class="grid h-9 w-9 place-items-center rounded-lg text-ui-ink transition-colors hover:bg-ui-bg disabled:opacity-40" :disabled="quantity <= 1" aria-label="کاهش تعداد" @click="quantity = Math.max(1, quantity - 1)">
                  <UiIcon name="minus" :size="16" />
                </button>
                <span class="w-7 text-center text-[13px] font-black">{{ quantity.toLocaleString('fa-IR') }}</span>
                <button type="button" class="grid h-9 w-9 place-items-center rounded-lg text-ui-ink transition-colors hover:bg-ui-bg disabled:opacity-40" :disabled="quantity >= Number(product.stock || 1)" aria-label="افزایش تعداد" @click="quantity = Math.min(Number(product.stock || 1), quantity + 1)">
                  <UiIcon name="plus" :size="16" />
                </button>
              </div>
              <button type="button" class="btn-teal h-12 flex-1 gap-2 text-[14px]" :disabled="!inStock" @click="addCurrent">
                <UiIcon :name="added ? 'check' : 'cart'" :size="19" />
                {{ added ? 'به سبد اضافه شد' : inStock ? 'افزودن به سبد خرید' : 'ناموجود' }}
              </button>
            </div>

            <ul class="mt-3 grid gap-1.5 border-t border-ui-hair pt-2.5 text-[11.5px] font-semibold text-ui-muted">
              <li class="flex items-center gap-1.5"><span class="h-1.5 w-1.5 rounded-full bg-ui-teal" /> ضمانت اصالت کالا</li>
              <li class="flex items-center gap-1.5"><span class="h-1.5 w-1.5 rounded-full bg-ui-green" /> ارسال با پست، تیپاکس یا پیک</li>
              <li class="flex items-center gap-1.5"><span class="h-1.5 w-1.5 rounded-full bg-ui-orange" /> امکان ثبت مرجوعی از حساب کاربری</li>
            </ul>
          </section>

          <button type="button" class="flex items-center justify-between gap-2 rounded-2xl border border-ui-line bg-white px-3.5 py-2.5 text-[12.5px] font-extrabold text-ui-ink transition-colors hover:border-ui-teal" @click="share">
            <span class="flex items-center gap-2"><UiIcon name="compare" :size="17" class="text-ui-teal" /> اشتراک‌گذاری این کالا</span>
            <UiIcon name="chevron-start" :size="15" class="text-ui-subtle" />
          </button>
        </div>
      </div>

      <!-- related -->
      <div class="mt-5 grid gap-5">
        <RailScroller v-if="relatedProducts.length" title="کالاهای مشابه" to="/brands">
          <ProductCard v-for="item in relatedProducts" :key="item.id" :product="item" @add="addRelated" />
        </RailScroller>
        <RailScroller v-if="sameVehicleProducts.length" title="سایر قطعات این خودرو" :subtitle="vehicle ? vehicleLabel : undefined" to="/brands">
          <ProductCard v-for="item in sameVehicleProducts" :key="item.id" :product="item" @add="addRelated" />
        </RailScroller>
      </div>

      <!-- mobile sticky purchase bar -->
      <div class="fixed inset-x-0 bottom-[56px] z-30 border-t border-ui-line bg-white/97 px-3 py-2 backdrop-blur lg:hidden">
        <div class="flex items-center gap-2">
          <div class="min-w-0 flex-1">
            <p v-if="discount" class="flex items-center gap-1.5">
              <span class="badge-orange h-[17px] px-1.5 text-[10px]">{{ discount.toLocaleString('fa-IR') }}٪</span>
              <s class="price-old text-[10.5px]">{{ formatTomanFull(product.compareAt) }}</s>
            </p>
            <p class="flex items-baseline gap-1 whitespace-nowrap">
              <span class="text-[15px] font-black text-ui-ink">{{ formatTomanFull(product.price) }}</span>
              <span class="text-[10px] font-semibold text-ui-muted">تومان</span>
            </p>
          </div>
          <button type="button" class="btn-teal h-11 flex-1 gap-1.5 text-[12.5px]" :disabled="!inStock" @click="addCurrent">
            <UiIcon :name="added ? 'check' : 'cart'" :size="17" />
            {{ added ? 'اضافه شد' : inStock ? 'افزودن به سبد خرید' : 'ناموجود' }}
          </button>
        </div>
      </div>
    </template>

    <div v-else class="grid gap-3 lg:grid-cols-[1fr_400px]">
      <span class="skel aspect-square rounded-[22px]" />
      <div class="grid gap-2">
        <span class="skel h-7 w-3/4" />
        <span class="skel h-4 w-1/2" />
        <span class="skel h-64 rounded-[20px]" />
      </div>
    </div>
  </div>
</template>
