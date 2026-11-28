<script setup lang="ts">
const { restore, loadCart } = useMarketplace()
useHead({ htmlAttrs: { lang: 'fa', dir: 'rtl' } })
onMounted(async () => {
  loadCart()
  await restore()
})
</script>

<template>
  <div dir="rtl" class="flex min-h-screen flex-col bg-ui-bg text-ui-ink">
    <a href="#main-content" class="sr-only focus:not-sr-only focus:fixed focus:right-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:shadow-lift">
      رفتن به محتوای اصلی
    </a>

    <SiteHeader />

    <main id="main-content" tabindex="-1" class="flex-1 pb-[68px] outline-none lg:pb-0">
      <NuxtPage />
    </main>

    <SiteFooter />
    <MobileTabBar />
  </div>
</template>
