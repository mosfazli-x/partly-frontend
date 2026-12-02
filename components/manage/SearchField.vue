<script setup lang="ts">
withDefaults(defineProps<{ modelValue: string; placeholder?: string; ariaLabel?: string }>(), {
  placeholder: 'جستجو…',
  ariaLabel: 'جستجو',
})
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
const input = ref<HTMLInputElement | null>(null)

// "/" focuses the list search, matching the key cap shown inside the field.
function onKeydown(event: KeyboardEvent) {
  if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return
  const target = event.target as HTMLElement | null
  if (target && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return
  event.preventDefault()
  input.value?.focus()
}
onMounted(() => document.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))
</script>

<template>
  <label class="mg-search">
    <UiIcon name="search" :size="15" class="mg-search-icon" />
    <input
      ref="input"
      :value="modelValue"
      type="search"
      :placeholder="placeholder"
      :aria-label="ariaLabel"
      autocomplete="off"
      @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    >
    <button v-if="modelValue" type="button" class="mg-search-clear" aria-label="پاک کردن جستجو" @click="emit('update:modelValue', ''); input?.focus()">
      <UiIcon name="close" :size="11" :stroke="2.6" />
    </button>
    <span v-else class="mg-search-key" aria-hidden="true">/</span>
  </label>
</template>

<style scoped>
.mg-search {
  display: flex;
  align-items: center;
  gap: 7px;
  height: 36px;
  min-width: 0;
  padding-inline: 10px;
  border: 1px solid rgb(var(--c-line));
  border-radius: 11px;
  background: #fff;
  transition: border-color .16s, box-shadow .16s;
}
.mg-search:focus-within { border-color: rgb(var(--c-teal)); box-shadow: 0 0 0 3px rgb(var(--c-teal-soft) / .55); }
.mg-search-icon { color: rgb(var(--c-subtle)); flex: none; }
.mg-search input {
  flex: 1;
  min-width: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font-size: 12px;
  font-weight: 600;
  outline: none;
}
.mg-search input::-webkit-search-cancel-button { display: none; }
.mg-search-clear {
  display: grid;
  place-items: center;
  flex: none;
  width: 19px;
  height: 19px;
  border: 0;
  border-radius: 999px;
  background: rgb(var(--c-hair));
  color: rgb(var(--c-muted));
}
.mg-search-clear:hover { background: rgb(var(--c-subtle)); color: #fff; }
.mg-search-key {
  flex: none;
  display: grid;
  place-items: center;
  width: 18px;
  height: 18px;
  border-radius: 5px;
  border: 1px solid rgb(var(--c-line));
  background: rgb(var(--c-bg));
  color: rgb(var(--c-subtle));
  font-size: 10px;
  font-weight: 700;
}
</style>
