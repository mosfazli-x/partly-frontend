<script setup lang="ts">
withDefaults(defineProps<{ tone?: 'ink' | 'light'; size?: 'sm' | 'md' | 'lg' }>(), { tone: 'ink', size: 'md' })
</script>

<template>
  <NuxtLink
    to="/"
    class="flex shrink-0 flex-col items-center leading-none"
    aria-label="پلاک ۲، فروشگاه قطعات یدکی خودرو"
  >
    <span
      :class="[
        'font-black tracking-tight',
        size === 'lg' ? 'text-[28px]' : size === 'sm' ? 'text-[19px]' : 'text-[23px]',
        tone === 'light' ? 'text-white' : 'text-ui-teal',
      ]"
    >پلاک ۲</span>
    <span
      :class="[
        'mt-[5px] font-black tracking-[.22em]',
        size === 'lg' ? 'text-[11px]' : 'text-[9.5px]',
        tone === 'light' ? 'text-ui-orange' : 'text-ui-orange',
      ]"
    >{{ SITE.latin }}</span>
  </NuxtLink>
</template>
