<script setup lang="ts">
const { user, restore, cart, loadCart, saveCart, api, message } = useMarketplace()
const busy = ref(false)
const error = ref('')
const ready = ref(false)
const confirmed = ref(false)
const form = reactive({ name: '', phone: '', address: '', postalCode: '', note: '' })
const total = computed(() => cart.value.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0))
const itemCount = computed(() => cart.value.reduce((sum, item) => sum + Number(item.quantity || 0), 0))

onMounted(async () => {
  loadCart()
  await restore()
  Object.assign(form, { name: user.value?.name || '', phone: user.value?.phone || '', address: user.value?.address || '' })
  ready.value = true
})

async function submit() {
  if (busy.value || !confirmed.value) return
  busy.value = true
  error.value = ''
  try {
    const order: any = await api('/api/orders', { method: 'POST', body: { ...form, items: cart.value.map(item => ({ productId: item.id, quantity: item.quantity })) } })
    cart.value = []
    saveCart()
    await navigateTo(`/orders/${order.id}`)
  } catch (e) { error.value = message(e) } finally { busy.value = false }
}
useHead({ title: 'ثبت سفارش | پارتلی' })
</script>

<template>
  <div class="mx-auto max-w-shell px-4 pb-10 pt-3 sm:px-6">
    <nav class="mb-3 flex items-center gap-1 text-[11.5px] font-semibold text-ui-muted" aria-label="مسیر صفحه">
      <NuxtLink to="/cart" class="hover:text-ui-teal-deep">سبد خرید</NuxtLink>
      <span class="text-ui-subtle">/</span>
      <span class="text-ui-ink">ثبت سفارش</span>
    </nav>
    <h1 class="mb-3 text-[20px] font-black text-ui-ink sm:text-[24px]">اطلاعات ارسال و ثبت سفارش</h1>

    <p v-if="!ready" class="panel px-4 py-10 text-center text-[12.5px] font-semibold text-ui-muted" role="status">در حال آماده‌سازی…</p>

    <div v-else-if="!user" class="panel flex flex-col items-center gap-3 px-6 py-14 text-center">
      <span class="grid h-14 w-14 place-items-center rounded-full bg-ui-teal-wash text-ui-teal"><UiIcon name="user" :size="26" /></span>
      <h2 class="text-[15px] font-black text-ui-ink">برای ثبت سفارش وارد شوید</h2>
      <p class="text-[12.5px] font-medium text-ui-muted">سبد خرید شما حفظ می‌شود.</p>
      <NuxtLink to="/login" class="btn-teal btn-md">ورود / ثبت‌نام</NuxtLink>
    </div>

    <div v-else-if="!cart.length" class="panel flex flex-col items-center gap-3 px-6 py-14 text-center">
      <span class="grid h-14 w-14 place-items-center rounded-full bg-ui-teal-wash text-ui-teal"><UiIcon name="cart" :size="26" /></span>
      <h2 class="text-[15px] font-black text-ui-ink">سبد خرید خالی است</h2>
      <NuxtLink to="/brands" class="btn-teal btn-md">انتخاب کالا</NuxtLink>
    </div>

    <form v-else class="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_360px]" :aria-busy="busy" @submit.prevent="submit">
      <div class="grid gap-3">
        <section class="panel p-4" aria-labelledby="address-title">
          <div class="mb-3 flex items-center gap-2 border-b border-ui-hair pb-2.5">
            <span class="grid h-8 w-8 place-items-center rounded-lg bg-ui-teal-soft text-ui-teal-deep"><UiIcon name="location" :size="17" /></span>
            <div>
              <h2 id="address-title" class="text-[14px] font-black text-ui-ink">نشانی گیرنده</h2>
              <p class="text-[11px] font-semibold text-ui-muted">همه فیلدها به‌جز توضیحات سفارش الزامی هستند.</p>
            </div>
          </div>
          <div class="grid gap-3 sm:grid-cols-2">
            <label class="grid gap-1.5">
              <span class="label mb-0">نام و نام خانوادگی گیرنده</span>
              <input v-model="form.name" required maxlength="100" autocomplete="name" class="field">
            </label>
            <label class="grid gap-1.5">
              <span class="label mb-0">تلفن تماس</span>
              <input v-model="form.phone" required type="tel" pattern="[+0-9 ()\-]{7,30}" autocomplete="tel" class="field" dir="ltr">
            </label>
            <label class="grid gap-1.5 sm:col-span-2">
              <span class="label mb-0">نشانی کامل</span>
              <textarea v-model="form.address" required maxlength="2000" autocomplete="street-address" rows="3" class="field h-auto py-2.5" />
            </label>
            <label class="grid gap-1.5">
              <span class="label mb-0">کد پستی ۱۰ رقمی</span>
              <input v-model="form.postalCode" required pattern="[0-9]{10}" inputmode="numeric" autocomplete="postal-code" class="field" dir="ltr">
            </label>
            <label class="grid gap-1.5">
              <span class="label mb-0">توضیحات سفارش (اختیاری)</span>
              <input v-model="form.note" maxlength="2000" class="field">
            </label>
          </div>
        </section>

        <section class="panel p-4" aria-labelledby="payment-title">
          <div class="mb-2 flex items-center gap-2">
            <span class="grid h-8 w-8 place-items-center rounded-lg bg-ui-orange-wash text-ui-orange-text"><UiIcon name="receipt" :size="17" /></span>
            <h2 id="payment-title" class="text-[14px] font-black text-ui-ink">روش پرداخت</h2>
          </div>
          <div class="flex items-start gap-2.5 rounded-xl border border-ui-teal-soft bg-ui-teal-wash px-3 py-2.5">
            <span class="mt-0.5 grid h-5 w-5 place-items-center rounded-full border-[5px] border-ui-teal bg-white" aria-hidden="true" />
            <div>
              <p class="text-[12.5px] font-extrabold text-ui-teal-deep">پرداخت در محل (هنگام تحویل)</p>
              <p class="mt-1 text-[11px] font-medium leading-5 text-ui-teal-deep/80">هیچ پرداخت اینترنتی در این نسخه انجام نمی‌شود. قیمت روز کالاها هنگام ثبت سفارش توسط سرور محاسبه می‌شود.</p>
            </div>
          </div>
        </section>
      </div>

      <aside class="panel p-4 lg:sticky lg:top-[176px]" aria-labelledby="order-summary-title">
        <div class="flex items-center justify-between gap-2 border-b border-ui-hair pb-2.5">
          <h2 id="order-summary-title" class="text-[14px] font-black text-ui-ink">خلاصه سفارش</h2>
          <NuxtLink to="/cart" class="text-[11.5px] font-bold text-ui-teal-deep hover:underline">ویرایش سبد</NuxtLink>
        </div>

        <ul class="grid max-h-[240px] gap-1 overflow-y-auto py-2">
          <li v-for="item in cart" :key="item.id" class="flex items-center gap-2 rounded-lg px-1 py-1.5">
            <img v-if="item.image" :src="item.image" :alt="item.name" class="h-9 w-9 rounded-md border border-ui-hair object-contain" loading="lazy">
            <span class="min-w-0 flex-1">
              <span class="clamp-1 block text-[11.5px] font-bold text-ui-ink">{{ item.name }}</span>
              <span class="block text-[10px] font-semibold text-ui-muted">تعداد: {{ Number(item.quantity).toLocaleString('fa-IR') }}</span>
            </span>
            <strong class="shrink-0 text-[11px] font-extrabold text-ui-ink">{{ formatTomanFull(Number(item.price) * item.quantity) }}</strong>
          </li>
        </ul>

        <dl class="grid gap-2 border-t border-ui-hair pt-2.5 text-[12px]">
          <div class="flex items-center justify-between gap-2">
            <dt class="text-ui-muted">جمع کالاها ({{ itemCount.toLocaleString('fa-IR') }} عدد)</dt>
            <dd class="font-bold text-ui-ink">{{ formatTomanFull(total) }}</dd>
          </div>
          <div class="flex items-center justify-between gap-2">
            <dt class="text-ui-muted">هزینه ارسال</dt>
            <dd class="font-bold text-ui-green">رایگان</dd>
          </div>
          <div class="mt-1 flex items-center justify-between gap-2 border-t border-ui-hair pt-2.5">
            <dt class="font-extrabold text-ui-ink">مبلغ قابل پرداخت</dt>
            <dd class="whitespace-nowrap text-[16px] font-black text-ui-ink">{{ formatTomanFull(total) }}<span class="ms-1 text-[10px] font-semibold text-ui-muted">تومان</span></dd>
          </div>
        </dl>

        <label class="mt-3 flex cursor-pointer items-start gap-2 text-[11.5px] font-medium leading-6 text-ui-muted">
          <input v-model="confirmed" type="checkbox" required class="mt-1 h-4 w-4 shrink-0 accent-ui-teal">
          <span>اطلاعات سفارش و <NuxtLink to="/returns" class="font-bold text-ui-teal-deep underline">شرایط خرید و مرجوعی</NuxtLink> را بررسی کرده‌ام.</span>
        </label>

        <p v-if="error" class="alert-error mt-2 py-2.5" role="alert">{{ error }}</p>

        <button type="submit" class="btn-teal btn-lg mt-3 w-full" :disabled="busy || !confirmed">
          {{ busy ? 'در حال ثبت سفارش…' : 'ثبت سفارش' }}
        </button>
        <NuxtLink to="/cart" class="btn-ghost btn-md mt-1.5 w-full">بازگشت به سبد خرید</NuxtLink>
      </aside>
    </form>
  </div>
</template>
