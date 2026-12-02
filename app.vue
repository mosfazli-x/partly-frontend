<script setup lang="ts">
const route = useRoute()
const { restore, loadCart } = useMarketplace()
useHead({ htmlAttrs: { lang: 'fa', dir: 'rtl' } })
// The management console owns its own chrome, so the storefront shell steps aside.
const management = computed(() => route.meta.layout === 'management')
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

    <SiteHeader v-if="!management" />

    <main id="main-content" tabindex="-1" class="flex-1 outline-none" :class="{ 'pb-[68px] lg:pb-0': !management }">
      <NuxtLayout>
        <NuxtPage />
      </NuxtLayout>
    </main>

    <SiteFooter v-if="!management" />
    <MobileTabBar v-if="!management" />
  </div>
</template>
