<script setup lang="ts">
/** Hierarchical category management with inherited classification codes. */
const props = withDefaults(defineProps<{
  categories: any[]
  saving: boolean
  busy: boolean
}>(), { categories: () => [] })
const emit = defineEmits<{
  create: []
  edit: [node: any]
  addChild: [node: any]
  remove: [node: any]
}>()

const search = ref('')
const tree = ref<any>(null)
const view = computed(() => filterCategoryTree(props.categories as any, search.value))
const counts = computed(() => countCategoryTree(props.categories as any))
const visibleCount = computed(() => flattenCategoryTree(view.value as any).length)

const tiles = computed(() => [
  { key: 'total', label: 'کل دسته‌بندی‌ها', value: counts.value.total, tone: 'teal' as ConsoleTone },
  { key: 'car', label: 'تجهیزات خودرو', value: counts.value.car, tone: 'blue' as ConsoleTone },
  { key: 'moto', label: 'تجهیزات موتورسیکلت', value: counts.value.motorcycle, tone: 'violet' as ConsoleTone },
  { key: 'uncoded', label: 'بدون کد', value: counts.value.uncoded, tone: 'orange' as ConsoleTone },
])
</script>

<template>
  <section class="grid gap-4">
    <header class="mg-page-head">
      <div>
        <p class="mg-eyebrow">ساختار کاتالوگ</p>
        <h2 class="mg-page-title">دسته‌بندی‌ها</h2>
        <p class="mg-page-sub">ساختار درختی کاتالوگ را بسازید. کد سه‌رقمی ریشه به همه زیرشاخه‌ها ارث می‌رسد.</p>
      </div>
      <button type="button" class="btn-teal btn-md" @click="emit('create')">
        <UiIcon name="plus" :size="16" :stroke="2.6" />
        دسته‌بندی جدید
      </button>
    </header>

    <div class="mg-summary">
      <div v-for="tile in tiles" :key="tile.key" class="mg-summary-item">
        <span class="mg-summary-dot" :class="CONSOLE_TONE_CLASS[tile.tone].dot" aria-hidden="true" />
        <span class="mg-summary-label">{{ tile.label }}</span>
        <span class="mg-summary-value">{{ consoleNumber(tile.value) }}</span>
      </div>
    </div>

    <div class="mg-card">
      <div class="mg-card-head">
        <div>
          <h3 class="mg-card-title">درخت دسته‌بندی‌ها</h3>
          <p class="mg-card-sub">هر شاخه را باز کنید تا زیرشاخه‌ها جدا نمایش داده شوند.</p>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="mg-count-badge">{{ consoleNumber(visibleCount) }} دسته</span>
          <button v-if="!search" type="button" class="mg-btn is-sm" @click="tree?.openAll()">باز کردن همه</button>
          <button v-if="!search" type="button" class="mg-btn is-sm" @click="tree?.closeAll()">بستن همه</button>
        </div>
      </div>

      <div class="mg-toolbar">
        <div class="mg-toolbar-search">
          <ManageSearchField v-model="search" placeholder="جستجو با نام، شناسه یا کد دسته‌بندی…" aria-label="جستجو در دسته‌بندی‌ها" />
        </div>
        <div class="mg-code-legend">
          <span class="mg-code-chip is-car">۱۰۱–۱۹۹ خودرو</span>
          <span class="mg-code-chip is-moto">۲۰۱–۲۹۹ موتورسیکلت</span>
        </div>
      </div>

      <div v-if="busy" class="grid gap-2 p-4">
        <div v-for="index in 6" :key="index" class="skel h-10 rounded-lg" />
      </div>

      <div v-else-if="!view.length" class="p-4">
        <ManageEmptyState
          icon="layers"
          :title="categories.length ? 'دسته‌بندی‌ای با این جستجو پیدا نشد' : 'هنوز دسته‌بندی‌ای ساخته نشده است'"
          :description="categories.length ? 'عبارت جستجو را تغییر دهید.' : 'با ساخت نخستین دسته‌بندی ریشه، ساختار کاتالوگ را آغاز کنید.'"
          tone="teal"
        >
          <button v-if="!categories.length" type="button" class="btn-teal btn-sm" @click="emit('create')">دسته‌بندی جدید</button>
        </ManageEmptyState>
      </div>

      <div v-else class="mg-tree-wrap">
        <CategoryTree ref="tree" :nodes="view" :selectable="false" :expand-all="!!search" show-codes show-counts>
          <template #actions="{ node }">
            <button type="button" class="tree-action" :disabled="saving" title="افزودن زیرشاخه" :aria-label="`افزودن زیرشاخه به ${node.name}`" @click.stop="emit('addChild', node)">
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M8 3v10M3 8h10" stroke-linecap="round" /></svg>
            </button>
            <button type="button" class="tree-action" :disabled="saving" title="ویرایش" :aria-label="`ویرایش ${node.name}`" @click.stop="emit('edit', node)">
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m11.2 2.4 2.4 2.4-8 8-3 .6.6-3 8-8Z" stroke-linejoin="round" /></svg>
            </button>
            <button type="button" class="tree-action is-danger" :disabled="saving" title="حذف" :aria-label="`حذف ${node.name}`" @click.stop="emit('remove', node)">
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 4.5h10M6 4.5V3h4v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5M6.8 7v3.6M9.2 7v3.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
            </button>
          </template>
        </CategoryTree>
      </div>
    </div>
  </section>
</template>

<style scoped>
.mg-count-badge { display: inline-flex; align-items: center; height: 24px; padding-inline: 9px; border-radius: 999px; background: rgb(var(--c-teal-soft)); color: rgb(var(--c-teal-deep)); font-size: 10px; font-weight: 800; }

.mg-code-legend { display: flex; flex-wrap: wrap; gap: 5px; }
.mg-code-chip { display: inline-flex; align-items: center; height: 22px; padding-inline: 8px; border-radius: 999px; font-size: 9.5px; font-weight: 800; }
.mg-code-chip.is-car { background: rgb(var(--c-blue-soft)); color: rgb(var(--c-blue)); }
.mg-code-chip.is-moto { background: rgb(var(--c-violet-soft)); color: rgb(var(--c-violet)); }

.mg-tree-wrap { max-height: 64vh; overflow-y: auto; padding: 8px 10px 12px; }
.mg-tree-wrap :deep(.tree-action) { display: grid; place-items: center; width: 28px; height: 28px; border: 0; border-radius: 7px; background: transparent; color: rgb(var(--c-muted)); }
.mg-tree-wrap :deep(.tree-action:hover) { background: rgb(var(--c-hair)); color: rgb(var(--c-teal-deep)); }
.mg-tree-wrap :deep(.tree-action.is-danger:hover) { background: rgb(var(--c-coral-soft)); color: rgb(var(--c-coral)); }
.mg-tree-wrap :deep(.tree-action svg) { width: 15px; height: 15px; }
.mg-tree-wrap :deep(.tree-row:hover) { background: rgb(var(--c-bg)); }
.mg-tree-wrap :deep(.tree-code) { background: rgb(var(--c-blue-soft)); color: rgb(var(--c-blue)); }
</style>
