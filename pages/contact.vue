<script setup lang="ts">
const { user } = useMarketplace()
const accountPath = computed(() => user.value?.role === 'ADMIN' ? '/admin' : user.value?.role === 'VENDOR' ? '/vendor' : user.value ? '/account' : '/login')
const channels = computed(() => [
  { icon: 'receipt', title: 'پیگیری سفارش', text: 'وضعیت سفارش‌ها، اقلام و مراحل ارسال را در حساب کاربری ببینید.', to: accountPath.value, cta: 'حساب کاربری' },
  { icon: 'headset', title: 'راهنمای خرید', text: 'انتخاب قطعه سازگار، مراحل ثبت سفارش و پرسش‌های رایج.', to: '/support', cta: 'مرکز راهنما' },
  { icon: 'refresh', title: 'بازگشت و مرجوعی', text: 'شرایط بازگشت کالا، مهلت ۷ روزه و مدارک لازم برای بررسی.', to: '/returns', cta: 'شرایط مرجوعی' },
])
const phoneHref = computed(() => `tel:+98${(SITE.phone || '').replace(/^0/, '')}`)
const mapSrc = computed(() => `https://neshan.org/maps/iframe/${SITE.coordinates.lat}/${SITE.coordinates.lng}`)
useHead({ title: 'تماس و پشتیبانی | پلاک ۲' })
</script>

<template>
  <div>
    <section class="bg-ui-night py-8 text-white lg:py-10">
      <div class="mx-auto max-w-shell px-4 sm:px-6">
        <nav class="mb-2 flex items-center gap-1 text-[11.5px] font-semibold text-white/55" aria-label="مسیر صفحه">
          <NuxtLink to="/" class="hover:text-white">خانه</NuxtLink>
          <span>/</span>
          <span class="text-white">تماس با ما</span>
        </nav>
        <h1 class="text-[22px] font-black sm:text-[28px]">تماس و پشتیبانی</h1>
        <p class="mt-2 max-w-[560px] text-[12.5px] leading-7 text-white/70">برای پاسخ سریع‌تر، ابتدا سفارش و کالای موردنظر را در حساب کاربری بررسی کنید.</p>
      </div>
    </section>

    <div class="mx-auto max-w-shell px-4 py-5 sm:px-6">
      <section class="grid gap-2.5 md:grid-cols-3" aria-label="کانال‌های پشتیبانی">
        <NuxtLink v-for="channel in channels" :key="channel.title" :to="channel.to" class="panel group p-4 transition-colors hover:border-ui-teal-soft hover:bg-ui-teal-wash">
          <span class="grid h-10 w-10 place-items-center rounded-xl bg-ui-teal-soft text-ui-teal-deep"><UiIcon :name="channel.icon" :size="19" /></span>
          <h2 class="mt-2 text-[13.5px] font-black text-ui-ink group-hover:text-ui-teal-deep">{{ channel.title }}</h2>
          <p class="mt-1 text-[11.5px] leading-6 text-ui-muted">{{ channel.text }}</p>
          <span class="mt-2 inline-flex items-center gap-1 text-[11.5px] font-extrabold text-ui-teal-deep">
            {{ channel.cta }}
            <UiIcon name="chevron-start" :size="13" />
          </span>
        </NuxtLink>
      </section>

      <section class="mt-3 grid gap-3 lg:grid-cols-[minmax(0,1fr)_360px]" aria-label="اطلاعات تماس و نشانی فروشگاه">
        <div class="panel p-4 lg:p-5">
          <h2 class="text-[15px] font-black text-ui-ink">اطلاعات تماس</h2>
          <p class="mt-1 text-[11.5px] leading-6 text-ui-muted">برای مشاوره خرید، پیگیری سفارش یا هماهنگی مراجعه حضوری با ما در تماس باشید.</p>
          <ul class="mt-4 grid gap-3">
            <li class="flex items-start gap-3">
              <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ui-teal-soft text-ui-teal-deep"><UiIcon name="phone" :size="19" /></span>
              <span class="min-w-0">
                <span class="block text-[11px] font-bold text-ui-muted">تلفن پشتیبانی</span>
                <a :href="phoneHref" class="mt-0.5 block text-[14px] font-black text-ui-ink transition-colors hover:text-ui-teal-deep" dir="ltr">{{ SITE.phone }}</a>
              </span>
            </li>
            <li class="flex items-start gap-3">
              <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ui-orange-wash text-ui-orange-text"><UiIcon name="location" :size="19" /></span>
              <span class="min-w-0">
                <span class="block text-[11px] font-bold text-ui-muted">نشانی فروشگاه</span>
                <span class="mt-0.5 block text-[12.5px] font-bold leading-6 text-ui-ink">{{ SITE.address }}</span>
              </span>
            </li>
          </ul>
        </div>
        <div class="panel overflow-hidden p-0">
          <iframe
            :src="mapSrc"
            :title="`موقعیت ${SITE.name} روی نقشه نشان`"
            class="h-[280px] w-full border-0 lg:h-full lg:min-h-[280px]"
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
            allowfullscreen
          />
        </div>
      </section>

      <section class="mt-3 grid gap-3 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div class="panel p-4 lg:p-5">
          <h2 class="text-[15px] font-black text-ui-ink">چطور سریع‌تر پاسخ بگیرم؟</h2>
          <ol class="mt-2 grid gap-2 text-[12px] leading-6 text-ui-muted">
            <li class="flex gap-2"><span class="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-ui-teal" /> شماره سفارش و کد کالا را آماده کنید.</li>
            <li class="flex gap-2"><span class="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-ui-teal" /> عکس بسته‌بندی و برچسب کالا را در صورت مغایرت نگه دارید.</li>
            <li class="flex gap-2"><span class="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-ui-teal" /> پیش از نصب یا استفاده، مغایرت را ثبت کنید.</li>
          </ol>
        </div>

        <aside class="panel p-4">
          <h2 class="text-[13px] font-black text-ui-ink">دسترسی سریع</h2>
          <ul class="mt-2 grid gap-1">
            <li v-for="link in [...FOOTER_GUIDE, ...FOOTER_SUPPORT]" :key="link.to + link.label">
              <NuxtLink :to="link.to" class="flex items-center justify-between gap-2 rounded-lg px-2 py-2 text-[12px] font-bold text-ui-ink transition-colors hover:bg-ui-bg hover:text-ui-teal-deep">
                {{ link.label }}
                <UiIcon name="chevron-start" :size="14" class="text-ui-subtle" />
              </NuxtLink>
            </li>
          </ul>
        </aside>
      </section>
    </div>
  </div>
</template>
