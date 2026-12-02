<script setup lang="ts">
/** Category create/edit form with live classification-code validation. */
const props = withDefaults(defineProps<{
  open: boolean
  node: any | null
  parentId: string | null
  categories: any[]
}>(), { node: null, parentId: null, categories: () => [] })

const emit = defineEmits<{ close: []; saved: [message: string] }>()
const { api, message } = useMarketplace()

const blank = (parentId: string | null = null) => ({
  name: '', slug: '', description: '', icon: '', sortOrder: 0, parentId, code: null as string | null,
})
const form = reactive(blank())
const saving = ref(false)
const error = ref('')
const touched = ref(false)

const editing = computed(() => !!props.node)
const title = computed(() => editing.value ? 'ویرایش دسته‌بندی' : form.parentId ? 'افزودن زیرشاخه' : 'افزودن دسته‌بندی ریشه')
const parentValue = computed({
  get: () => form.parentId ?? '',
  set: (value: string) => { form.parentId = value || null },
})
const parentTree = computed(() => editing.value
  ? excludeCategoryBranch(props.categories as any, props.node.id)
  : props.categories)
const rootCode = computed(() => {
  if (!form.parentId) return form.code ?? ''
  const parent = findCategoryNode(props.categories as any, form.parentId, 'id')
  return parent?.code ?? ''
})
const codeError = computed(() => {
  const value = form.code
  if (!form.parentId) {
    if (!value) return 'برای دسته‌بندی ریشه کد سه‌رقمی ۱۰۱–۱۹۹ (خودرو) یا ۲۰۱–۲۹۹ (موتورسیکلت) وارد کنید.'
    if (!/^(?:1(?:0[1-9]|[1-9][0-9])|2(?:0[1-9]|[1-9][0-9]))$/.test(value)) return 'کد ریشه باید ۱۰۱–۱۹۹ (خودرو) یا ۲۰۱–۲۹۹ (موتورسیکلت) باشد.'
    return ''
  }
  if (!value) return ''
  if (!rootCode.value || value.slice(0, 3) !== rootCode.value || value.length !== rootCode.value.length + 2) {
    return `کد زیرشاخه باید «${rootCode.value}» به‌همراه دو رقم (۰۱–۹۹) باشد.`
  }
  if (!/^\d{3}(\d{2})+$/.test(value)) return 'کد نامعتبر است.'
  return ''
})
const equipment = computed(() => categoryEquipmentType(form.code))
const equipmentLabel = computed(() => categoryEquipmentLabel(equipment.value))
// The root code is required, but we only colour the hint red once the field was
// touched (typed in) or a save was attempted.
const showCodeError = computed(() => !!codeError.value && (touched.value || !!form.code))

function hydrate() {
  error.value = ''
  touched.value = false
  const node = props.node
  Object.assign(form, blank(node?.parentId ?? props.parentId))
  if (node) {
    Object.assign(form, {
      name: node.name,
      slug: node.slug,
      description: node.description || '',
      icon: node.icon || '',
      sortOrder: node.sortOrder,
      parentId: node.parentId ?? null,
      code: node.code ?? null,
    })
  }
}
watch(() => props.open, open => { if (open) hydrate() }, { immediate: true })

async function submit() {
  touched.value = true
  if (codeError.value) { error.value = codeError.value; return }
  if (!form.parentId && !form.code) { error.value = 'برای دسته‌بندی ریشه، کد دسته‌بندی الزامی است.'; return }
  const payload = {
    name: form.name,
    slug: form.slug,
    description: form.description || null,
    icon: form.icon || null,
    sortOrder: Number(form.sortOrder) || 0,
    parentId: form.parentId || null,
    code: form.code ?? null,
  }
  saving.value = true
  error.value = ''
  try {
    await api(`/api/admin/categories${editing.value ? '/' + props.node.id : ''}`, { method: editing.value ? 'PATCH' : 'POST', body: payload })
    emit('saved', editing.value ? 'دسته‌بندی ویرایش شد.' : 'دسته‌بندی جدید ساخته شد.')
  } catch (e) {
    error.value = message(e)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <ManageDrawer :open="open" :title="title" subtitle="ساختار کاتالوگ" @close="emit('close')">
    <form id="mg-category-form" class="grid gap-4" @submit.prevent="submit">
      <p v-if="error" class="alert-error">{{ error }}</p>

      <div class="grid gap-3.5 sm:grid-cols-2">
        <label class="block sm:col-span-2">
          <span class="mg-label">نام دسته‌بندی</span>
          <input v-model="form.name" required class="mg-input" placeholder="مثلاً لنت ترمز جلو">
        </label>
        <label class="block">
          <span class="mg-label">شناسه URL</span>
          <input v-model="form.slug" required pattern="[^/ ]+" class="mg-input" dir="ltr" placeholder="front-brake-pads">
        </label>
        <label class="block">
          <span class="mg-label">کد دسته‌بندی</span>
          <input v-model="form.code" class="mg-input" dir="ltr" placeholder="۱۰۱">
        </label>
        <div class="block">
          <span class="mg-label">نوع تجهیزات</span>
          <div class="mg-equipment" :class="equipment === 'CAR' ? 'is-car' : equipment === 'MOTORCYCLE' ? 'is-moto' : 'is-none'">
            <span class="mg-equipment-dot" aria-hidden="true" />
            {{ equipmentLabel }}
          </div>
        </div>
        <label class="block">
          <span class="mg-label">ترتیب نمایش</span>
          <input v-model.number="form.sortOrder" type="number" min="0" class="mg-input">
        </label>
      </div>

      <p class="mg-code-hint" :class="{ 'is-error': showCodeError }">
        <template v-if="showCodeError">{{ codeError }}</template>
        <template v-else-if="!form.parentId">کد ریشه سه‌رقمی: ۱۰۱–۱۹۹ برای تجهیزات خودرو و ۲۰۱–۲۹۹ برای تجهیزات موتورسیکلت.</template>
        <template v-else-if="!form.code">کد زیرشاخه به‌صورت خودکار از کد دسته مادر و یک پسوند دو رقمی (۰۱–۹۹) ساخته می‌شود.</template>
        <template v-else>کد کامل شاخه: <span dir="ltr" class="font-code">{{ form.code }}</span></template>
      </p>

      <div class="block">
        <span class="mg-label">دسته مادر</span>
        <CategoryPicker v-model="parentValue" :categories="parentTree" value-key="id" placeholder="بدون دسته مادر (دسته ریشه)" aria-label="انتخاب دسته مادر" />
      </div>

      <label class="block">
        <span class="mg-label">آیکن (اختیاری)</span>
        <input v-model="form.icon" class="mg-input" dir="ltr" placeholder="disc">
      </label>

      <label class="block">
        <span class="mg-label">توضیحات</span>
        <textarea v-model="form.description" rows="3" class="mg-input h-auto py-2.5 leading-6" placeholder="توضیح کوتاه درباره این دسته" />
      </label>
    </form>

    <template #footer>
      <button type="button" class="btn-outline btn-md" @click="emit('close')">انصراف</button>
      <button type="submit" form="mg-category-form" class="btn-teal btn-md ms-auto" :disabled="saving">
        {{ saving ? 'در حال ذخیره…' : 'ذخیره دسته‌بندی' }}
      </button>
    </template>
  </ManageDrawer>
</template>

<style scoped>
.mg-equipment { display: flex; align-items: center; gap: 7px; height: 44px; padding-inline: 12px; border: 1px solid rgb(var(--c-line)); border-radius: 12px; background: rgb(var(--c-bg)); font-size: 12px; font-weight: 700; color: rgb(var(--c-ink)); }
.mg-equipment-dot { width: 8px; height: 8px; border-radius: 50%; background: rgb(var(--c-subtle)); }
.mg-equipment.is-car .mg-equipment-dot { background: rgb(var(--c-blue)); }
.mg-equipment.is-moto .mg-equipment-dot { background: rgb(var(--c-violet)); }
.mg-code-hint { margin: 0; padding: 9px 11px; border-radius: 10px; background: rgb(var(--c-bg)); color: rgb(var(--c-muted)); font-size: 10.5px; font-weight: 600; line-height: 1.9; }
.mg-code-hint.is-error { background: rgb(var(--c-coral-soft)); color: rgb(var(--c-coral)); }
</style>
