<script setup lang="ts">
const props = defineProps<{ error: any }>()
const notFound = computed(() => props.error?.statusCode === 404)
useHead({ title: () => `${notFound.value ? 'صفحه پیدا نشد' : 'خطایی رخ داد'} | پلاک ۲` })
</script>

<template>
  <div class="flex min-h-screen flex-col bg-ui-bg">
    <div class="border-b border-ui-line bg-white">
      <div class="mx-auto flex max-w-shell items-center justify-center px-4 py-4">
        <SiteLogo size="md" />
      </div>
    </div>
    <div class="flex flex-1 items-center justify-center px-4 py-10">
      <div class="w-full max-w-[520px] rounded-[24px] border border-ui-line bg-white p-6 text-center shadow-card sm:p-8">
        <div class="mx-auto grid h-20 w-20 place-items-center rounded-full bg-ui-teal-wash text-ui-teal">
          <UiIcon name="wrench" :size="34" :stroke="1.5" />
        </div>
        <p class="mt-3 text-[13px] font-black text-ui-orange-text">{{ notFound ? '۴۰۴' : 'خطا' }}</p>
        <h1 class="mt-1 text-[20px] font-black text-ui-ink">{{ notFound ? 'این صفحه پیدا نشد' : 'مشکلی پیش آمد' }}</h1>
        <p class="mx-auto mt-2 max-w-[380px] text-[12.5px] leading-7 text-ui-muted">
          {{ notFound ? 'ممکن است نشانی تغییر کرده باشد یا این قطعه از فروشگاه حذف شده باشد.' : (error?.statusMessage || 'درخواست شما انجام نشد. دوباره تلاش کنید.') }}
        </p>
        <div class="mt-4 flex flex-wrap justify-center gap-2">
          <NuxtLink to="/" class="btn-teal btn-md">بازگشت به خانه</NuxtLink>
          <NuxtLink to="/brands" class="btn-outline btn-md">مشاهده محصولات</NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>
