<script setup lang="ts">
/** Simple two-tone car illustration used in marketing blocks. */
withDefaults(defineProps<{ body?: string; glass?: string; accent?: string; road?: string; stroke?: string }>(), {
  body: 'var(--c-teal-raw, #0B7A75)',
  glass: '#12312F',
  accent: '#F26A1B',
  road: '#FFFFFF',
  stroke: '#12312F',
})
</script>

<template>
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M18 74c6-26 30-42 54-42h24c4 0 6 3 5 7l-6 28c-1 5-5 8-10 8H24c-4 0-7-0.5-6-1z" :fill="body" :stroke="stroke" stroke-width="3" stroke-linejoin="round" />
    <path d="M28 70c6-16 22-26 42-26h20l-4 22H30z" :fill="glass" />
    <circle cx="84" cy="56" r="4" :fill="accent" />
    <path d="M24 86h70" :stroke="road" stroke-width="6" stroke-linecap="round" opacity=".9" />
  </svg>
</template>
