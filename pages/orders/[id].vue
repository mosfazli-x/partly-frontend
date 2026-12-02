<script setup lang="ts">
const route = useRoute()
const { api, restore, message } = useMarketplace()
const order = ref<any>(null)
const busy = ref(true)
const error = ref('')
const labels: Record<string, string> = { PENDING: 'در انتظار پردازش', PROCESSING: 'در حال آماده‌سازی', SHIPPED: 'ارسال شده', DELIVERED: 'تحویل شده', CANCELLED: 'لغو شده' }
const steps = [
  { key: 'PENDING', label: 'ثبت سفارش' },
  { key: 'PROCESSING', label: 'آماده‌سازی' },
  { key: 'SHIPPED', label: 'ارسال' },
  { key: 'DELIVERED', label: 'تحویل' },
]
const activeStep = computed(() => Math.max(0, steps.findIndex(step => step.key === order.value?.status)))
const stepTone = (index: number) => index <= activeStep.value ? 'bg-ui-teal text-white' : 'bg-ui-hair text-ui-subtle'

async function load() {
  busy.value = true
  error.value = ''
  try {
    await restore()
    order.value = await api(`/api/orders/${encodeURIComponent(String(route.params.id))}`)
  } catch (e) { error.value = message(e) } finally { busy.value = false }
}
onMounted(load)
useHead({ title: 'پیگیری سفارش | پلاک ۲' })
</script>

<template>
  <div class="mx-auto max-w-shell px-4 py-4 sm:px-6">
    <nav class="mb-3 flex items-center gap-1 text-[11.5px] font-semibold text-ui-muted" aria-label="مسیر صفحه">
      <NuxtLink to="/account" class="hover:text-ui-teal-deep">حساب کاربری</NuxtLink>
      <span class="text-ui-subtle">/</span>
      <span class="text-ui-ink">پیگیری سفارش</span>
    </nav>

    <p v-if="busy" class="panel px-4 py-14 text-center text-[12.5px] font-semibold text-ui-muted" role="status">در حال دریافت سفارش…</p>

    <div v-else-if="error" class="panel px-4 py-10 text-center">
      <p class="alert-error mx-auto max-w-[420px]">{{ error }}</p>
      <div class="mt-3 flex justify-center gap-2">
        <button type="button" class="btn-teal btn-md" @click="load">تلاش دوباره</button>
        <NuxtLink to="/login" class="btn-outline btn-md">ورود به حساب</NuxtLink>
      </div>
    </div>

    <template v-else-if="order">
      <div class="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 class="text-[19px] font-black text-ui-ink sm:text-[22px]">سفارش {{ order.id.slice(-8).toUpperCase() }}</h1>
          <p class="mt-1 text-[11.5px] font-semibold text-ui-muted">{{ new Date(order.createdAt).toLocaleString('fa-IR') }}</p>
        </div>
        <span class="badge-teal h-7 px-3 text-[12px]">{{ labels[order.status] }}</span>
      </div>

      <div class="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div class="grid gap-3">
          <!-- progress -->
          <section class="panel p-4" aria-label="وضعیت سفارش">
            <ol class="grid grid-cols-4 gap-1">
              <li v-for="(step, index) in steps" :key="step.key" class="flex flex-col items-center gap-1.5 text-center">
                <span class="grid h-9 w-9 place-items-center rounded-full text-[12px] font-black" :class="stepTone(index)">
                  <UiIcon v-if="index < activeStep || order.status === 'DELIVERED'" name="check" :size="15" :stroke="3" />
                  <template v-else>{{ (index + 1).toLocaleString('fa-IR') }}</template>
                </span>
                <span class="text-[10.5px] font-bold" :class="index <= activeStep ? 'text-ui-ink' : 'text-ui-subtle'">{{ step.label }}</span>
              </li>
            </ol>
            <p v-if="order.status === 'CANCELLED'" class="alert-error mt-3 py-2.5">این سفارش لغو شده است. برای بررسی بیشتر با پشتیبانی تماس بگیرید.</p>
          </section>

          <!-- items -->
          <section class="panel p-4" aria-label="اقلام سفارش">
            <h2 class="mb-2 border-b border-ui-hair pb-2 text-[13.5px] font-black text-ui-ink">اقلام سفارش</h2>
            <ul class="grid gap-1">
              <li v-for="item in order.items" :key="item.id" class="flex items-center gap-2.5 border-b border-ui-hair py-2 last:border-0">
                <img v-if="item.image" :src="item.image" :alt="item.name" class="h-11 w-11 rounded-lg border border-ui-hair bg-white object-contain p-1" loading="lazy">
                <span class="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-ui-bg text-ui-subtle" v-else><UiIcon name="package" :size="18" /></span>
                <span class="min-w-0 flex-1">
                  <span class="clamp-1 block text-[12px] font-bold text-ui-ink">{{ item.name }}</span>
                  <span class="mt-0.5 flex flex-wrap items-center gap-x-2 text-[10.5px] font-semibold text-ui-muted">
                    <span>تعداد: {{ Number(item.quantity).toLocaleString('fa-IR') }}</span>
                    <span v-if="item.sku" class="text-ui-subtle">کد: {{ item.sku }}</span>
                    <span class="badge-teal h-4 px-1.5 text-[9.5px]">{{ labels[item.status] }}</span>
                  </span>
                </span>
                <span class="shrink-0 whitespace-nowrap text-[12px] font-black text-ui-ink">{{ formatTomanFull(Number(item.price) * item.quantity) }}<span class="ms-0.5 text-[9.5px] font-semibold text-ui-muted">تومان</span></span>
              </li>
            </ul>
          </section>
        </div>

        <aside class="grid gap-3">
          <section class="panel p-4" aria-label="اطلاعات پرداخت">
            <h2 class="mb-2 text-[13.5px] font-black text-ui-ink">خلاصه پرداخت</h2>
            <dl class="grid gap-2 text-[12px]">
              <div class="flex items-center justify-between"><dt class="text-ui-muted">روش پرداخت</dt><dd class="font-bold text-ui-ink">پرداخت در محل</dd></div>
              <div class="flex items-center justify-between border-t border-ui-hair pt-2"><dt class="font-extrabold text-ui-ink">مبلغ کل</dt><dd class="font-black text-ui-ink">{{ formatTomanFull(order.total) }} <span class="text-[10px] font-semibold text-ui-muted">تومان</span></dd></div>
            </dl>
          </section>

          <section class="panel p-4" aria-label="اطلاعات گیرنده">
            <h2 class="mb-2 flex items-center gap-1.5 text-[13.5px] font-black text-ui-ink"><UiIcon name="location" :size="16" class="text-ui-teal" /> اطلاعات گیرنده</h2>
            <p class="text-[12px] font-bold text-ui-ink">{{ order.name }} · <span dir="ltr">{{ order.phone }}</span></p>
            <p class="mt-1 text-[11.5px] leading-6 text-ui-muted">{{ order.address }}</p>
            <p class="mt-1 text-[11.5px] font-semibold text-ui-muted">کد پستی: <span dir="ltr">{{ order.postalCode }}</span></p>
            <p v-if="order.note" class="mt-2 rounded-lg bg-ui-bg px-2.5 py-2 text-[11px] leading-6 text-ui-muted">توضیحات: {{ order.note }}</p>
          </section>

          <NuxtLink to="/account" class="btn-outline btn-md w-full">همه سفارش‌های من</NuxtLink>
        </aside>
      </div>
    </template>
  </div>
</template>
