<script setup lang="ts">
/** Account administration: approve vendors, suspend or restore access. */
const props = withDefaults(defineProps<{
  items: any[]
  busy: boolean
  saving: boolean
}>(), { items: () => [] })
const emit = defineEmits<{ status: [user: any, status: string]; edit: [user: any] }>()

const query = ref('')
const roleFilter = ref('ALL')
const statusFilter = ref('ALL')
const limit = ref(15)

const countBy = (key: 'role' | 'status', value: string) => props.items.filter(item => item[key] === value).length
const roleOptions = computed(() => [
  { value: 'ALL', label: 'همه', count: props.items.length },
  { value: 'CUSTOMER', label: 'خریدار', count: countBy('role', 'CUSTOMER') },
  { value: 'VENDOR', label: 'فروشنده', count: countBy('role', 'VENDOR') },
  { value: 'ADMIN', label: 'مدیر', count: countBy('role', 'ADMIN') },
])
const statusOptions = computed(() => [
  { value: 'ALL', label: 'همه وضعیت‌ها' },
  { value: 'ACTIVE', label: 'فعال', count: countBy('status', 'ACTIVE') },
  { value: 'PENDING', label: 'در انتظار', count: countBy('status', 'PENDING') },
  { value: 'SUSPENDED', label: 'تعلیق', count: countBy('status', 'SUSPENDED') },
])

const needle = computed(() => normalizeCategoryText(query.value))
const filtered = computed(() => props.items.filter(item => {
  if (roleFilter.value !== 'ALL' && item.role !== roleFilter.value) return false
  if (statusFilter.value !== 'ALL' && item.status !== statusFilter.value) return false
  if (!needle.value) return true
  return normalizeCategoryText([item.name, item.phone, item.shopName].join(' ')).includes(needle.value)
}))
const visible = computed(() => filtered.value.slice(0, limit.value))
const hasMore = computed(() => filtered.value.length > limit.value)
watch([query, roleFilter, statusFilter], () => { limit.value = 15 })

const pendingVendors = computed(() => props.items.filter(item => item.role === 'VENDOR' && item.status === 'PENDING'))

const summary = computed(() => [
  { key: 'all', label: 'کل حساب‌ها', value: consoleNumber(props.items.length), tone: 'teal' as ConsoleTone },
  { key: 'customers', label: 'خریداران', value: consoleNumber(countBy('role', 'CUSTOMER')), tone: 'blue' as ConsoleTone },
  { key: 'vendors', label: 'فروشندگان', value: consoleNumber(countBy('role', 'VENDOR')), tone: 'violet' as ConsoleTone },
  { key: 'pending', label: 'در انتظار تأیید', value: consoleNumber(countBy('status', 'PENDING')), tone: 'amber' as ConsoleTone },
])
</script>

<template>
  <section class="grid gap-4">
    <header class="mg-page-head">
      <div>
        <p class="mg-eyebrow">مدیریت دسترسی</p>
        <h2 class="mg-page-title">کاربران و فروشندگان</h2>
        <p class="mg-page-sub">اطلاعات ثبت‌شده هر حساب را ویرایش کنید یا وضعیت دسترسی آن را تغییر دهید. حساب مدیران از این مسیر قابل تغییر نیست.</p>
      </div>
      <div v-if="pendingVendors.length" class="mg-head-note">
        <span class="mg-head-note-icon"><UiIcon name="clock" :size="15" /></span>
        <span>
          <span class="mg-head-note-label">در انتظار تأیید</span>
          <span class="mg-head-note-value">{{ consoleNumber(pendingVendors.length) }} فروشنده</span>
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

    <section v-if="pendingVendors.length" class="mg-approvals">
      <header class="mg-approvals-head">
        <span class="mg-approvals-icon"><UiIcon name="store" :size="16" /></span>
        <div class="min-w-0 flex-1">
          <h3 class="mg-approvals-title">درخواست‌های فروشندگی</h3>
          <p class="mg-approvals-sub">پس از تأیید، فروشنده می‌تواند کالا ثبت کند و سفارش بگیرد.</p>
        </div>
      </header>
      <ul class="mg-approvals-list">
        <li v-for="vendor in pendingVendors" :key="vendor.id" class="mg-approval">
          <span class="mg-approval-avatar">{{ initialsOf(vendor.shopName || vendor.name) }}</span>
          <span class="min-w-0 flex-1">
            <span class="mg-approval-name">{{ vendor.shopName || vendor.name }}</span>
            <span class="mg-approval-meta">{{ vendor.name }} · <span dir="ltr">{{ vendor.phone }}</span></span>
          </span>
          <button type="button" class="mg-icon-btn is-sm" title="ویرایش اطلاعات" aria-label="ویرایش اطلاعات فروشنده" @click="emit('edit', vendor)">
            <UiIcon name="pencil" :size="13" />
          </button>
          <button type="button" class="mg-btn is-approve is-sm" :disabled="saving" @click="emit('status', vendor, 'ACTIVE')">
            <UiIcon name="check" :size="13" :stroke="2.6" />
            تأیید فروشنده
          </button>
        </li>
      </ul>
    </section>

    <div class="mg-card">
      <div class="mg-toolbar">
        <div class="mg-toolbar-search">
          <ManageSearchField v-model="query" placeholder="جستجوی نام، شماره یا فروشگاه…" aria-label="جستجو در کاربران" />
        </div>
        <ManageSegmented v-model="roleFilter" :options="roleOptions" aria-label="فیلتر نقش کاربر" />
        <p class="mg-result-count">{{ consoleNumber(filtered.length) }} حساب</p>
      </div>
      <div class="mg-toolbar is-secondary">
        <ManageSegmented v-model="statusFilter" :options="statusOptions" aria-label="فیلتر وضعیت حساب" />
      </div>

      <div v-if="busy" class="grid gap-2 p-4">
        <div v-for="index in 6" :key="index" class="skel h-14 rounded-xl" />
      </div>

      <ManageEmptyState
        v-else-if="!filtered.length"
        icon="users"
        title="حسابی با این فیلترها پیدا نشد"
        description="عبارت جستجو یا فیلترهای نقش و وضعیت را تغییر دهید."
      />

      <template v-else>
        <div class="mg-list-head is-users" aria-hidden="true">
          <span>حساب</span>
          <span>نقش</span>
          <span>وضعیت</span>
          <span class="text-end">عملیات</span>
        </div>
        <ManageUserRow
          v-for="user in visible"
          :key="user.id"
          :user="user"
          :saving="saving"
          @status="(item, status) => emit('status', item, status)"
          @edit="emit('edit', $event)"
        />
        <div v-if="hasMore" class="mg-card-foot flex justify-center">
          <button type="button" class="mg-btn" @click="limit += 15">
            نمایش بیشتر
            <span class="text-ui-subtle">({{ consoleNumber(filtered.length - visible.length) }})</span>
          </button>
        </div>
      </template>
    </div>
  </section>
</template>

<style scoped>
.mg-head-note {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8px 12px;
  border: 1px solid rgb(var(--c-orange-soft));
  border-radius: 14px;
  background: rgb(var(--c-orange-wash));
}
.mg-head-note-icon { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 10px; background: #fff; color: rgb(var(--c-orange-text)); }
.mg-head-note-label { display: block; font-size: 9.5px; font-weight: 700; color: rgb(var(--c-orange-text)); }
.mg-head-note-value { display: block; font-size: 12.5px; font-weight: 900; color: rgb(var(--c-ink)); }

.mg-approvals { overflow: hidden; border: 1px solid rgb(var(--c-orange-soft)); border-radius: 18px; background: #fff; }
.mg-approvals-head { display: flex; align-items: center; gap: 10px; padding: 12px 15px; background: linear-gradient(100deg, rgb(var(--c-orange-wash)), #fff 78%); border-bottom: 1px solid rgb(var(--c-orange-soft)); }
.mg-approvals-icon { display: grid; place-items: center; flex: none; width: 34px; height: 34px; border-radius: 11px; background: #fff; color: rgb(var(--c-orange-text)); border: 1px solid rgb(var(--c-orange-soft)); }
.mg-approvals-title { font-size: 12.5px; font-weight: 900; color: rgb(var(--c-ink)); }
.mg-approvals-sub { margin-top: 1px; font-size: 10.5px; font-weight: 600; color: rgb(var(--c-muted)); }
.mg-approvals-list { display: grid; }
.mg-approval { display: flex; align-items: center; gap: 10px; padding: 9px 15px; border-bottom: 1px solid rgb(var(--c-hair)); }
.mg-approval:last-child { border-bottom: 0; }
.mg-approval-avatar { display: grid; place-items: center; flex: none; width: 34px; height: 34px; border-radius: 11px; background: rgb(var(--c-violet-soft)); color: rgb(var(--c-violet)); font-size: 11px; font-weight: 900; }
.mg-approval-name { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11.5px; font-weight: 800; color: rgb(var(--c-ink)); }
.mg-approval-meta { display: block; margin-top: 1px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 9.5px; font-weight: 600; color: rgb(var(--c-muted)); }
</style>
