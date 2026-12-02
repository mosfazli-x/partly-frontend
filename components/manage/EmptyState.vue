<script setup lang="ts">
const props = withDefaults(defineProps<{
  icon?: string
  title: string
  description?: string
  tone?: ConsoleTone
  compact?: boolean
}>(), { icon: 'inbox', description: '', tone: 'muted', compact: false })
const classes = computed(() => CONSOLE_TONE_CLASS[props.tone])
</script>

<template>
  <div class="mg-empty" :class="{ 'is-compact': compact }">
    <span class="mg-empty-mark" :class="classes.soft">
      <span class="mg-empty-ring" aria-hidden="true" />
      <UiIcon :name="icon" :size="compact ? 22 : 26" :stroke="1.6" :class="classes.ink" />
    </span>
    <p class="mg-empty-title">{{ title }}</p>
    <p v-if="description" class="mg-empty-text">{{ description }}</p>
    <div v-if="$slots.default" class="mt-1">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.mg-empty { display: flex; flex-direction: column; align-items: center; gap: 5px; padding: 46px 20px; text-align: center; }
.mg-empty.is-compact { padding: 30px 16px; }
.mg-empty-mark {
  position: relative;
  display: grid;
  place-items: center;
  width: 58px;
  height: 58px;
  margin-bottom: 5px;
  border-radius: 20px;
}
.is-compact .mg-empty-mark { width: 48px; height: 48px; border-radius: 16px; }
.mg-empty-ring {
  position: absolute;
  inset: -6px;
  border-radius: 24px;
  border: 1px dashed currentColor;
  opacity: .28;
}
.mg-empty-title { font-size: 13.5px; font-weight: 900; color: rgb(var(--c-ink)); }
.is-compact .mg-empty-title { font-size: 12.5px; }
.mg-empty-text { max-width: 350px; font-size: 11.5px; font-weight: 600; line-height: 1.95; color: rgb(var(--c-muted)); }
</style>
