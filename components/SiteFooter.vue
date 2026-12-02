<script setup lang="ts">
const year = new Date().toLocaleDateString('fa-IR', { year: 'numeric' })
const { user } = useMarketplace()
const accountPath = computed(() => user.value?.role === 'ADMIN' ? '/admin' : user.value?.role === 'VENDOR' ? '/vendor' : user.value ? '/account' : '/login')
const badges = [
  { icon: 'shield', title: 'ضمانت اصالت', text: 'کالای اصل و بررسی‌شده' },
  { icon: 'truck', title: 'ارسال سراسری', text: 'پست پیشتاز و پیک تهران' },
  { icon: 'refresh', title: 'بازگشت کالا', text: 'تا ۷ روز پس از تحویل' },
]
</script>

<template>
  <footer class="mt-10 bg-ui-night text-ui-teal-soft">
    <div class="mx-auto max-w-shell px-5 py-10 sm:px-6 lg:py-12">
      <div class="grid gap-8 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.35fr] lg:gap-10">
        <div>
          <SiteLogo tone="light" size="md" />
          <p class="mt-4 max-w-[330px] text-[12.5px] leading-7 text-ui-teal-soft/75">{{ SITE.description }}</p>
          <NuxtLink to="/support" class="mt-4 inline-flex items-center gap-1 text-[12.5px] font-extrabold text-white transition-colors hover:text-ui-amber">
            درباره پلاک ۲ و راهنمای خرید
            <UiIcon name="chevron-start" :size="14" />
          </NuxtLink>
        </div>

        <nav aria-label="راهنمای خرید">
          <h2 class="mb-3 text-[13px] font-extrabold text-white">راهنمای خرید</h2>
          <ul class="grid gap-2.5">
            <li v-for="link in FOOTER_GUIDE" :key="link.to + link.label">
              <NuxtLink :to="link.to" class="text-[12.5px] font-medium text-ui-teal-soft/80 transition-colors hover:text-ui-amber">{{ link.label }}</NuxtLink>
            </li>
          </ul>
        </nav>

        <nav aria-label="خدمات مشتریان">
          <h2 class="mb-3 text-[13px] font-extrabold text-white">خدمات مشتریان</h2>
          <ul class="grid gap-2.5">
            <li v-for="link in FOOTER_SUPPORT" :key="link.to + link.label">
              <NuxtLink :to="link.to" class="text-[12.5px] font-medium text-ui-teal-soft/80 transition-colors hover:text-ui-amber">{{ link.label }}</NuxtLink>
            </li>
            <li>
              <NuxtLink :to="accountPath" class="text-[12.5px] font-medium text-ui-teal-soft/80 transition-colors hover:text-ui-amber">حساب کاربری</NuxtLink>
            </li>
          </ul>
        </nav>

        <div>
          <h2 class="mb-3 text-[13px] font-extrabold text-white">ارتباط با ما</h2>
          <ul class="grid gap-2.5 text-[12.5px] text-ui-teal-soft/80">
            <li v-if="SITE.address" class="flex items-start gap-2"><UiIcon name="location" :size="16" class="mt-0.5 text-ui-amber" /><span>{{ SITE.address }}</span></li>
            <li v-if="SITE.phone" class="flex items-center gap-2"><UiIcon name="phone" :size="16" class="text-ui-amber" /><a :href="`tel:${SITE.phone}`" class="hover:text-ui-amber" dir="ltr">{{ SITE.phone }}</a></li>
            <li v-if="SITE.email" class="flex items-center gap-2"><UiIcon name="mail" :size="16" class="text-ui-amber" /><a :href="`mailto:${SITE.email}`" class="hover:text-ui-amber" dir="ltr">{{ SITE.email }}</a></li>
            <li v-if="SITE.workingHours" class="flex items-center gap-2"><UiIcon name="clock" :size="16" class="text-ui-amber" /><span>{{ SITE.workingHours }}</span></li>
            <li v-if="!SITE.phone && !SITE.email" class="flex items-start gap-2">
              <UiIcon name="headset" :size="16" class="mt-0.5 text-ui-amber" />
              <span>پرسش‌ها و پیگیری سفارش از طریق صفحه <NuxtLink to="/contact" class="font-bold text-white underline decoration-white/40 hover:text-ui-amber">تماس با ما</NuxtLink> و حساب کاربری پاسخ داده می‌شود.</span>
            </li>
          </ul>
        </div>
      </div>

      <div class="mt-8 grid items-center gap-5 border-t border-white/10 pt-6 lg:grid-cols-[1fr_auto]">
        <ul class="flex flex-wrap gap-2.5">
          <li v-for="badge in badges" :key="badge.title" class="flex items-center gap-2 rounded-xl bg-white/95 px-3 py-2 text-ui-ink">
            <span class="grid h-8 w-8 place-items-center rounded-lg bg-ui-teal-soft text-ui-teal-deep"><UiIcon :name="badge.icon" :size="17" /></span>
            <span class="leading-tight">
              <span class="block text-[11.5px] font-black">{{ badge.title }}</span>
              <span class="block text-[10px] font-semibold text-ui-muted">{{ badge.text }}</span>
            </span>
          </li>
        </ul>
        <p class="text-[11px] leading-6 text-ui-teal-soft/60 lg:text-end">
          استفاده غیرتجاری از محتوای پلاک ۲ با ذکر منبع مجاز است. تمامی حقوق این وب‌سایت متعلق به فروشگاه اینترنتی پلاک ۲ است.
          <span class="block text-ui-teal-soft/45">© {{ year }} پلاک ۲</span>
        </p>
      </div>
    </div>
  </footer>
</template>
