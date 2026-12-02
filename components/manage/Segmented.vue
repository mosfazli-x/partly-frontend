<script setup lang="ts">
/** Pill filter group; counts keep the state of a queue visible at a glance. */
withDefaults(defineProps<{
  modelValue: string
  options: { value: string; label: string; count?: number }[]
  ariaLabel?: string
}>(), { ariaLabel: 'فیلتر' })
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
</script>

<template>
  <div class="mg-seg" role="group" :aria-label="ariaLabel">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="mg-seg-item"
      :class="{ 'is-active': modelValue === option.value }"
      :aria-pressed="modelValue === option.value"
      @click="emit('update:modelValue', option.value)"
    >
      {{ option.label }}
      <span v-if="option.count !== undefined" class="mg-seg-count">{{ option.count.toLocaleString('fa-IR') }}</span>
    </button>
  </div>
</template>

<style scoped>
.mg-seg {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border: 1px solid rgb(var(--c-line));
  border-radius: 12px;
  background: rgb(var(--c-bg));
  overflow-x: auto;
  max-width: 100%;
  scrollbar-width: none;
}
.mg-seg::-webkit-scrollbar { display: none; }
.mg-seg-item {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 5px;
  height: 30px;
  padding-inline: 10px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: rgb(var(--c-muted));
  font-size: 11px;
  font-weight: 800;
  white-space: nowrap;
  transition: background .16s, color .16s, box-shadow .16s;
}
.mg-seg-item:hover { color: rgb(var(--c-ink)); }
.mg-seg-item.is-active { background: #fff; color: rgb(var(--c-ink)); box-shadow: 0 1px 2px rgba(18, 49, 47, .12), 0 0 0 1px rgba(18, 49, 47, .04); }
.mg-seg-count {
  display: inline-grid;
  place-items: center;
  min-width: 17px;
  height: 16px;
  padding-inline: 4px;
  border-radius: 999px;
  background: rgb(var(--c-hair));
  color: rgb(var(--c-muted));
  font-size: 9px;
  font-weight: 800;
}
.mg-seg-item.is-active .mg-seg-count { background: rgb(var(--c-teal-soft)); color: rgb(var(--c-teal-deep)); }
</style>
