<script setup lang="ts">
const { cart, loadCart, saveCart } = useMarketplace()
onMounted(loadCart)
const total = computed(() => cart.value.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0))
const itemCount = computed(() => cart.value.reduce((sum, item) => sum + Number(item.quantity || 0), 0))
function changeQty(item: any, delta: number) {
  item.quantity = Math.max(1, Math.min(Number(item.stock) || 1000, Math.floor(Number(item.quantity) || 1) + delta))
  saveCart()
}
function setQty(item: any) {
  item.quantity = Math.max(1, Math.min(Number(item.stock) || 1000, Math.floor(Number(item.quantity) || 1)))
  saveCart()
}
function remove(id: string) {
  cart.value = cart.value.filter(item => item.id !== id)
  saveCart()
}
useHead({ title: 'سبد خرید | پارتلی' })
</script>

<template>
  <div class="mx-auto max-w-shell px-4 pb-10 pt-3 sm:px-6">
    <nav class="mb-3 flex items-center gap-1 text-[11.5px] font-semibold text-ui-muted" aria-label="مسیر صفحه">
      <NuxtLink to="/" class="hover:text-ui-teal-deep">خانه</NuxtLink>
      <span class="text-ui-subtle">/</span>
      <NuxtLink to="/brands" class="hover:text-ui-teal-deep">فروشگاه</NuxtLink>
      <span class="text-ui-subtle">/</span>
      <span class="text-ui-ink">سبد خرید</span>
    </nav>

    <div class="mb-3 flex items-end justify-between gap-2">
      <h1 class="text-[20px] font-black text-ui-ink sm:text-[24px]">سبد خرید</h1>
      <p v-if="cart.length" class="text-[11.5px] font-semibold text-ui-muted">{{ itemCount.toLocaleString('fa-IR') }} کالا در سبد شما</p>
    </div>

    <div v-if="!cart.length" class="panel flex flex-col items-center gap-3 px-6 py-16 text-center">
      <span class="grid h-16 w-16 place-items-center rounded-full bg-ui-teal-wash text-ui-teal"><UiIcon name="cart" :size="30" /></span>
      <h2 class="text-[16px] font-black text-ui-ink">سبد خرید شما خالی است</h2>
      <p class="max-w-[360px] text-[12.5px] font-medium leading-6 text-ui-muted">قطعه موردنیاز خودروی خود را از فروشگاه انتخاب کنید؛ با انتخاب «خودروی من» فقط قطعات سازگار را می‌بینید.</p>
      <NuxtLink to="/brands" class="btn-teal btn-md mt-1">مشاهده محصولات</NuxtLink>
    </div>

    <div v-else class="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_340px]">
      <section class="panel p-3.5 lg:p-4" aria-labelledby="items-title">
        <div class="mb-2 flex items-center justify-between gap-3 border-b border-ui-hair pb-2.5">
          <h2 id="items-title" class="text-[14px] font-black text-ui-ink">کالاهای سبد</h2>
          <NuxtLink to="/brands" class="text-[11.5px] font-bold text-ui-teal-deep hover:underline">افزودن کالای بیشتر</NuxtLink>
        </div>

        <article v-for="item in cart" :key="item.id" class="grid grid-cols-[64px_minmax(0,1fr)] gap-3 border-b border-ui-hair py-3 last:border-0 sm:grid-cols-[84px_minmax(0,1fr)_auto]">
          <NuxtLink :to="`/products/${item.slug}`" class="grid h-16 w-16 place-items-center rounded-xl border border-ui-hair bg-white p-1 sm:h-20 sm:w-20">
            <img v-if="item.image" :src="item.image" :alt="item.name" class="h-full w-full object-contain" loading="lazy" @error="($event.target as HTMLImageElement).style.display = 'none'">
            <UiIcon v-else name="package" :size="26" class="text-ui-subtle" />
          </NuxtLink>

          <div class="min-w-0">
            <NuxtLink :to="`/products/${item.slug}`" class="clamp-2 text-[12.5px] font-bold leading-6 text-ui-ink hover:text-ui-teal-deep">{{ item.name }}</NuxtLink>
            <p class="mt-1 flex flex-wrap items-center gap-x-2 text-[11px] font-semibold text-ui-muted">
              <span v-if="item.brand">{{ item.brand }}</span>
              <span v-if="item.packaging">· {{ packagingLabel(item.packaging) }}</span>
            </p>
            <p class="mt-1 text-[11px] font-medium text-ui-subtle">{{ priceInWords(item.price) }}</p>

            <div class="mt-2 flex flex-wrap items-center justify-between gap-2 sm:hidden">
              <div class="flex h-9 items-center gap-0.5 rounded-lg border border-ui-line bg-white px-1">
                <button type="button" class="grid h-7 w-7 place-items-center rounded text-ui-ink hover:bg-ui-bg" aria-label="کاهش تعداد" @click="changeQty(item, -1)"><UiIcon name="minus" :size="14" /></button>
                <input v-model.number="item.quantity" type="text" inputmode="numeric" class="w-8 border-0 bg-transparent text-center text-[12px] font-black outline-none" :aria-label="`تعداد ${item.name}`" @change="setQty(item)">
                <button type="button" class="grid h-7 w-7 place-items-center rounded text-ui-ink hover:bg-ui-bg" aria-label="افزایش تعداد" @click="changeQty(item, 1)"><UiIcon name="plus" :size="14" /></button>
              </div>
              <div class="flex items-center gap-2">
                <span class="text-[13px] font-black text-ui-ink">{{ formatTomanFull(Number(item.price) * item.quantity) }}<span class="ms-1 text-[10px] font-semibold text-ui-muted">تومان</span></span>
                <button type="button" class="grid h-8 w-8 place-items-center rounded-lg text-ui-coral transition-colors hover:bg-ui-coral-soft" :aria-label="`حذف ${item.name}`" @click="remove(item.id)"><UiIcon name="trash" :size="16" /></button>
              </div>
            </div>
          </div>

          <div class="hidden flex-col items-end justify-between gap-2 sm:flex">
            <div class="flex h-9 items-center gap-0.5 rounded-lg border border-ui-line bg-white px-1">
              <button type="button" class="grid h-7 w-7 place-items-center rounded text-ui-ink hover:bg-ui-bg" aria-label="کاهش تعداد" @click="changeQty(item, -1)"><UiIcon name="minus" :size="14" /></button>
              <input v-model.number="item.quantity" type="text" inputmode="numeric" class="w-8 border-0 bg-transparent text-center text-[12px] font-black outline-none" :aria-label="`تعداد ${item.name}`" @change="setQty(item)">
              <button type="button" class="grid h-7 w-7 place-items-center rounded text-ui-ink hover:bg-ui-bg" aria-label="افزایش تعداد" @click="changeQty(item, 1)"><UiIcon name="plus" :size="14" /></button>
            </div>
            <div class="flex items-center gap-2">
              <span class="whitespace-nowrap text-[13px] font-black text-ui-ink">{{ formatTomanFull(Number(item.price) * item.quantity) }}<span class="ms-1 text-[10px] font-semibold text-ui-muted">تومان</span></span>
              <button type="button" class="grid h-8 w-8 place-items-center rounded-lg text-ui-coral transition-colors hover:bg-ui-coral-soft" :aria-label="`حذف ${item.name}`" @click="remove(item.id)"><UiIcon name="trash" :size="16" /></button>
            </div>
          </div>
        </article>
      </section>

      <aside class="panel p-4 lg:sticky lg:top-[176px]" aria-labelledby="summary-title">
        <h2 id="summary-title" class="text-[14px] font-black text-ui-ink">خلاصه سفارش</h2>
        <dl class="mt-3 grid gap-2 text-[12.5px]">
          <div class="flex items-center justify-between gap-2">
            <dt class="text-ui-muted">تعداد اقلام</dt>
            <dd class="font-bold text-ui-ink">{{ itemCount.toLocaleString('fa-IR') }} عدد</dd>
          </div>
          <div class="flex items-center justify-between gap-2">
            <dt class="text-ui-muted">هزینه ارسال</dt>
            <dd class="font-bold text-ui-green">رایگان</dd>
          </div>
          <div class="mt-1 flex items-center justify-between gap-2 border-t border-ui-hair pt-2.5">
            <dt class="font-extrabold text-ui-ink">مبلغ قابل پرداخت</dt>
            <dd class="whitespace-nowrap text-[17px] font-black text-ui-ink">{{ formatTomanFull(total) }}<span class="ms-1 text-[10.5px] font-semibold text-ui-muted">تومان</span></dd>
          </div>
        </dl>
        <p class="mt-1 text-end text-[10.5px] font-medium text-ui-subtle">{{ priceInWords(total) }}</p>

        <NuxtLink to="/checkout" class="btn-teal btn-lg mt-3 w-full">
          ادامه فرآیند خرید
          <UiIcon name="chevron-start" :size="16" />
        </NuxtLink>
        <NuxtLink to="/brands" class="btn-ghost btn-md mt-1.5 w-full">ادامه خرید</NuxtLink>

        <ul class="mt-3 grid gap-1.5 border-t border-ui-hair pt-2.5 text-[11px] font-semibold text-ui-muted">
          <li class="flex items-center gap-1.5"><UiIcon name="shield" :size="14" class="text-ui-teal" /> ضمانت اصالت کالا</li>
          <li class="flex items-center gap-1.5"><UiIcon name="truck" :size="14" class="text-ui-teal" /> ارسال به سراسر کشور</li>
          <li class="flex items-center gap-1.5"><UiIcon name="refresh" :size="14" class="text-ui-teal" /> بازگشت کالا تا ۷ روز</li>
        </ul>
      </aside>
    </div>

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
</template>
