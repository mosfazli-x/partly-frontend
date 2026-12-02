<script setup lang="ts">
/** Order card shared by the customer, vendor and administrator order lists. */
const props = defineProps<{
  order: any
  role: 'admin' | 'vendor' | 'customer'
  saving?: boolean
}>()
const emit = defineEmits<{ advance: [order: any, status: string] }>()
const { money } = useMarketplace()

const expanded = ref(false)
const items = computed(() => props.order?.items || [])
const itemCount = computed(() => items.value.reduce((sum: number, item: any) => sum + Number(item.quantity || 0), 0))
const nextStatuses = computed(() => {
  const map: Record<string, string[]> = {
    PENDING: ['PROCESSING', 'CANCELLED'],
    PROCESSING: ['SHIPPED', 'CANCELLED'],
    SHIPPED: ['DELIVERED'],
    DELIVERED: [],
    CANCELLED: [],
  }
  return props.role === 'customer' ? [] : map[props.order?.status] || []
})
const actionTone: Record<string, string> = {
  PROCESSING: 'is-progress',
  SHIPPED: 'is-progress',
  DELIVERED: 'is-approve',
  CANCELLED: 'is-reject',
}
const tone = computed(() => consoleStatusTone(props.order?.status))
const toneClasses = computed(() => CONSOLE_TONE_CLASS[tone.value])
const stageLabels: Record<string, string> = { PENDING: 'ثبت', PROCESSING: 'آماده‌سازی', SHIPPED: 'ارسال', DELIVERED: 'تحویل' }
const stage = computed(() => consoleStageIndex(props.order?.status))
const cancelled = computed(() => props.order?.status === 'CANCELLED')
function stageState(key: string) {
  const target = consoleStageIndex(key)
  if (cancelled.value) return 'is-off'
  if (target < stage.value) return 'is-done'
  if (target === stage.value) return 'is-current'
  return 'is-off'
}
</script>

<template>
  <article class="mg-order" :class="`tone-${tone}`">
    <span class="mg-order-rail" aria-hidden="true" />

    <header class="mg-order-head">
      <div class="min-w-0">
        <p class="mg-order-id">
          سفارش <span dir="ltr">#{{ shortOrderId(order.id) }}</span>
        </p>
        <p class="mg-order-date">{{ consoleDateTime(order.createdAt) }} · {{ consoleRelativeTime(order.createdAt) }}</p>
      </div>
      <div class="mg-order-head-side">
        <ManageStatusPill :status="order.status" />
        <span class="mg-order-total">{{ money(order.total) }}</span>
      </div>
    </header>

    <div class="mg-order-progress" :class="{ 'is-cancelled': cancelled }">
      <div v-for="key in CONSOLE_ORDER_STAGES" :key="key" class="mg-progress-step" :class="stageState(key)">
        <span class="mg-progress-dot" aria-hidden="true" />
        <span class="mg-progress-label">{{ stageLabels[key] }}</span>
      </div>
    </div>

    <div class="mg-order-grid">
      <div class="mg-order-cell">
        <span class="mg-order-label"><UiIcon name="user" :size="12" /> گیرنده</span>
        <span class="mg-order-value">{{ order.name }}</span>
        <span class="mg-order-sub" dir="ltr">{{ order.phone }}</span>
      </div>

      <div class="mg-order-cell is-wide">
        <span class="mg-order-label"><UiIcon name="location" :size="12" /> نشانی</span>
        <span class="mg-order-value is-clamp" :title="order.address">{{ order.address }}</span>
        <span class="mg-order-sub">کد پستی <span dir="ltr">{{ order.postalCode }}</span></span>
      </div>

      <div class="mg-order-cell">
        <span class="mg-order-label"><UiIcon name="package" :size="12" /> اقلام</span>
        <span class="mg-order-value">{{ itemCount.toLocaleString('fa-IR') }} عدد</span>
        <span class="mg-order-sub">{{ items.length.toLocaleString('fa-IR') }} قلم کالا</span>
      </div>
    </div>

    <div class="mg-order-items">
      <button type="button" class="mg-order-toggle" :aria-expanded="expanded" @click="expanded = !expanded">
        <span class="mg-item-stack" aria-hidden="true">
          <img v-for="item in items.slice(0, 3)" :key="item.id" :src="item.image" alt="" loading="lazy">
        </span>
        <span class="mg-order-toggle-text">{{ expanded ? 'بستن اقلام' : 'نمایش اقلام سفارش' }}</span>
        <UiIcon name="chevron-down" :size="13" class="mg-order-toggle-icon" :class="{ 'is-open': expanded }" />
      </button>

      <ul v-if="expanded" class="mg-order-lines">
        <li v-for="item in items" :key="item.id" class="mg-order-line">
          <img v-if="item.image" :src="item.image" :alt="item.name" class="mg-order-line-img" loading="lazy">
          <span class="min-w-0 flex-1">
            <span class="mg-order-line-name">{{ item.name }}</span>
            <span class="mg-order-line-meta">
              <span>×{{ Number(item.quantity).toLocaleString('fa-IR') }}</span>
              <span dir="ltr" class="font-code text-[9px]">{{ item.sku }}</span>
              <ManageStatusPill :status="item.status" size="sm" />
            </span>
          </span>
          <span class="mg-order-line-price">{{ money(Number(item.price) * Number(item.quantity)) }}</span>
        </li>
      </ul>
    </div>

    <footer class="mg-order-foot">
      <p v-if="order.note" class="mg-order-note" :title="order.note">
        <UiIcon name="receipt" :size="11" />
        {{ order.note }}
      </p>
      <div class="ms-auto flex flex-wrap items-center gap-1.5">
        <NuxtLink v-if="role === 'customer'" :to="`/orders/${order.id}`" class="mg-btn is-sm">
          <UiIcon name="eye" :size="13" />
          پیگیری سفارش
        </NuxtLink>
        <button
          v-for="status in nextStatuses"
          :key="status"
          type="button"
          class="mg-btn is-sm"
          :class="actionTone[status]"
          :disabled="saving"
          @click="emit('advance', order, status)"
        >
          {{ status === 'CANCELLED' ? 'لغو سفارش' : status === 'PROCESSING' ? 'شروع آماده‌سازی' : status === 'SHIPPED' ? 'ثبت ارسال' : 'تحویل شد' }}
        </button>
        <span v-if="!nextStatuses.length && role !== 'customer'" class="mg-order-final">پایان فرایند</span>
      </div>
    </footer>
  </article>
</template>

<style scoped>
.mg-order {
  position: relative;
  overflow: hidden;
  border: 1px solid rgb(var(--c-line));
  border-radius: 16px;
  background: #fff;
  transition: border-color .16s, box-shadow .16s;
}
.mg-order:hover { border-color: rgb(var(--c-teal-soft)); box-shadow: 0 16px 34px -28px rgba(18, 49, 47, .6); }
.mg-order-rail { position: absolute; inset-block: 0; inset-inline-start: 0; width: 3px; }
.mg-order.tone-green .mg-order-rail { background: rgb(var(--c-green)); }
.mg-order.tone-amber .mg-order-rail { background: rgb(var(--c-amber)); }
.mg-order.tone-blue .mg-order-rail { background: rgb(var(--c-blue)); }
.mg-order.tone-violet .mg-order-rail { background: rgb(var(--c-violet)); }
.mg-order.tone-coral .mg-order-rail { background: rgb(var(--c-coral)); }
.mg-order.tone-muted .mg-order-rail { background: rgb(var(--c-subtle)); }

.mg-order-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 11px 15px 10px;
  border-bottom: 1px solid rgb(var(--c-hair));
  background: rgb(var(--c-bg) / .5);
}
.mg-order-id { font-size: 12.5px; font-weight: 900; color: rgb(var(--c-ink)); }
.mg-order-date { margin-top: 1px; font-size: 10px; font-weight: 600; color: rgb(var(--c-muted)); }
.mg-order-head-side { display: flex; align-items: center; gap: 9px; }
.mg-order-total { font-size: 12.5px; font-weight: 900; color: rgb(var(--c-ink)); white-space: nowrap; }

.mg-order-progress { display: flex; align-items: center; padding: 10px 18px 2px; }
.mg-progress-step { position: relative; display: flex; flex: 1; flex-direction: column; align-items: center; gap: 3px; }
.mg-progress-step::before { content: ''; position: absolute; top: 4px; inset-inline: 50% -50%; height: 2px; background: rgb(var(--c-hair)); }
.mg-progress-step:last-child::before { display: none; }
.mg-progress-dot { position: relative; z-index: 1; width: 9px; height: 9px; border-radius: 50%; background: #fff; border: 2px solid rgb(var(--c-line)); }
.mg-progress-label { font-size: 8.5px; font-weight: 700; color: rgb(var(--c-subtle)); }
.mg-progress-step.is-done .mg-progress-dot { background: rgb(var(--c-teal)); border-color: rgb(var(--c-teal)); }
.mg-progress-step.is-done::before { background: rgb(var(--c-teal-soft)); }
.mg-progress-step.is-done .mg-progress-label { color: rgb(var(--c-teal-deep)); }
.mg-progress-step.is-current .mg-progress-dot { background: #fff; border-color: rgb(var(--c-orange)); box-shadow: 0 0 0 3px rgb(var(--c-orange-soft)); }
.mg-progress-step.is-current .mg-progress-label { color: rgb(var(--c-orange-text)); font-weight: 800; }
.mg-order-progress.is-cancelled .mg-progress-step { opacity: .4; }

.mg-order-grid { display: grid; grid-template-columns: minmax(0, .9fr) minmax(0, 1.4fr) minmax(0, .7fr); gap: 12px; padding: 10px 15px 12px; }
.mg-order-cell { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.mg-order-label { display: inline-flex; align-items: center; gap: 4px; font-size: 9.5px; font-weight: 800; color: rgb(var(--c-subtle)); }
.mg-order-value { font-size: 11px; font-weight: 700; color: rgb(var(--c-ink)); }
.mg-order-value.is-clamp { overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.mg-order-sub { font-size: 9.5px; font-weight: 600; color: rgb(var(--c-muted)); }

.mg-order-items { padding: 0 15px 12px; }
.mg-order-toggle { display: inline-flex; align-items: center; gap: 8px; height: 29px; padding-inline: 8px; border: 1px solid rgb(var(--c-line)); border-radius: 9px; background: #fff; color: rgb(var(--c-muted)); font-size: 10.5px; font-weight: 700; }
.mg-order-toggle:hover { border-color: rgb(var(--c-teal)); color: rgb(var(--c-teal-deep)); }
.mg-order-toggle-icon { transition: transform .18s; }
.mg-order-toggle-icon.is-open { transform: rotate(180deg); }
.mg-item-stack { display: flex; }
.mg-item-stack img { width: 18px; height: 18px; border-radius: 5px; border: 1px solid #fff; background: #fff; object-fit: contain; margin-inline-start: -5px; }
.mg-item-stack img:first-child { margin-inline-start: 0; }

.mg-order-lines { display: flex; flex-direction: column; margin-top: 9px; border: 1px solid rgb(var(--c-hair)); border-radius: 12px; overflow: hidden; }
.mg-order-line { display: flex; align-items: center; gap: 9px; padding: 8px 10px; border-bottom: 1px solid rgb(var(--c-hair)); }
.mg-order-line:last-child { border-bottom: 0; }
.mg-order-line-img { width: 30px; height: 30px; flex: none; border-radius: 8px; border: 1px solid rgb(var(--c-hair)); background: #fff; object-fit: contain; padding: 2px; }
.mg-order-line-name { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11px; font-weight: 700; color: rgb(var(--c-ink)); }
.mg-order-line-meta { display: flex; align-items: center; gap: 7px; margin-top: 1px; font-size: 9.5px; font-weight: 600; color: rgb(var(--c-muted)); }
.mg-order-line-price { flex: none; font-size: 10.5px; font-weight: 800; color: rgb(var(--c-ink)); white-space: nowrap; }

.mg-order-foot { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 9px 15px; border-top: 1px solid rgb(var(--c-hair)); background: rgb(var(--c-bg) / .4); }
.mg-order-note { display: inline-flex; align-items: center; gap: 4px; max-width: 320px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 10px; font-weight: 600; color: rgb(var(--c-muted)); }
.mg-order-final { font-size: 10px; font-weight: 700; color: rgb(var(--c-subtle)); }

.mg-btn.is-progress { border-color: transparent; background: rgb(var(--c-blue-soft)); color: rgb(var(--c-blue)); }
.mg-btn.is-progress:hover:not(:disabled) { background: rgb(var(--c-blue)); color: #fff; }

@media (max-width: 760px) {
  .mg-order-grid { grid-template-columns: minmax(0, 1fr); gap: 9px; }
  .mg-order-note { display: none; }
  .mg-order-progress { padding-inline: 14px; }
}
</style>
