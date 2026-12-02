<script setup lang="ts">
/** Status chip with a coloured dot; one vocabulary for orders, products and users. */
const props = withDefaults(defineProps<{ status?: string | null; label?: string; size?: 'sm' | 'md' }>(), { status: '', label: '', size: 'md' })
const tone = computed(() => consoleStatusTone(props.status))
const classes = computed(() => CONSOLE_TONE_CLASS[tone.value])
const text = computed(() => props.label || consoleLabel(props.status))
</script>

<template>
  <span class="mg-pill" :class="[classes.chip, size === 'sm' ? 'is-sm' : '']">
    <span class="mg-pill-dot" :class="classes.dot" aria-hidden="true" />
    {{ text }}
  </span>
</template>

<style scoped>
.mg-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 23px;
  padding-inline: 8px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 800;
  white-space: nowrap;
}
.mg-pill.is-sm { height: 20px; padding-inline: 7px; font-size: 9.5px; gap: 4px; }
.mg-pill-dot { width: 5px; height: 5px; border-radius: 50%; flex: none; box-shadow: 0 0 0 2px rgb(255 255 255 / .55); }
</style>
