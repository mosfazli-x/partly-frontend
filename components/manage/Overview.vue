<script setup lang="ts">
/**
 * The console overview. It answers three questions at a glance:
 * how is the business doing, what needs attention right now, and what
 * moved recently. Customers get a lighter, order-focused variant.
 */
type StatCard = {
  key: string
  label: string
  value: string
  unit?: string
  icon: string
  tone: ConsoleTone
  hint: string
  series?: number[]
  trend?: number | null
}

const props = withDefaults(defineProps<{
  role: 'admin' | 'vendor' | 'customer'
  dashboard: any
  orders: any[]
  busy: boolean
  user: any
  saving?: boolean
}>(), { orders: () => [], saving: false })
const emit = defineEmits<{
  navigate: [tab: string]
  productStatus: [product: any, status: string]
  userStatus: [user: any, status: string]
}>()
const { money } = useMarketplace()

const metric = ref<'revenue' | 'orders'>('revenue')
const stats = computed(() => props.dashboard?.stats || {})
const series = computed<any[]>(() => props.dashboard?.series || [])
const ordersSeries = computed(() => seriesValues(series.value, 'orders'))
const revenueSeries = computed(() => seriesValues(series.value, 'revenue'))
const chartValues = computed(() => metric.value === 'revenue' ? revenueSeries.value : ordersSeries.value)
const chartLabels = computed(() => series.value.map(point => consoleShortDate(point.date)))
const chartTotal = computed(() => chartValues.value.reduce((sum, value) => sum + value, 0))
const formatChart = (value: number) => metric.value === 'revenue' ? money(value) : `${consoleNumber(value)} سفارش`
const formatAxis = (value: number) => metric.value === 'revenue' ? consoleCompact(value) : consoleNumber(value)

const isCustomer = computed(() => props.role === 'customer')
const isAdmin = computed(() => props.role === 'admin')

const todayRevenue = computed(() => revenueSeries.value.at(-1) || 0)
const todayOrders = computed(() => ordersSeries.value.at(-1) || 0)

const cards = computed<StatCard[]>(() => {
  if (isCustomer.value) {
    const list = props.orders || []
    const total = list.reduce((sum, order) => sum + Number(order.total || 0), 0)
    const active = list.filter(order => ['PENDING', 'PROCESSING', 'SHIPPED'].includes(order.status)).length
    const delivered = list.filter(order => order.status === 'DELIVERED').length
    return [
      { key: 'total', label: 'مجموع خرید', value: money(total), icon: 'wallet', tone: 'green', hint: 'بر پایه همه سفارش‌ها' },
      { key: 'orders', label: 'سفارش‌ها', value: consoleNumber(list.length), icon: 'receipt', tone: 'teal', hint: 'از ابتدا تا امروز' },
      { key: 'active', label: 'در جریان', value: consoleNumber(active), icon: 'truck', tone: 'blue', hint: 'در انتظار یا در حال ارسال' },
      { key: 'delivered', label: 'تحویل‌شده', value: consoleNumber(delivered), icon: 'check-circle', tone: 'violet', hint: 'سفارش‌های تکمیل‌شده' },
    ]
  }

  const base: StatCard[] = [
    {
      key: 'revenue',
      label: 'درآمد تحویل‌شده',
      value: money(stats.value.revenue),
      icon: 'wallet',
      tone: 'green',
      hint: `${money(todayRevenue.value)} فروش امروز`,
      series: revenueSeries.value,
      trend: seriesMomentum(revenueSeries.value),
    },
    {
      key: 'orders',
      label: 'سفارش‌ها',
      value: consoleNumber(stats.value.orders),
      icon: 'receipt',
      tone: 'orange',
      hint: `${consoleNumber(todayOrders.value)} سفارش امروز`,
      series: ordersSeries.value,
      trend: seriesMomentum(ordersSeries.value),
    },
    {
      key: 'products',
      label: 'کالاها',
      value: consoleNumber(stats.value.products),
      icon: 'package',
      tone: 'teal',
      hint: `${consoleNumber(stats.value.pendingProducts)} در انتظار بررسی`,
    },
  ]

  base.push(isAdmin.value
    ? { key: 'users', label: 'کاربران', value: consoleNumber(stats.value.users), icon: 'users', tone: 'blue', hint: `${consoleNumber(stats.value.newUsers)} کاربر تازه در ۳۰ روز` }
    : { key: 'lowStock', label: 'موجودی کم', value: consoleNumber(stats.value.lowStock), icon: 'alert-triangle', tone: 'coral', hint: 'کالاهایی با ۵ عدد یا کمتر' })

  return base
})

const statusRows = computed(() => {
  const counts = props.dashboard?.statusCounts || {}
  const total = CONSOLE_STATUS_ORDER.reduce((sum, key) => sum + Number(counts[key] || 0), 0)
  const short: Record<string, string> = { PENDING: 'در انتظار', PROCESSING: 'آماده‌سازی', SHIPPED: 'ارسال', DELIVERED: 'تحویل', CANCELLED: 'لغو' }
  return CONSOLE_STATUS_ORDER.map(key => ({
    key,
    label: consoleLabel(key),
    short: short[key] || consoleLabel(key),
    count: Number(counts[key] || 0),
    tone: consoleStatusTone(key),
    percent: consolePercent(Number(counts[key] || 0), total),
  }))
})
const statusTotal = computed(() => statusRows.value.reduce((sum, row) => sum + row.count, 0))
const pipelineRows = computed(() => statusRows.value.filter(row => row.key !== 'CANCELLED'))
const openOrderCount = computed(() => statusRows.value
  .filter(row => ['PENDING', 'PROCESSING', 'SHIPPED'].includes(row.key))
  .reduce((sum, row) => sum + row.count, 0))

const recentOrders = computed<any[]>(() => props.dashboard?.recentOrders || props.orders.slice(0, 5))
const pending = computed<any[]>(() => props.dashboard?.pending || [])
const approvals = computed<any[]>(() => props.dashboard?.approvals || [])
const topProducts = computed<any[]>(() => props.dashboard?.topProducts || [])
const lowStockItems = computed<any[]>(() => props.dashboard?.lowStockItems || [])
const topMax = computed(() => Math.max(1, ...topProducts.value.map(item => Number(item.revenue) || 0)))
const attentionCount = computed(() => pending.value.length + approvals.value.length)

const displayName = computed(() => props.user?.shopName || props.user?.name || 'کاربر')
const todayLabel = computed(() => consoleTodayLabel())
const greeting = computed(() => consoleGreeting())
const customerActive = computed(() => (props.orders || []).filter(order => ['PENDING', 'PROCESSING', 'SHIPPED'].includes(order.status)))

const heroTitle = computed(() => {
  if (isAdmin.value) return 'وضعیت امروز بازار در یک نگاه'
  if (props.role === 'vendor') return 'فروشگاه شما در یک نگاه'
  return 'سفارش‌های شما در یک نگاه'
})
const heroText = computed(() => {
  if (isCustomer.value) return 'سفارش‌ها، وضعیت ارسال و اطلاعات حساب را از همین‌جا مدیریت کنید.'
  if (attentionCount.value) return `${consoleNumber(attentionCount.value)} مورد نیاز به بررسی فوری دارد؛ از صف اقدام شروع کنید.`
  return 'همه موارد بررسی‌شده‌اند؛ صف کار خالی است و بازار در وضعیت پایدار قرار دارد.'
})

const heroStats = computed(() => {
  if (isCustomer.value) {
    return [
      { key: 'active', label: 'سفارش در جریان', value: consoleNumber(customerActive.value.length) },
      { key: 'delivered', label: 'تحویل‌شده', value: consoleNumber((props.orders || []).filter(order => order.status === 'DELIVERED').length) },
      { key: 'spend', label: 'مجموع خرید', value: money((props.orders || []).reduce((sum, order) => sum + Number(order.total || 0), 0)) },
    ]
  }
  return [
    { key: 'attention', label: 'در انتظار اقدام', value: consoleNumber(attentionCount.value) },
    { key: 'revenue', label: 'فروش امروز', value: money(todayRevenue.value) },
    { key: 'open', label: 'سفارش در جریان', value: consoleNumber(openOrderCount.value) },
  ]
})

const stageLabels: Record<string, string> = { PENDING: 'ثبت', PROCESSING: 'آماده‌سازی', SHIPPED: 'ارسال', DELIVERED: 'تحویل' }
function stageState(order: any, stage: string) {
  const current = consoleStageIndex(order?.status)
  const target = consoleStageIndex(stage)
  if (current < 0) return 'is-off'
  if (target < current) return 'is-done'
  if (target === current) return 'is-current'
  return 'is-off'
}
</script>

<template>
  <div class="grid gap-4">
    <!-- command hero -->
    <section class="mg-hero">
      <span class="mg-hero-orb" aria-hidden="true" />
      <span class="mg-hero-grid" aria-hidden="true" />

      <div class="mg-hero-main">
        <p class="mg-hero-eyebrow">
          <UiIcon name="calendar" :size="12" />
          {{ todayLabel }}
        </p>
        <h2 class="mg-hero-title">{{ greeting }}، {{ displayName }}</h2>
        <p class="mg-hero-text">{{ heroTitle }} — {{ heroText }}</p>

        <div class="mg-hero-actions">
          <button type="button" class="mg-hero-btn is-primary" @click="emit('navigate', 'orders')">
            <UiIcon name="receipt" :size="15" />
            {{ isCustomer ? 'سفارش‌های من' : 'مدیریت سفارش‌ها' }}
          </button>
          <button v-if="!isCustomer" type="button" class="mg-hero-btn" @click="emit('navigate', 'products')">
            <UiIcon name="package" :size="15" />
            {{ isAdmin ? 'صف بررسی کالا' : 'کالاهای من' }}
          </button>
          <button v-else type="button" class="mg-hero-btn" @click="emit('navigate', 'profile')">
            <UiIcon name="user" :size="15" />
            اطلاعات حساب
          </button>
          <NuxtLink v-if="isCustomer" to="/catalog" class="mg-hero-btn">
            <UiIcon name="store" :size="15" />
            ادامه خرید
          </NuxtLink>
        </div>
      </div>

      <div class="mg-hero-side">
        <div v-for="item in heroStats" :key="item.key" class="mg-hero-stat">
          <span class="mg-hero-stat-value">{{ item.value }}</span>
          <span class="mg-hero-stat-label">{{ item.label }}</span>
        </div>
      </div>
    </section>

    <!-- KPIs -->
    <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <template v-if="busy && !dashboard && !isCustomer">
        <div v-for="index in 4" :key="index" class="skel h-[124px] rounded-[18px]" />
      </template>
      <ManageStatCard
        v-for="card in cards"
        v-else
        :key="card.key"
        :label="card.label"
        :value="card.value"
        :icon="card.icon"
        :tone="card.tone"
        :hint="card.hint"
        :series="card.series"
        :trend="card.trend ?? null"
      />
    </div>

    <!-- customer overview -->
    <template v-if="isCustomer">
      <div class="grid items-start gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section class="mg-card">
          <header class="mg-card-head">
            <div>
              <h3 class="mg-card-title">سفارش‌های در جریان</h3>
              <p class="mg-card-sub">مسیر هر سفارش از ثبت تا تحویل</p>
            </div>
            <button type="button" class="mg-link" @click="emit('navigate', 'orders')">
              همه سفارش‌ها
              <UiIcon name="chevron-start" :size="12" />
            </button>
          </header>

          <div v-if="!customerActive.length" class="p-4">
            <ManageEmptyState icon="truck" title="سفارش در جریانی ندارید" description="وقتی سفارشی ثبت کنید، مرحله به مرحله در همین‌جا قابل پیگیری است." tone="teal">
              <NuxtLink to="/catalog" class="btn-teal btn-sm">شروع خرید</NuxtLink>
            </ManageEmptyState>
          </div>

          <ul v-else class="mg-journey-list">
            <li v-for="order in customerActive" :key="order.id" class="mg-journey">
              <div class="mg-journey-head">
                <span class="mg-journey-id">سفارش <span dir="ltr">#{{ shortOrderId(order.id) }}</span></span>
                <span class="mg-journey-amount">{{ money(order.total) }}</span>
                <ManageStatusPill :status="order.status" size="sm" />
              </div>
              <ol class="mg-steps">
                <li v-for="stage in CONSOLE_ORDER_STAGES" :key="stage" class="mg-step" :class="stageState(order, stage)">
                  <span class="mg-step-dot" aria-hidden="true" />
                  <span class="mg-step-label">{{ stageLabels[stage] }}</span>
                </li>
              </ol>
              <div class="mg-journey-foot">
                <span class="mg-journey-date">{{ consoleDateTime(order.createdAt) }}</span>
                <NuxtLink :to="`/orders/${order.id}`" class="mg-link">
                  پیگیری کامل
                  <UiIcon name="chevron-start" :size="12" />
                </NuxtLink>
              </div>
            </li>
          </ul>
        </section>

        <section class="mg-card">
          <header class="mg-card-head">
            <h3 class="mg-card-title">خلاصه حساب</h3>
            <ManageStatusPill :status="user?.status" size="sm" />
          </header>
          <div class="mg-card-body grid gap-3.5">
            <div class="mg-identity">
              <span class="mg-identity-avatar">{{ initialsOf(user?.name) }}</span>
              <span class="min-w-0">
                <span class="mg-identity-name">{{ user?.name }}</span>
                <span class="mg-identity-phone" dir="ltr">{{ user?.phone }}</span>
              </span>
            </div>

            <dl class="mg-meta">
              <div class="mg-meta-row">
                <dt>نقش</dt>
                <dd><ManageStatusPill :status="user?.role" size="sm" /></dd>
              </div>
              <div class="mg-meta-row">
                <dt>سفارش‌های در جریان</dt>
                <dd class="mg-meta-strong">{{ consoleNumber(customerActive.length) }}</dd>
              </div>
              <div class="mg-meta-row">
                <dt>نشانی ثبت‌شده</dt>
                <dd class="mg-meta-clamp" :title="user?.address">{{ user?.address || 'ثبت نشده' }}</dd>
              </div>
            </dl>

            <button type="button" class="mg-btn is-block" @click="emit('navigate', 'profile')">
              <UiIcon name="settings" :size="14" />
              ویرایش اطلاعات حساب
            </button>
          </div>
        </section>
      </div>

      <div class="grid items-start gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section class="mg-card">
          <header class="mg-card-head">
            <div>
              <h3 class="mg-card-title">آخرین سفارش‌ها</h3>
              <p class="mg-card-sub">وضعیت هر سفارش و مبلغ نهایی</p>
            </div>
            <button type="button" class="mg-link" @click="emit('navigate', 'orders')">
              همه سفارش‌ها
              <UiIcon name="chevron-start" :size="12" />
            </button>
          </header>
          <div v-if="!recentOrders.length" class="p-4">
            <ManageEmptyState icon="receipt" title="هنوز سفارشی ثبت نکرده‌اید" description="پس از نخستین خرید، سفارش‌ها و مراحل ارسال در همین‌جا نمایش داده می‌شود." tone="teal" compact>
              <NuxtLink to="/catalog" class="btn-teal btn-sm">شروع خرید</NuxtLink>
            </ManageEmptyState>
          </div>
          <ul v-else class="mg-feed">
            <li v-for="order in recentOrders" :key="order.id">
              <NuxtLink :to="`/orders/${order.id}`" class="mg-feed-row">
                <span class="mg-feed-icon"><UiIcon name="receipt" :size="15" /></span>
                <span class="min-w-0 flex-1">
                  <span class="mg-feed-title">سفارش <span dir="ltr">#{{ shortOrderId(order.id) }}</span></span>
                  <span class="mg-feed-sub">{{ consoleDateTime(order.createdAt) }}</span>
                </span>
                <span class="mg-feed-amount">{{ money(order.total) }}</span>
                <ManageStatusPill :status="order.status" size="sm" />
              </NuxtLink>
            </li>
          </ul>
        </section>

        <section class="mg-card">
          <header class="mg-card-head">
            <div>
              <h3 class="mg-card-title">میان‌برهای حساب</h3>
              <p class="mg-card-sub">دسترسی سریع به خدمات فروشگاه</p>
            </div>
          </header>
          <div class="mg-card-body grid gap-2">
            <NuxtLink to="/returns" class="mg-shortcut">
              <span class="mg-shortcut-icon is-orange"><UiIcon name="refresh" :size="15" /></span>
              <span class="min-w-0 flex-1">
                <span class="mg-shortcut-title">درخواست مرجوعی</span>
                <span class="mg-shortcut-sub">ثبت بازگشت کالا و پیگیری وضعیت</span>
              </span>
              <UiIcon name="chevron-start" :size="13" class="text-ui-subtle" />
            </NuxtLink>
            <NuxtLink to="/support" class="mg-shortcut">
              <span class="mg-shortcut-icon is-blue"><UiIcon name="headset" :size="15" /></span>
              <span class="min-w-0 flex-1">
                <span class="mg-shortcut-title">پشتیبانی</span>
                <span class="mg-shortcut-sub">پرسش درباره سفارش یا کالا</span>
              </span>
              <UiIcon name="chevron-start" :size="13" class="text-ui-subtle" />
            </NuxtLink>
            <NuxtLink to="/contact" class="mg-shortcut">
              <span class="mg-shortcut-icon is-teal"><UiIcon name="phone" :size="15" /></span>
              <span class="min-w-0 flex-1">
                <span class="mg-shortcut-title">تماس با پلاک ۲</span>
                <span class="mg-shortcut-sub">راه‌های ارتباطی و نشانی</span>
              </span>
              <UiIcon name="chevron-start" :size="13" class="text-ui-subtle" />
            </NuxtLink>
          </div>
        </section>
      </div>
    </template>

    <!-- business overview -->
    <template v-else>
      <div class="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <section class="mg-card">
          <header class="mg-card-head">
            <div>
              <h3 class="mg-card-title">روند فروش</h3>
              <p class="mg-card-sub">
                {{ consoleRange(series) }} · مجموع {{ metric === 'revenue' ? money(chartTotal) : `${consoleNumber(chartTotal)} سفارش` }}
              </p>
            </div>
            <div class="mg-metric-switch" role="group" aria-label="نوع نمودار">
              <button type="button" :class="{ 'is-active': metric === 'revenue' }" @click="metric = 'revenue'">فروش</button>
              <button type="button" :class="{ 'is-active': metric === 'orders' }" @click="metric = 'orders'">سفارش</button>
            </div>
          </header>
          <div class="px-4 pb-3 pt-5 sm:px-5">
            <ManageAreaChart
              :values="chartValues"
              :labels="chartLabels"
              :format-value="formatChart"
              :format-axis="formatAxis"
              :color="metric === 'revenue' ? CONSOLE_TONE_COLOR.green : CONSOLE_TONE_COLOR.orange"
              empty-text="در این بازه فروشی ثبت نشده است"
            />
          </div>
          <footer class="mg-chart-foot">
            <span class="mg-chart-foot-item">
              <span class="mg-chart-foot-dot" :style="{ background: metric === 'revenue' ? CONSOLE_TONE_COLOR.green : CONSOLE_TONE_COLOR.orange }" />
              {{ metric === 'revenue' ? 'مبلغ فروش روزانه' : 'تعداد سفارش روزانه' }}
            </span>
            <span class="mg-chart-foot-note">۱۴ روز گذشته</span>
          </footer>
        </section>

        <section class="mg-card">
          <header class="mg-card-head">
            <div>
              <h3 class="mg-card-title">وضعیت سفارش‌ها</h3>
              <p class="mg-card-sub">{{ consoleNumber(statusTotal) }} {{ role === 'vendor' ? 'قلم کالا' : 'سفارش ثبت‌شده' }}</p>
            </div>
            <button type="button" class="mg-link" @click="emit('navigate', 'orders')">
              جزئیات
              <UiIcon name="chevron-start" :size="12" />
            </button>
          </header>
          <div class="mg-card-body grid gap-4">
            <div class="mg-stackbar" role="img" :aria-label="`توزیع ${consoleNumber(statusTotal)} سفارش در وضعیت‌های مختلف`">
              <span
                v-for="row in statusRows"
                v-show="row.percent > 0"
                :key="row.key"
                class="mg-stackbar-seg"
                :class="CONSOLE_TONE_CLASS[row.tone].dot"
                :style="{ width: `${row.percent}%` }"
                :title="`${row.label}: ${row.count}`"
              />
              <span v-if="!statusTotal" class="mg-stackbar-empty">بدون داده</span>
            </div>

            <ul class="grid gap-1">
              <li v-for="row in pipelineRows" :key="row.key">
                <button type="button" class="mg-pipeline" @click="emit('navigate', 'orders')">
                  <span class="mg-pipeline-dot" :class="CONSOLE_TONE_CLASS[row.tone].dot" aria-hidden="true" />
                  <span class="mg-pipeline-label">{{ row.short }}</span>
                  <span class="mg-pipeline-track">
                    <span class="mg-pipeline-fill" :class="CONSOLE_TONE_CLASS[row.tone].dot" :style="{ width: `${Math.max(row.percent, row.count ? 4 : 0)}%` }" />
                  </span>
                  <span class="mg-pipeline-count">{{ consoleNumber(row.count) }}</span>
                  <span class="mg-pipeline-percent">{{ row.percent.toLocaleString('fa-IR') }}٪</span>
                </button>
              </li>
            </ul>
          </div>
        </section>
      </div>

      <div class="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
        <section class="mg-card">
          <header class="mg-card-head">
            <div>
              <h3 class="mg-card-title">نیازمند اقدام</h3>
              <p class="mg-card-sub">{{ attentionCount ? `${consoleNumber(attentionCount)} مورد در انتظار بررسی` : 'صف بررسی خالی است' }}</p>
            </div>
            <span v-if="attentionCount" class="mg-attention-dot" aria-hidden="true" />
          </header>

          <div v-if="!attentionCount" class="p-4">
            <ManageEmptyState icon="check-circle" title="همه چیز بررسی شده" description="کالا و فروشنده‌ای در انتظار تأیید نیست." tone="green" compact />
          </div>

          <div v-else class="mg-card-body grid gap-4">
            <div v-if="approvals.length" class="grid gap-1.5">
              <p class="mg-queue-label">درخواست فروشندگی</p>
              <div v-for="vendor in approvals" :key="vendor.id" class="mg-queue-row">
                <span class="mg-queue-avatar is-violet">{{ initialsOf(vendor.shopName || vendor.name) }}</span>
                <span class="min-w-0 flex-1">
                  <span class="mg-queue-title">{{ vendor.shopName || vendor.name }}</span>
                  <span class="mg-queue-sub">{{ vendor.name }} · <span dir="ltr">{{ vendor.phone }}</span></span>
                </span>
                <button
                  type="button"
                  class="mg-btn is-approve is-sm"
                  :disabled="saving"
                  @click="emit('userStatus', vendor, 'ACTIVE')"
                >
                  <UiIcon name="check" :size="13" :stroke="2.6" />
                  تأیید
                </button>
                <button type="button" class="mg-icon-btn is-sm" aria-label="مشاهده کاربران" @click="emit('navigate', 'users')">
                  <UiIcon name="chevron-start" :size="13" />
                </button>
              </div>
            </div>

            <div v-if="pending.length" class="grid gap-1.5">
              <p class="mg-queue-label">کالاهای در انتظار تأیید</p>
              <div v-for="item in pending" :key="item.id" class="mg-queue-row">
                <span class="mg-queue-thumb">
                  <img v-if="item.image" :src="item.image" alt="" loading="lazy">
                  <UiIcon v-else name="package" :size="14" class="text-ui-subtle" />
                </span>
                <span class="min-w-0 flex-1">
                  <span class="mg-queue-title">{{ item.name }}</span>
                  <span class="mg-queue-sub">{{ item.owner || 'فروشگاه پلاک ۲' }} · {{ consoleRelativeTime(item.updatedAt) }}</span>
                </span>
                <button
                  type="button"
                  class="mg-btn is-approve is-sm"
                  :disabled="saving"
                  @click="emit('productStatus', item, 'ACTIVE')"
                >
                  <UiIcon name="check" :size="13" :stroke="2.6" />
                  تأیید
                </button>
                <button type="button" class="mg-icon-btn is-sm" aria-label="بررسی کالاها" @click="emit('navigate', 'products')">
                  <UiIcon name="chevron-start" :size="13" />
                </button>
              </div>
            </div>
          </div>
        </section>

        <section class="mg-card">
          <header class="mg-card-head">
            <div>
              <h3 class="mg-card-title">آخرین سفارش‌ها</h3>
              <p class="mg-card-sub">پنج سفارش تازه ثبت‌شده</p>
            </div>
            <button type="button" class="mg-link" @click="emit('navigate', 'orders')">
              مدیریت سفارش‌ها
              <UiIcon name="chevron-start" :size="12" />
            </button>
          </header>
          <div v-if="!recentOrders.length" class="p-4">
            <ManageEmptyState icon="receipt" title="سفارشی ثبت نشده است" description="به‌محض ثبت نخستین سفارش، فهرست اینجا به‌روزرسانی می‌شود." compact />
          </div>
          <ul v-else class="mg-feed">
            <li v-for="order in recentOrders" :key="order.id">
              <button type="button" class="mg-feed-row" @click="emit('navigate', 'orders')">
                <span class="mg-feed-icon"><UiIcon name="receipt" :size="15" /></span>
                <span class="min-w-0 flex-1">
                  <span class="mg-feed-title">سفارش <span dir="ltr">#{{ shortOrderId(order.id) }}</span> · {{ order.name }}</span>
                  <span class="mg-feed-sub">{{ consoleRelativeTime(order.createdAt) }}</span>
                </span>
                <span class="mg-feed-amount">{{ money(order.total) }}</span>
                <ManageStatusPill :status="order.status" size="sm" />
              </button>
            </li>
          </ul>
        </section>
      </div>

      <div class="grid gap-4 xl:grid-cols-2">
        <section class="mg-card">
          <header class="mg-card-head">
            <div>
              <h3 class="mg-card-title">پرفروش‌ترین کالاها</h3>
              <p class="mg-card-sub">بر پایه سفارش‌های تحویل‌شده</p>
            </div>
            <span class="mg-count-chip">{{ consoleNumber(topProducts.length) }} کالا</span>
          </header>
          <div v-if="!topProducts.length" class="p-4">
            <ManageEmptyState icon="chart" title="هنوز فروشی ثبت نشده" description="پس از تحویل نخستین سفارش، پرفروش‌ترین کالاها اینجا رتبه‌بندی می‌شوند." compact />
          </div>
          <ol v-else class="mg-card-body grid gap-3">
            <li v-for="(item, index) in topProducts" :key="item.id" class="mg-top-item">
              <span class="mg-rank" :class="{ 'is-first': index === 0 }">{{ (index + 1).toLocaleString('fa-IR') }}</span>
              <span class="min-w-0 flex-1">
                <span class="flex items-baseline justify-between gap-2">
                  <span class="mg-top-name">{{ item.name }}</span>
                  <span class="mg-top-amount">{{ money(item.revenue) }}</span>
                </span>
                <span class="mg-bar">
                  <span class="mg-bar-fill" :style="{ width: `${Math.max(6, (Number(item.revenue) / topMax) * 100)}%` }" />
                </span>
                <span class="mg-top-sub">{{ consoleNumber(item.sold) }} عدد فروش</span>
              </span>
            </li>
          </ol>
        </section>

        <section class="mg-card">
          <header class="mg-card-head">
            <div>
              <h3 class="mg-card-title">کالاهای کم‌موجود</h3>
              <p class="mg-card-sub">پنج کالا با کمترین موجودی</p>
            </div>
            <button type="button" class="mg-link" @click="emit('navigate', 'products')">
              مدیریت کالاها
              <UiIcon name="chevron-start" :size="12" />
            </button>
          </header>
          <div v-if="!lowStockItems.length" class="p-4">
            <ManageEmptyState icon="check-circle" title="موجودی همه کالاها مناسب است" description="کالایی با موجودی ۵ عدد یا کمتر وجود ندارد." tone="green" compact />
          </div>
          <ul v-else class="mg-feed">
            <li v-for="item in lowStockItems" :key="item.id">
              <button type="button" class="mg-feed-row" @click="emit('navigate', 'products')">
                <span class="mg-queue-thumb">
                  <img v-if="item.image" :src="item.image" alt="" loading="lazy">
                  <UiIcon v-else name="package" :size="14" class="text-ui-subtle" />
                </span>
                <span class="min-w-0 flex-1">
                  <span class="mg-feed-title">{{ item.name }}</span>
                  <span class="mg-feed-sub" dir="ltr">{{ item.sku }}</span>
                </span>
                <span class="mg-stock-chip" :class="CONSOLE_TONE_CLASS[stockTone(Number(item.stock))].chip">
                  {{ consoleNumber(item.stock) }} عدد
                </span>
              </button>
            </li>
          </ul>
        </section>
      </div>
    </template>
  </div>
</template>

<style scoped>
/* ---------- hero ---------- */
.mg-hero {
  position: relative;
  display: grid;
  gap: 18px;
  overflow: hidden;
  padding: 20px;
  border-radius: 24px;
  background:
    radial-gradient(95% 130% at 100% 0%, rgba(11, 122, 117, .55), transparent 58%),
    radial-gradient(70% 110% at 0% 110%, rgba(242, 106, 27, .24), transparent 62%),
    linear-gradient(120deg, rgb(var(--c-night)) 0%, rgb(var(--c-night-2)) 62%, rgb(var(--c-night)) 100%);
  color: #fff;
  box-shadow: 0 30px 60px -40px rgba(14, 38, 36, .95);
}
@media (min-width: 900px) {
  .mg-hero { grid-template-columns: minmax(0, 1fr) auto; align-items: center; padding: 22px 24px; }
}
.mg-hero-orb {
  position: absolute;
  inset-inline-end: -70px;
  top: -90px;
  width: 260px;
  height: 260px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(11, 122, 117, .55), transparent 66%);
  filter: blur(6px);
  pointer-events: none;
}
.mg-hero-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255, 255, 255, .045) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, .045) 1px, transparent 1px);
  background-size: 34px 34px;
  mask-image: radial-gradient(120% 100% at 100% 0%, #000 20%, transparent 72%);
  pointer-events: none;
}
.mg-hero-main { position: relative; min-width: 0; }
.mg-hero-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 10px;
  font-weight: 700;
  color: rgba(255, 255, 255, .58);
}
.mg-hero-title { margin-top: 5px; font-size: 19px; font-weight: 900; line-height: 1.45; color: #fff; }
.mg-hero-text { margin-top: 4px; max-width: 560px; font-size: 11.5px; font-weight: 600; line-height: 1.9; color: rgba(255, 255, 255, .64); }
.mg-hero-actions { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 13px; }
.mg-hero-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 33px;
  padding-inline: 12px;
  border: 1px solid rgba(255, 255, 255, .18);
  border-radius: 10px;
  background: rgba(255, 255, 255, .08);
  color: #fff;
  font-size: 11px;
  font-weight: 800;
  transition: background .16s, border-color .16s, transform .16s;
}
.mg-hero-btn:hover { background: rgba(255, 255, 255, .16); border-color: rgba(255, 255, 255, .26); }
.mg-hero-btn:active { transform: scale(.98); }
.mg-hero-btn.is-primary { border-color: transparent; background: rgb(var(--c-orange)); }
.mg-hero-btn.is-primary:hover { background: rgb(var(--c-orange-deep)); }

.mg-hero-side {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1px;
  border-radius: 16px;
  background: rgba(255, 255, 255, .1);
  overflow: hidden;
  min-width: 0;
}
@media (min-width: 900px) { .mg-hero-side { min-width: 340px; } }
.mg-hero-stat {
  display: flex;
  flex-direction: column;
  gap: 1px;
  padding: 12px 13px;
  background: rgba(14, 38, 36, .55);
  backdrop-filter: blur(6px);
}
.mg-hero-stat-value { font-size: 15px; font-weight: 900; line-height: 1.4; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mg-hero-stat-label { font-size: 9.5px; font-weight: 600; color: rgba(255, 255, 255, .5); }

/* ---------- chart card ---------- */
.mg-metric-switch {
  display: inline-flex;
  gap: 2px;
  padding: 3px;
  border: 1px solid rgb(var(--c-line));
  border-radius: 11px;
  background: rgb(var(--c-bg));
}
.mg-metric-switch button {
  height: 27px;
  padding-inline: 11px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: rgb(var(--c-muted));
  font-size: 10.5px;
  font-weight: 800;
  transition: background .15s, color .15s, box-shadow .15s;
}
.mg-metric-switch button.is-active { background: #fff; color: rgb(var(--c-ink)); box-shadow: 0 1px 2px rgba(18, 49, 47, .12); }
.mg-chart-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 18px 12px;
  border-top: 1px solid rgb(var(--c-hair));
}
.mg-chart-foot-item { display: inline-flex; align-items: center; gap: 6px; font-size: 10.5px; font-weight: 700; color: rgb(var(--c-muted)); }
.mg-chart-foot-dot { width: 7px; height: 7px; border-radius: 50%; }
.mg-chart-foot-note { font-size: 10px; font-weight: 600; color: rgb(var(--c-subtle)); }

/* ---------- pipeline ---------- */
.mg-stackbar { display: flex; gap: 2px; height: 10px; border-radius: 999px; overflow: hidden; background: rgb(var(--c-hair)); }
.mg-stackbar-seg { display: block; height: 100%; border-radius: 999px; }
.mg-stackbar-empty { display: grid; place-items: center; width: 100%; font-size: 9px; font-weight: 700; color: rgb(var(--c-subtle)); }

.mg-pipeline {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 6px 7px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  text-align: start;
  transition: background .15s;
}
.mg-pipeline:hover { background: rgb(var(--c-bg)); }
.mg-pipeline-dot { width: 7px; height: 7px; border-radius: 50%; flex: none; }
.mg-pipeline-label { flex: none; width: 78px; font-size: 10.5px; font-weight: 700; color: rgb(var(--c-muted)); }
.mg-pipeline-track { flex: 1; height: 5px; border-radius: 999px; background: rgb(var(--c-hair)); overflow: hidden; }
.mg-pipeline-fill { display: block; height: 100%; border-radius: 999px; transition: width .3s ease; }
.mg-pipeline-count { width: 30px; text-align: end; font-size: 11px; font-weight: 800; color: rgb(var(--c-ink)); }
.mg-pipeline-percent { width: 34px; text-align: end; font-size: 9.5px; font-weight: 700; color: rgb(var(--c-subtle)); }

/* ---------- queues ---------- */
.mg-attention-dot { width: 8px; height: 8px; border-radius: 50%; background: rgb(var(--c-orange)); box-shadow: 0 0 0 4px rgb(var(--c-orange-soft)); }
.mg-queue-label { font-size: 9.5px; font-weight: 800; letter-spacing: .06em; color: rgb(var(--c-subtle)); }
.mg-queue-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 8px;
  border: 1px solid rgb(var(--c-hair));
  border-radius: 12px;
  background: #fff;
  transition: border-color .15s, background .15s;
}
.mg-queue-row:hover { border-color: rgb(var(--c-teal-soft)); background: rgb(var(--c-teal-wash)); }
.mg-queue-avatar {
  display: grid;
  place-items: center;
  flex: none;
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: rgb(var(--c-violet-soft));
  color: rgb(var(--c-violet));
  font-size: 10.5px;
  font-weight: 900;
}
.mg-queue-thumb {
  display: grid;
  place-items: center;
  flex: none;
  width: 32px;
  height: 32px;
  overflow: hidden;
  border: 1px solid rgb(var(--c-hair));
  border-radius: 9px;
  background: #fff;
}
.mg-queue-thumb img { width: 100%; height: 100%; object-fit: contain; padding: 2px; }
.mg-queue-title { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11px; font-weight: 800; color: rgb(var(--c-ink)); }
.mg-queue-sub { display: block; margin-top: 1px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 9.5px; font-weight: 600; color: rgb(var(--c-muted)); }

/* ---------- feed ---------- */
.mg-feed > li + li { border-top: 1px solid rgb(var(--c-hair)); }
.mg-feed > li:last-child .mg-feed-row { border-end-start-radius: 20px; border-end-end-radius: 20px; }
.mg-feed-row { display: flex; align-items: center; gap: 10px; width: 100%; padding: 10px 16px; border: 0; background: transparent; text-align: start; transition: background .15s; }
.mg-feed-row:hover { background: rgb(var(--c-bg) / .7); }
.mg-feed-icon { display: grid; place-items: center; flex: none; width: 31px; height: 31px; border-radius: 10px; background: rgb(var(--c-teal-wash)); color: rgb(var(--c-teal-deep)); }
.mg-feed-title { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11px; font-weight: 800; color: rgb(var(--c-ink)); }
.mg-feed-sub { display: block; margin-top: 1px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 9.5px; font-weight: 600; color: rgb(var(--c-muted)); }
.mg-feed-amount { flex: none; font-size: 10.5px; font-weight: 800; color: rgb(var(--c-ink)); white-space: nowrap; }

/* ---------- top products ---------- */
.mg-count-chip { display: inline-flex; align-items: center; height: 21px; padding-inline: 8px; border-radius: 999px; background: rgb(var(--c-hair)); color: rgb(var(--c-muted)); font-size: 9.5px; font-weight: 800; }
.mg-top-item { display: flex; align-items: flex-start; gap: 9px; }
.mg-rank { display: grid; place-items: center; flex: none; width: 22px; height: 22px; border-radius: 7px; background: rgb(var(--c-bg)); color: rgb(var(--c-muted)); font-size: 9.5px; font-weight: 900; }
.mg-rank.is-first { background: rgb(var(--c-orange-wash)); color: rgb(var(--c-orange-text)); }
.mg-top-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11px; font-weight: 800; color: rgb(var(--c-ink)); }
.mg-top-amount { flex: none; font-size: 10.5px; font-weight: 800; color: rgb(var(--c-ink)); white-space: nowrap; }
.mg-bar { display: block; height: 5px; margin: 4px 0 3px; border-radius: 999px; background: rgb(var(--c-hair)); overflow: hidden; }
.mg-bar-fill { display: block; height: 100%; border-radius: 999px; background: linear-gradient(90deg, rgb(var(--c-teal)), rgb(var(--c-teal-deep))); }
.mg-top-sub { display: block; font-size: 9.5px; font-weight: 600; color: rgb(var(--c-muted)); }

.mg-stock-chip { flex: none; display: inline-flex; align-items: center; height: 21px; padding-inline: 8px; border-radius: 999px; font-size: 9.5px; font-weight: 800; }

/* ---------- customer journey ---------- */
.mg-journey-list { display: grid; }
.mg-journey { padding: 12px 16px; border-bottom: 1px solid rgb(var(--c-hair)); }
.mg-journey:last-child { border-bottom: 0; }
.mg-journey-head { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.mg-journey-id { font-size: 11.5px; font-weight: 900; color: rgb(var(--c-ink)); }
.mg-journey-amount { margin-inline-start: auto; font-size: 11px; font-weight: 800; color: rgb(var(--c-ink)); }
.mg-steps { display: flex; align-items: center; margin-top: 11px; }
.mg-step { position: relative; display: flex; flex: 1; flex-direction: column; align-items: center; gap: 4px; }
.mg-step::before { content: ''; position: absolute; top: 5px; inset-inline: 50% -50%; height: 2px; background: rgb(var(--c-hair)); }
.mg-step:last-child::before { display: none; }
.mg-step-dot { position: relative; z-index: 1; width: 11px; height: 11px; border-radius: 50%; background: #fff; border: 2px solid rgb(var(--c-line)); }
.mg-step-label { font-size: 9px; font-weight: 700; color: rgb(var(--c-subtle)); }
.mg-step.is-done .mg-step-dot { background: rgb(var(--c-teal)); border-color: rgb(var(--c-teal)); }
.mg-step.is-done::before { background: rgb(var(--c-teal-soft)); }
.mg-step.is-done .mg-step-label { color: rgb(var(--c-teal-deep)); }
.mg-step.is-current .mg-step-dot { background: #fff; border-color: rgb(var(--c-orange)); box-shadow: 0 0 0 3px rgb(var(--c-orange-soft)); }
.mg-step.is-current .mg-step-label { color: rgb(var(--c-orange-text)); font-weight: 800; }
.mg-journey-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 9px; }
.mg-journey-date { font-size: 9.5px; font-weight: 600; color: rgb(var(--c-muted)); }

/* ---------- account ---------- */
.mg-identity { display: flex; align-items: center; gap: 10px; padding: 10px; border-radius: 13px; background: rgb(var(--c-bg)); }
.mg-identity-avatar { display: grid; place-items: center; flex: none; width: 40px; height: 40px; border-radius: 13px; background: linear-gradient(140deg, rgb(var(--c-teal)), rgb(var(--c-teal-deep))); color: #fff; font-size: 13px; font-weight: 900; }
.mg-identity-name { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12.5px; font-weight: 900; color: rgb(var(--c-ink)); }
.mg-identity-phone { display: block; margin-top: 1px; font-size: 10.5px; font-weight: 600; color: rgb(var(--c-muted)); }
.mg-meta { display: grid; gap: 7px; }
.mg-meta-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 11px; }
.mg-meta-row dt { flex: none; font-weight: 600; color: rgb(var(--c-muted)); }
.mg-meta-row dd { min-width: 0; text-align: end; }
.mg-meta-strong { font-weight: 900; color: rgb(var(--c-ink)); }
.mg-meta-clamp { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; font-weight: 700; color: rgb(var(--c-ink)); line-height: 1.7; }

.mg-shortcut {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8px 9px;
  border: 1px solid rgb(var(--c-hair));
  border-radius: 12px;
  background: #fff;
  transition: border-color .15s, background .15s;
}
.mg-shortcut:hover { border-color: rgb(var(--c-teal-soft)); background: rgb(var(--c-teal-wash)); }
.mg-shortcut-icon { display: grid; place-items: center; flex: none; width: 32px; height: 32px; border-radius: 10px; }
.mg-shortcut-icon.is-teal { background: rgb(var(--c-teal-wash)); color: rgb(var(--c-teal-deep)); }
.mg-shortcut-icon.is-orange { background: rgb(var(--c-orange-wash)); color: rgb(var(--c-orange-text)); }
.mg-shortcut-icon.is-blue { background: rgb(var(--c-blue-soft)); color: rgb(var(--c-blue)); }
.mg-shortcut-title { display: block; font-size: 11px; font-weight: 800; color: rgb(var(--c-ink)); }
.mg-shortcut-sub { display: block; margin-top: 1px; font-size: 9.5px; font-weight: 600; color: rgb(var(--c-muted)); }
</style>
