<script setup lang="ts">
/** Order pipeline for customers, vendors and administrators. */
const props = withDefaults(defineProps<{
  items: any[]
  role: 'admin' | 'vendor' | 'customer'
  busy: boolean
  saving: boolean
}>(), { items: () => [] })
const emit = defineEmits<{ advance: [order: any, status: string] }>()

const query = ref('')
const statusFilter = ref('ALL')
const limit = ref(8)
const { money } = useMarketplace()

const countOf = (status: string) => props.items.filter(item => item.status === status).length
const statusOptions = computed(() => [
  { value: 'ALL', label: 'همه', count: props.items.length },
  { value: 'PENDING', label: 'در انتظار', count: countOf('PENDING') },
  { value: 'PROCESSING', label: 'آماده‌سازی', count: countOf('PROCESSING') },
  { value: 'SHIPPED', label: 'ارسال', count: countOf('SHIPPED') },
  { value: 'DELIVERED', label: 'تحویل', count: countOf('DELIVERED') },
  { value: 'CANCELLED', label: 'لغو', count: countOf('CANCELLED') },
])

const needle = computed(() => normalizeCategoryText(query.value))
const filtered = computed(() => props.items
  .filter(item => statusFilter.value === 'ALL' || item.status === statusFilter.value)
  .filter(item => {
    if (!needle.value) return true
    const haystack = normalizeCategoryText([
      item.id, shortOrderId(item.id), item.name, item.phone, item.address,
      ...(item.items || []).map((line: any) => line.name),
    ].join(' '))
    return haystack.includes(needle.value)
  })
  .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()))
const visible = computed(() => filtered.value.slice(0, limit.value))
const hasMore = computed(() => filtered.value.length > limit.value)
watch([query, statusFilter], () => { limit.value = 8 })

const openValue = computed(() => props.items
  .filter(item => ['PENDING', 'PROCESSING', 'SHIPPED'].includes(item.status))
  .reduce((sum, item) => sum + Number(item.total || 0), 0))
const totalValue = computed(() => props.items
  .reduce((sum, item) => sum + Number(item.total || 0), 0))

const summary = computed(() => {
  if (props.role === 'customer') {
    return [
      { key: 'all', label: 'کل سفارش‌ها', value: consoleNumber(props.items.length), tone: 'teal' as ConsoleTone },
      { key: 'open', label: 'در جریان', value: consoleNumber(props.items.filter(item => ['PENDING', 'PROCESSING', 'SHIPPED'].includes(item.status)).length), tone: 'blue' as ConsoleTone },
      { key: 'delivered', label: 'تحویل‌شده', value: consoleNumber(countOf('DELIVERED')), tone: 'green' as ConsoleTone },
      { key: 'spend', label: 'مجموع خرید', value: money(totalValue.value), tone: 'violet' as ConsoleTone },
    ]
  }
  return [
    { key: 'all', label: 'کل سفارش‌ها', value: consoleNumber(props.items.length), tone: 'teal' as ConsoleTone },
    { key: 'value', label: 'ارزش در جریان', value: money(openValue.value), tone: 'orange' as ConsoleTone },
    { key: 'pending', label: 'در انتظار اقدام', value: consoleNumber(countOf('PENDING')), tone: 'amber' as ConsoleTone },
    { key: 'delivered', label: 'تحویل‌شده', value: consoleNumber(countOf('DELIVERED')), tone: 'green' as ConsoleTone },
  ]
})
</script>

<template>
  <section class="grid gap-4">
    <header class="mg-page-head">
      <div>
        <p class="mg-eyebrow">عملیات فروش</p>
        <h2 class="mg-page-title">{{ role === 'customer' ? 'سفارش‌های من' : 'مدیریت سفارش‌ها' }}</h2>
        <p class="mg-page-sub">
          {{ role === 'customer'
            ? 'وضعیت پردازش و ارسال هر سفارش را پیگیری کنید.'
            : role === 'vendor'
              ? 'سفارش‌های مربوط به کالاهای شما؛ تنها اقلام فروشگاه شما نمایش داده می‌شود.'
              : 'چرخه کامل سفارش‌ها از ثبت تا تحویل، همراه با جزئیات هر قلم.' }}
        </p>
      </div>
      <div v-if="role !== 'customer'" class="mg-head-note">
        <span class="mg-head-note-icon"><UiIcon name="wallet" :size="15" /></span>
        <span>
          <span class="mg-head-note-label">ارزش سفارش‌های باز</span>
          <span class="mg-head-note-value">{{ money(openValue) }}</span>
        </span>
      </div>
    </header>

    <div class="mg-summary">
      <div v-for="cell in summary" :key="cell.key" class="mg-summary-item">
        <span class="mg-summary-dot" :class="CONSOLE_TONE_CLASS[cell.tone].dot" aria-hidden="true" />
        <span class="mg-summary-label">{{ cell.label }}</span>
        <span class="mg-summary-value">{{ cell.value }}</span>
      </div>
    </div>

    <div class="mg-card">
      <div class="mg-toolbar">
        <div class="mg-toolbar-search">
          <ManageSearchField v-model="query" placeholder="جستجوی شماره سفارش، نام یا کالا…" aria-label="جستجو در سفارش‌ها" />
        </div>
        <ManageSegmented v-model="statusFilter" :options="statusOptions" aria-label="فیلتر وضعیت سفارش" />
        <p class="mg-result-count">{{ consoleNumber(filtered.length) }} سفارش</p>
      </div>

      <div v-if="busy" class="grid gap-3 p-4">
        <div v-for="index in 4" :key="index" class="skel h-36 rounded-2xl" />
      </div>

      <div v-else-if="!filtered.length" class="p-4">
        <ManageEmptyState
          icon="receipt"
          :title="items.length ? 'سفارشی با این فیلترها پیدا نشد' : 'هنوز سفارشی ثبت نشده است'"
          :description="items.length ? 'وضعیت یا عبارت جستجو را تغییر دهید.' : 'با ثبت نخستین سفارش، پیگیری و مدیریت آن از همین صفحه آغاز می‌شود.'"
          tone="orange"
        />
      </div>

      <div v-else class="grid gap-3 p-3 sm:p-4">
        <ManageOrderCard
          v-for="order in visible"
          :key="order.id"
          :order="order"
          :role="role"
          :saving="saving"
          @advance="(item, status) => emit('advance', item, status)"
        />
        <div v-if="hasMore" class="flex justify-center pt-1">
          <button type="button" class="mg-btn" @click="limit += 8">
            نمایش سفارش‌های بیشتر
            <span class="text-ui-subtle">({{ consoleNumber(filtered.length - visible.length) }})</span>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.mg-head-note {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8px 12px;
  border: 1px solid rgb(var(--c-line));
  border-radius: 14px;
  background: #fff;
}
.mg-head-note-icon { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 10px; background: rgb(var(--c-green-soft)); color: rgb(var(--c-green)); }
.mg-head-note-label { display: block; font-size: 9.5px; font-weight: 700; color: rgb(var(--c-muted)); }
.mg-head-note-value { display: block; font-size: 12.5px; font-weight: 900; color: rgb(var(--c-ink)); }
</style>
