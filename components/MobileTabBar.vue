<script setup lang="ts">
const { cart, user } = useMarketplace()
const route = useRoute()
const count = computed(() => cart.value.reduce((sum, item) => sum + Number(item.quantity || 0), 0))
const accountPath = computed(() => user.value?.role === 'ADMIN' ? '/admin' : user.value?.role === 'VENDOR' ? '/vendor' : user.value ? '/account' : '/login')
const items = computed(() => [
  { label: 'خانه', icon: 'home', to: '/', active: route.path === '/' },
  { label: 'دسته‌بندی‌ها', icon: 'grid', to: '/brands', active: route.path.startsWith('/brands') },
  { label: 'سبد خرید', icon: 'cart', to: '/cart', active: route.path === '/cart', badge: count.value },
  { label: 'حساب من', icon: 'user', to: accountPath.value, active: ['/account', '/login', '/admin', '/vendor'].includes(route.path) },
])
</script>

<template>
  <nav class="fixed inset-x-0 bottom-0 z-40 border-t border-ui-line bg-white/97 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden" aria-label="دسترسی سریع">
    <ul class="grid grid-cols-4">
      <li v-for="item in items" :key="item.label">
        <NuxtLink :to="item.to" class="flex h-14 flex-col items-center justify-center gap-1 text-[10.5px] font-bold transition-colors" :class="item.active ? 'text-ui-teal' : 'text-ui-muted'">
          <span class="relative">
            <UiIcon :name="item.icon" :size="21" />
            <span v-if="item.badge" class="absolute -end-2 -top-1.5 grid h-4 min-w-[16px] place-items-center rounded-full bg-ui-orange px-1 text-[9px] font-black text-white">{{ item.badge.toLocaleString('fa-IR') }}</span>
          </span>
          {{ item.label }}
        </NuxtLink>
      </li>
    </ul>
  </nav>
</template>
