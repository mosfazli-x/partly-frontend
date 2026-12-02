<script setup lang="ts">
/** Account and shop profile form shared by every console role. */
const props = withDefaults(defineProps<{
  user: any
  role: 'admin' | 'vendor' | 'customer'
  saving: boolean
}>(), { user: null })
const emit = defineEmits<{ save: [payload: { name: string; phone: string; address: string; shopName?: string }] }>()

const form = reactive({ name: '', phone: '', address: '', shopName: '' })
const touched = ref(false)

watch(() => props.user, user => {
  if (!user) return
  form.name = user.name || ''
  form.phone = user.phone || ''
  form.address = user.address || ''
  form.shopName = user.shopName || ''
}, { immediate: true })

const dirty = computed(() => form.name !== (props.user?.name || '')
  || form.phone !== (props.user?.phone || '')
  || form.address !== (props.user?.address || '')
  || (props.role === 'vendor' && form.shopName !== (props.user?.shopName || '')))

const roleHint = computed(() => {
  if (props.role === 'admin') return 'حساب مدیر به همه بخش‌های کنسول دسترسی دارد.'
  if (props.role === 'vendor') return 'نام فروشگاه در صفحه کالاها و فهرست فروشندگان نمایش داده می‌شود.'
  return 'اطلاعات تماس برای هماهنگی ارسال سفارش استفاده می‌شود.'
})
const displayName = computed(() => props.user?.shopName || props.user?.name || 'کاربر')
const initials = computed(() => initialsOf(displayName.value))
const completeness = computed(() => {
  const fields = [form.name, form.phone, form.address, ...(props.role === 'vendor' ? [form.shopName] : [])]
  return Math.round((fields.filter(value => String(value || '').trim()).length / fields.length) * 100)
})
const tips = computed(() => {
  if (props.role === 'vendor') {
    return [
      'نام فروشگاه را کامل و یکتا وارد کنید؛ در فهرست فروشندگان نمایش داده می‌شود.',
      'پس از هر ویرایش کالا، دوباره به صف بررسی مدیر می‌رود.',
      'برای دریافت سفارش بیشتر، موجودی کالاهای پرفروش را به‌روز نگه دارید.',
    ]
  }
  if (props.role === 'admin') {
    return [
      'تغییر وضعیت مدیران از این مسیر ممکن نیست.',
      'کالاهای فروشگاه پلاک ۲ بدون نیاز به بررسی منتشر می‌شوند.',
      'پیش از تأیید کالای فروشنده، وضعیت فروشگاه او را بررسی کنید.',
    ]
  }
  return [
    'نام و شماره تماس در سفارش‌های آینده به‌صورت خودکار استفاده می‌شود.',
    'نشانی دقیق، تحویل سفارش را سریع‌تر می‌کند.',
    'برای پیگیری مرجوعی، از بخش سفارش‌ها اقدام کنید.',
  ]
})

function submit() {
  touched.value = true
  if (!form.name.trim()) return
  emit('save', {
    name: form.name.trim(),
    phone: form.phone.trim(),
    address: form.address.trim(),
    ...(props.role === 'vendor' ? { shopName: form.shopName.trim() } : {}),
  })
}
</script>

<template>
  <section class="grid gap-4">
    <header class="mg-page-head">
      <div>
        <p class="mg-eyebrow">تنظیمات حساب</p>
        <h2 class="mg-page-title">{{ role === 'vendor' ? 'اطلاعات فروشگاه' : 'اطلاعات حساب' }}</h2>
        <p class="mg-page-sub">{{ roleHint }}</p>
      </div>
      <span class="mg-dirty" :class="{ 'is-dirty': dirty }">
        <span class="mg-dirty-dot" aria-hidden="true" />
        {{ dirty ? 'تغییر ذخیره‌نشده' : 'همه‌چیز ذخیره شده' }}
      </span>
    </header>

    <div class="grid items-start gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
      <form class="mg-card" @submit.prevent="submit">
        <div class="mg-card-head">
          <div>
            <h3 class="mg-card-title">مشخصات</h3>
            <p class="mg-card-sub">تغییرات پس از ذخیره بلافاصله اعمال می‌شود.</p>
          </div>
        </div>

        <div class="mg-card-body grid gap-5">
          <fieldset class="mg-fieldset">
            <legend class="mg-legend"><UiIcon name="user" :size="13" /> هویت و تماس</legend>
            <div class="grid gap-3.5 sm:grid-cols-2">
              <label class="block">
                <span class="mg-label">نام و نام خانوادگی</span>
                <input v-model="form.name" required maxlength="80" class="mg-input" :class="{ 'field-error': touched && !form.name.trim() }" autocomplete="name">
              </label>

              <label class="block">
                <span class="mg-label">شماره تماس</span>
                <input v-model="form.phone" class="mg-input" dir="ltr" inputmode="tel" autocomplete="tel" placeholder="۰۹۱۲۰۰۰۰۰۰۰">
              </label>

              <label v-if="role === 'vendor'" class="block sm:col-span-2">
                <span class="mg-label">نام فروشگاه</span>
                <input v-model="form.shopName" maxlength="120" class="mg-input" placeholder="مثلاً یدک‌پخش مرکزی">
                <small class="mg-hint">این نام در صفحه کالاها و فهرست فروشندگان دیده می‌شود.</small>
              </label>
            </div>
          </fieldset>

          <fieldset class="mg-fieldset">
            <legend class="mg-legend"><UiIcon name="location" :size="13" /> نشانی</legend>
            <label class="block">
              <span class="mg-label">نشانی کامل</span>
              <textarea v-model="form.address" rows="3" class="mg-input h-auto py-2.5 leading-6" autocomplete="street-address" placeholder="نشانی کامل برای هماهنگی ارسال" />
              <small class="mg-hint">برای سفارش‌های بعدی به‌صورت پیش‌فرض استفاده می‌شود.</small>
            </label>
          </fieldset>
        </div>

        <div class="mg-card-foot flex flex-wrap items-center justify-between gap-2">
          <p class="text-[10.5px] font-semibold text-ui-muted">نام و شماره تماس در سفارش‌های آینده استفاده می‌شود.</p>
          <button type="submit" class="btn-teal btn-md" :disabled="saving || !dirty">
            <UiIcon name="check" :size="16" :stroke="2.6" />
            {{ saving ? 'در حال ذخیره…' : 'ذخیره تغییرات' }}
          </button>
        </div>
      </form>

      <aside class="grid gap-4">
        <div class="mg-card">
          <div class="mg-card-body grid gap-3.5">
            <div class="mg-profile-head">
              <span class="mg-profile-avatar">{{ initials }}</span>
              <span class="min-w-0">
                <span class="mg-profile-name">{{ displayName }}</span>
                <span class="mg-profile-phone" dir="ltr">{{ user?.phone }}</span>
              </span>
            </div>

            <div class="mg-completeness">
              <div class="mg-completeness-head">
                <span>تکمیل پروفایل</span>
                <span class="mg-completeness-value">{{ completeness.toLocaleString('fa-IR') }}٪</span>
              </div>
              <span class="mg-completeness-track">
                <span class="mg-completeness-fill" :style="{ width: `${completeness}%` }" />
              </span>
            </div>

            <dl class="mg-meta">
              <div class="mg-meta-row">
                <dt>نقش</dt>
                <dd><ManageStatusPill :status="user?.role" size="sm" /></dd>
              </div>
              <div class="mg-meta-row">
                <dt>وضعیت حساب</dt>
                <dd><ManageStatusPill :status="user?.status" size="sm" /></dd>
              </div>
              <div v-if="user?.shopName" class="mg-meta-row">
                <dt>فروشگاه</dt>
                <dd class="mg-meta-strong truncate">{{ user.shopName }}</dd>
              </div>
            </dl>
          </div>
        </div>

        <div class="mg-card">
          <div class="mg-card-body grid gap-2.5">
            <p class="mg-card-title">
              <UiIcon name="shield" :size="15" class="text-ui-teal" />
              امنیت حساب
            </p>
            <p class="text-[11px] font-semibold leading-6 text-ui-muted">
              نشست فعلی شما با یک توکن امن نگهداری می‌شود. برای بستن دسترسی روی دستگاه‌های دیگر، از حساب خارج شوید.
            </p>
            <NuxtLink to="/support" class="mg-btn is-block">
              <UiIcon name="headset" :size="14" />
              دریافت پشتیبانی
            </NuxtLink>
          </div>
        </div>

        <div class="mg-card">
          <div class="mg-card-body grid gap-2.5">
            <p class="mg-card-title">
              <UiIcon name="sparkle" :size="15" class="text-ui-orange" />
              نکته‌های حساب
            </p>
            <ul class="mg-tips">
              <li v-for="(tip, index) in tips" :key="index" class="mg-tip">
                <span class="mg-tip-dot" aria-hidden="true" />
                {{ tip }}
              </li>
            </ul>
          </div>
        </div>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.mg-dirty {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 24px;
  padding-inline: 9px;
  border-radius: 999px;
  background: rgb(var(--c-hair));
  color: rgb(var(--c-muted));
  font-size: 10px;
  font-weight: 800;
}
.mg-dirty-dot { width: 5px; height: 5px; border-radius: 50%; background: currentColor; }
.mg-dirty.is-dirty { background: rgb(var(--c-orange-wash)); color: rgb(var(--c-orange-text)); }

.mg-fieldset { border: 0; margin: 0; padding: 0; }
.mg-legend {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-bottom: 11px;
  padding: 0;
  font-size: 11px;
  font-weight: 900;
  color: rgb(var(--c-teal-deep));
}

.mg-profile-head { display: flex; align-items: center; gap: 10px; padding: 10px; border-radius: 13px; background: rgb(var(--c-bg)); }
.mg-profile-avatar { display: grid; place-items: center; flex: none; width: 42px; height: 42px; border-radius: 13px; background: linear-gradient(140deg, rgb(var(--c-teal)), rgb(var(--c-teal-deep))); color: #fff; font-size: 13px; font-weight: 900; }
.mg-profile-name { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13px; font-weight: 900; color: rgb(var(--c-ink)); }
.mg-profile-phone { display: block; margin-top: 1px; font-size: 10.5px; font-weight: 600; color: rgb(var(--c-muted)); }

.mg-completeness { display: grid; gap: 5px; }
.mg-completeness-head { display: flex; align-items: center; justify-content: space-between; font-size: 10px; font-weight: 700; color: rgb(var(--c-muted)); }
.mg-completeness-value { font-weight: 900; color: rgb(var(--c-teal-deep)); }
.mg-completeness-track { display: block; height: 5px; border-radius: 999px; background: rgb(var(--c-hair)); overflow: hidden; }
.mg-completeness-fill { display: block; height: 100%; border-radius: 999px; background: linear-gradient(90deg, rgb(var(--c-teal)), rgb(var(--c-teal-deep))); transition: width .3s ease; }

.mg-meta { display: grid; gap: 7px; }
.mg-meta-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 11px; }
.mg-meta-row dt { flex: none; font-weight: 600; color: rgb(var(--c-muted)); }
.mg-meta-row dd { min-width: 0; text-align: end; }
.mg-meta-strong { font-weight: 800; color: rgb(var(--c-ink)); }

.mg-tips { display: grid; gap: 7px; }
.mg-tip { display: flex; align-items: flex-start; gap: 6px; font-size: 10.5px; font-weight: 600; line-height: 1.85; color: rgb(var(--c-muted)); }
.mg-tip-dot { flex: none; margin-top: 7px; width: 4px; height: 4px; border-radius: 50%; background: rgb(var(--c-orange)); }
</style>
