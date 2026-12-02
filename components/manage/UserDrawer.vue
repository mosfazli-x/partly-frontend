<script setup lang="ts">
/**
 * Administrator form for correcting the details a user registered.
 * Access status is intentionally handled by the row actions so that a profile
 * fix and a suspension never happen by accident in the same click.
 */
const props = withDefaults(defineProps<{
  open: boolean
  account: any | null
}>(), { account: null })
const emit = defineEmits<{ close: []; saved: [message: string] }>()
const { api, message } = useMarketplace()

const form = reactive({ name: '', phone: '', shopName: '', address: '' })
const saving = ref(false)
const error = ref('')
const touched = ref(false)

const isVendor = computed(() => props.account?.role === 'VENDOR')
const title = computed(() => props.account ? `ویرایش حساب ${props.account.name}` : 'ویرایش حساب')

function hydrate() {
  error.value = ''
  touched.value = false
  form.name = props.account?.name || ''
  form.phone = props.account?.phone || ''
  form.shopName = props.account?.shopName || ''
  form.address = props.account?.address || ''
}
watch(() => props.open, open => { if (open) hydrate() }, { immediate: true })

const dirty = computed(() => {
  if (!props.account) return false
  return form.name !== (props.account.name || '')
    || form.phone !== (props.account.phone || '')
    || form.address !== (props.account.address || '')
    || (isVendor.value && form.shopName !== (props.account.shopName || ''))
})

async function submit() {
  touched.value = true
  error.value = ''
  if (!form.name.trim()) { error.value = 'نام حساب را وارد کنید.'; return }
  if (!props.account) return

  const body: Record<string, any> = {}
  if (form.name.trim() !== (props.account.name || '')) body.name = form.name.trim()
  if (form.phone.trim() !== (props.account.phone || '')) body.phone = form.phone.trim()
  const address = form.address.trim()
  if (address !== (props.account.address || '')) body.address = address || null
  if (isVendor.value) {
    const shopName = form.shopName.trim()
    if (shopName !== (props.account.shopName || '')) body.shopName = shopName || null
  }
  if (!Object.keys(body).length) {
    emit('saved', 'تغییری برای ذخیره وجود نداشت.')
    return
  }

  saving.value = true
  try {
    await api(`/api/admin/users/${props.account.id}`, { method: 'PATCH', body })
    emit('saved', 'اطلاعات حساب به‌روزرسانی شد.')
  } catch (e) {
    error.value = message(e)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <ManageDrawer :open="open" :title="title" subtitle="ویرایش اطلاعات ثبت‌شده" @close="emit('close')">
    <form id="mg-user-form" class="grid gap-4" @submit.prevent="submit">
      <p v-if="error" class="alert-error">{{ error }}</p>

      <div v-if="account" class="mg-user-summary">
        <span class="mg-user-summary-avatar">{{ initialsOf(account.shopName || account.name) }}</span>
        <span class="min-w-0 flex-1">
          <span class="mg-user-summary-name">{{ account.name }}</span>
          <span class="mg-user-summary-phone" dir="ltr">{{ account.phone }}</span>
        </span>
        <span class="flex flex-wrap items-center gap-1">
          <ManageStatusPill :status="account.role" size="sm" />
          <ManageStatusPill :status="account.status" size="sm" />
        </span>
      </div>

      <div class="grid gap-3.5 sm:grid-cols-2">
        <label class="block">
          <span class="mg-label">نام و نام خانوادگی</span>
          <input v-model="form.name" required maxlength="100" class="mg-input" :class="{ 'field-error': touched && !form.name.trim() }" autocomplete="off">
        </label>

        <label class="block">
          <span class="mg-label">شماره تماس</span>
          <input v-model="form.phone" class="mg-input" dir="ltr" inputmode="tel" autocomplete="off" placeholder="۰۹۱۲۰۰۰۰۰۰۰">
          <small class="mg-hint">شماره باید یکتا باشد؛ ارقام فارسی به‌صورت خودکار تبدیل می‌شوند.</small>
        </label>

        <label v-if="isVendor" class="block sm:col-span-2">
          <span class="mg-label">نام فروشگاه</span>
          <input v-model="form.shopName" maxlength="150" class="mg-input" placeholder="مثلاً یدک‌پخش مرکزی">
        </label>

        <label class="block sm:col-span-2">
          <span class="mg-label">نشانی</span>
          <textarea v-model="form.address" rows="3" class="mg-input h-auto py-2.5 leading-6" autocomplete="off" placeholder="نشانی کامل حساب" />
        </label>
      </div>

      <p class="mg-note">
        نقش حساب قابل تغییر نیست. برای تغییر وضعیت دسترسی، از دکمه‌های همان ردیف در فهرست کاربران استفاده کنید.
      </p>
    </form>

    <template #footer>
      <button type="button" class="btn-outline btn-md" @click="emit('close')">انصراف</button>
      <button type="submit" form="mg-user-form" class="btn-teal btn-md ms-auto" :disabled="saving || !dirty">
        {{ saving ? 'در حال ذخیره…' : 'ذخیره تغییرات' }}
      </button>
    </template>
  </ManageDrawer>
</template>

<style scoped>
.mg-user-summary {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  border: 1px solid rgb(var(--c-hair));
  border-radius: 13px;
  background: rgb(var(--c-bg));
}
.mg-user-summary-avatar {
  display: grid;
  place-items: center;
  flex: none;
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: linear-gradient(140deg, rgb(var(--c-teal)), rgb(var(--c-teal-deep)));
  color: #fff;
  font-size: 11.5px;
  font-weight: 900;
}
.mg-user-summary-name { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: 900; color: rgb(var(--c-ink)); }
.mg-user-summary-phone { display: block; margin-top: 1px; font-size: 10px; font-weight: 600; color: rgb(var(--c-muted)); }
.mg-note { margin: 0; padding: 9px 11px; border-radius: 10px; background: rgb(var(--c-bg)); color: rgb(var(--c-muted)); font-size: 10.5px; font-weight: 600; line-height: 1.9; }
</style>
