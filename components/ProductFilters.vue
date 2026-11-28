<script setup lang="ts">
defineOptions({ inheritAttrs: false })

const props = defineProps<{
  categories: any[]
  makes: any[]
  models: any[]
  years: number[]
  busy?: boolean
  total?: number
}>()
const emit = defineEmits<{ change: []; clear: [] }>()

const category = defineModel<string>('category', { default: '' })
const makeId = defineModel<string>('makeId', { default: '' })
const modelId = defineModel<string>('modelId', { default: '' })
const year = defineModel<string>('year', { default: '' })
const min = defineModel<string>('min', { default: '' })
const max = defineModel<string>('max', { default: '' })
const available = defineModel<boolean>('available', { default: false })
const deals = defineModel<boolean>('deals', { default: false })

const openRoots = ref<string[]>([])
const openPrice = ref(false)
const priceDraft = reactive({ min: '', max: '' })

watch([min, max], () => { priceDraft.min = min.value; priceDraft.max = max.value }, { immediate: true })

function toggleRoot(slug: string) {
  openRoots.value = openRoots.value.includes(slug) ? openRoots.value.filter(item => item !== slug) : [...openRoots.value, slug]
}
function pick(value: string) {
  category.value = value
  emit('change')
}
function applyPrice() {
  min.value = priceDraft.min.replace(/[^\d]/g, '')
  max.value = priceDraft.max.replace(/[^\d]/g, '')
  emit('change')
}
function switchChanged() { emit('change') }
const hasFilters = computed(() => Boolean(category.value || makeId.value || modelId.value || year.value || min.value || max.value || available.value || deals.value))
const count = (node: any) => Number(node?.productCount ?? node?.directProductCount ?? 0)
</script>

<template>
  <div class="grid gap-2.5">
    <section class="panel p-3.5">
      <div class="mb-2 flex items-center justify-between">
        <h2 class="flex items-center gap-1.5 text-[13px] font-black text-ui-ink"><UiIcon name="filter" :size="16" class="text-ui-teal" /> دسته‌بندی</h2>
        <button v-if="hasFilters" type="button" class="text-[11px] font-bold text-ui-orange-text hover:underline" @click="emit('clear')">حذف فیلترها</button>
      </div>
      <ul class="grid gap-0.5">
        <li>
          <button
            type="button"
            class="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-[12.5px] font-bold transition-colors"
            :class="!category ? 'bg-ui-teal-wash text-ui-teal-deep' : 'text-ui-ink hover:bg-ui-bg'"
            @click="pick('')"
          >
            <span>همه محصولات</span>
            <span v-if="total" class="text-[11px] font-semibold text-ui-muted">{{ total.toLocaleString('fa-IR') }}</span>
          </button>
        </li>
        <li v-for="root in categories" :key="root.id || root.slug">
          <div class="flex items-center gap-1">
            <button
              type="button"
              class="flex min-w-0 flex-1 items-center gap-1.5 rounded-lg px-2 py-1.5 text-[12.5px] font-bold transition-colors"
              :class="category === root.slug ? 'bg-ui-teal-wash text-ui-teal-deep' : 'text-ui-ink hover:bg-ui-bg'"
              @click="pick(root.slug)"
            >
              <span class="clamp-1">{{ root.name }}</span>
            </button>
            <button
              v-if="root.children?.length"
              type="button"
              class="grid h-6 w-6 shrink-0 place-items-center rounded text-ui-subtle hover:bg-ui-bg hover:text-ui-ink"
              :aria-expanded="openRoots.includes(root.slug)"
              :aria-label="`زیردسته‌های ${root.name}`"
              @click="toggleRoot(root.slug)"
            >
              <UiIcon name="chevron-down" :size="14" :class="openRoots.includes(root.slug) ? 'rotate-180 transition-transform' : 'transition-transform'" />
            </button>
          </div>
          <ul v-if="openRoots.includes(root.slug)" class="mb-1 mt-0.5 border-s border-ui-line ps-2">
            <li v-for="child in root.children" :key="child.id || child.slug">
              <button
                type="button"
                class="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-start text-[11.5px] font-semibold transition-colors"
                :class="category === child.slug ? 'bg-ui-teal-soft text-ui-teal-deep' : 'text-ui-muted hover:bg-ui-bg hover:text-ui-ink'"
                @click="pick(child.slug)"
              >
                <span class="clamp-1">{{ child.name }}</span>
                <span v-if="count(child)" class="shrink-0 text-[10px]">{{ count(child).toLocaleString('fa-IR') }}</span>
              </button>
            </li>
          </ul>
        </li>
      </ul>
    </section>

    <section class="panel p-3.5">
      <h2 class="mb-2 flex items-center gap-1.5 text-[13px] font-black text-ui-ink"><UiIcon name="car" :size="16" class="text-ui-teal" /> برند و مدل خودرو</h2>
      <div class="grid gap-2">
        <label class="sr-only" for="filter-make">برند خودرو</label>
        <select id="filter-make" v-model="makeId" class="field h-10 text-[12.5px]" @change="emit('change')">
          <option value="">همه برندها</option>
          <option v-for="make in makes" :key="make.id" :value="make.id">{{ make.faName || make.name }}</option>
        </select>
        <label class="sr-only" for="filter-model">مدل خودرو</label>
        <select id="filter-model" v-model="modelId" class="field h-10 text-[12.5px]" :disabled="!makeId || !models.length" @change="emit('change')">
          <option value="">{{ makeId ? 'همه مدل‌ها' : 'ابتدا برند را انتخاب کنید' }}</option>
          <option v-for="model in models" :key="model.id" :value="model.id">{{ model.faName || model.name }}</option>
        </select>
        <label class="sr-only" for="filter-year">سال ساخت</label>
        <select id="filter-year" v-model="year" class="field h-10 text-[12.5px]" :disabled="!years.length" @change="emit('change')">
          <option value="">{{ years.length ? 'همه سال‌ها (میلادی)' : 'سال ساخت ثبت نشده' }}</option>
          <option v-for="value in years" :key="value" :value="String(value)">{{ value.toLocaleString('fa-IR', { useGrouping: false }) }}</option>
        </select>
      </div>
    </section>

    <section class="panel p-3.5">
      <button type="button" class="flex w-full items-center justify-between" :aria-expanded="openPrice" @click="openPrice = !openPrice">
        <h2 class="flex items-center gap-1.5 text-[13px] font-black text-ui-ink"><UiIcon name="tag" :size="16" class="text-ui-teal" /> محدوده قیمت (تومان)</h2>
        <UiIcon name="chevron-down" :size="15" :class="openPrice ? 'rotate-180 text-ui-teal' : 'text-ui-subtle'" class="transition-transform" />
      </button>
      <div v-show="openPrice" class="mt-3 grid grid-cols-2 gap-2">
        <label class="grid gap-1">
          <span class="text-[10.5px] font-bold text-ui-muted">از</span>
          <input v-model="priceDraft.min" inputmode="numeric" class="field h-9 text-[12px]" placeholder="۰" aria-label="حداقل قیمت" @keyup.enter="applyPrice">
        </label>
        <label class="grid gap-1">
          <span class="text-[10.5px] font-bold text-ui-muted">تا</span>
          <input v-model="priceDraft.max" inputmode="numeric" class="field h-9 text-[12px]" placeholder="بی‌نهایت" aria-label="حداکثر قیمت" @keyup.enter="applyPrice">
        </label>
        <button type="button" class="btn-soft btn-sm col-span-2 h-9" @click="applyPrice">اعمال محدوده قیمت</button>
      </div>
    </section>

    <section class="panel grid gap-3 p-3.5">
      <label class="flex cursor-pointer items-center justify-between gap-2">
        <span class="text-[12.5px] font-bold text-ui-ink">فقط کالاهای موجود</span>
        <input v-model="available" type="checkbox" class="peer sr-only" @change="switchChanged">
        <span class="relative h-6 w-11 shrink-0 rounded-full bg-[#cfdbd9] transition-colors peer-checked:bg-ui-teal after:absolute after:start-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform after:content-[''] peer-checked:after:translate-x-[-20px]" />
      </label>
      <label class="flex cursor-pointer items-center justify-between gap-2">
        <span class="text-[12.5px] font-bold text-ui-ink">فقط تخفیف‌دارها</span>
        <input v-model="deals" type="checkbox" class="peer sr-only" @change="switchChanged">
        <span class="relative h-6 w-11 shrink-0 rounded-full bg-[#cfdbd9] transition-colors peer-checked:bg-ui-teal after:absolute after:start-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform after:content-[''] peer-checked:after:translate-x-[-20px]" />
      </label>
    </section>
  </div>
</template>
