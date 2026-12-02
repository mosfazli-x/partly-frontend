<script setup lang="ts">
/** Compact, scrollable navigation used below the top bar on small screens. */
const props = defineProps<{
  groups: { label: string; items: { key: string; label: string; icon: string; badge?: number }[] }[]
  active: string
}>()
const emit = defineEmits<{ select: [key: string] }>()
const items = computed(() => props.groups.flatMap(group => group.items))
</script>

<template>
  <div class="mg-nav-wrap">
    <nav class="mg-nav" aria-label="منوی کنسول">
      <button
        v-for="item in items"
        :key="item.key"
        type="button"
        class="mg-nav-item"
        :class="{ 'is-active': active === item.key }"
        :aria-current="active === item.key ? 'page' : undefined"
        @click="emit('select', item.key)"
      >
        <UiIcon :name="item.icon" :size="15" :stroke="1.9" />
        <span>{{ item.label }}</span>
        <span v-if="item.badge" class="mg-nav-badge">{{ item.badge.toLocaleString('fa-IR') }}</span>
      </button>
    </nav>
  </div>
</template>

<style scoped>
.mg-nav-wrap { position: relative; }
.mg-nav-wrap::after {
  content: '';
  position: absolute;
  inset-block: 0;
  inset-inline-end: 0;
  width: 26px;
  background: linear-gradient(to left, rgb(var(--c-bg)), transparent);
  pointer-events: none;
}
.mg-nav {
  display: flex;
  gap: 5px;
  overflow-x: auto;
  padding: 2px 2px 4px;
  scrollbar-width: none;
}
.mg-nav::-webkit-scrollbar { display: none; }
.mg-nav-item {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding-inline: 12px;
  border: 1px solid rgb(var(--c-line));
  border-radius: 999px;
  background: #fff;
  color: rgb(var(--c-muted));
  font-size: 11.5px;
  font-weight: 800;
  white-space: nowrap;
  transition: background .16s, color .16s, border-color .16s;
}
.mg-nav-item:hover { border-color: rgb(var(--c-teal-soft)); color: rgb(var(--c-teal-deep)); }
.mg-nav-item.is-active {
  border-color: transparent;
  background: rgb(var(--c-night));
  color: #fff;
}
.mg-nav-badge {
  display: inline-grid;
  place-items: center;
  min-width: 18px;
  height: 18px;
  padding-inline: 5px;
  border-radius: 999px;
  background: rgb(var(--c-orange));
  color: #fff;
  font-size: 9.5px;
  font-weight: 900;
}
</style>
