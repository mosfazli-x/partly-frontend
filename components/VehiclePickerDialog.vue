<script setup lang="ts">
const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()
const { api } = useMarketplace()
const { vehicle, save, label } = useVehicle()

const makes = ref<any[]>([])
const models = ref<any[]>([])
const activeMake = ref<any | null>(null)
const loading = ref(false)
const loadingModels = ref(false)
const error = ref('')
const query = ref('')

watch(() => props.open, async (open) => {
  if (!open) return
  error.value = ''
  query.value = ''
  activeMake.value = null
  models.value = []
  if (makes.value.length) return
  loading.value = true
  try {
    makes.value = await api('/api/vehicle-makes/summary', { query: { type: 'CAR' } })
  } catch (e: any) {
    error.value = e?.data?.message || 'دریافت فهرست خودروها ممکن نشد.'
  } finally { loading.value = false }
})

const filteredMakes = computed(() => {
  const term = query.value.trim()
  if (!term) return makes.value
  const norm = (s: string) => String(s || '').replace(/ي/g, 'ی').replace(/ك/g, 'ک').toLowerCase()
  return makes.value.filter(m => norm(m.faName || m.name).includes(norm(term)) || norm(m.enName || '').includes(norm(term)))
})

async function chooseMake(make: any) {
  activeMake.value = make
  models.value = []
  loadingModels.value = true
  try {
    const data: any = await api(`/api/vehicles/${make.slug}/models`)
    models.value = data?.models || []
  } catch { models.value = [] } finally { loadingModels.value = false }
}

function chooseModel(model: any) {
  save({
    makeId: activeMake.value.id,
    makeName: activeMake.value.faName || activeMake.value.name,
    modelId: model?.id,
    modelName: model ? (model.faName || model.name) : undefined,
  })
  const to = model ? { path: '/brands', query: { makeId: activeMake.value.id, modelId: model.id } } : { path: '/brands', query: { makeId: activeMake.value.id } }
  emit('close')
  navigateTo(to)
}

function clearVehicle() {
  save(null)
  emit('close')
  navigateTo('/brands')
}
</script>

<template>
  <UiModal :open="open" labelled-by="vehicle-title" panel-class="max-w-[940px]" @close="emit('close')">
    <div class="flex items-center justify-between gap-3 border-b border-ui-hair px-5 py-4">
      <div class="flex items-center gap-3">
        <span class="grid h-11 w-11 place-items-center rounded-xl bg-ui-teal-soft text-ui-teal-deep"><UiIcon name="car" :size="21" /></span>
        <div>
          <h2 id="vehicle-title" class="text-[16px] font-black text-ui-ink">خودروی من</h2>
          <p class="mt-0.5 text-[11.5px] font-semibold text-ui-muted">
            {{ vehicle ? `انتخاب فعلی: ${label}` : 'برای نمایش قطعات سازگار، خودروی خود را انتخاب کنید' }}
          </p>
        </div>
      </div>
      <button type="button" class="btn-icon h-9 w-9" aria-label="بستن" @click="emit('close')"><UiIcon name="close" :size="18" /></button>
    </div>

    <div class="px-5 py-4">
      <div class="flex items-center gap-2">
        <div class="relative flex-1">
          <span class="pointer-events-none absolute inset-y-0 start-3 grid place-items-center text-ui-muted"><UiIcon name="search" :size="17" /></span>
          <input v-model="query" type="search" class="field ps-10" placeholder="نام برند خودرو را جستجو کنید…" aria-label="جستجوی برند خودرو">
        </div>
        <button v-if="vehicle" type="button" class="btn-outline btn-sm h-11 shrink-0" @click="clearVehicle">حذف انتخاب</button>
      </div>

      <p v-if="error" class="alert-error mt-3">{{ error }}</p>

      <div class="mt-4 min-h-[220px]">
        <template v-if="!activeMake">
          <p class="mb-2 text-[12px] font-extrabold text-ui-muted">برند خودرو</p>
          <div v-if="loading" class="grid grid-cols-3 gap-2 sm:grid-cols-4">
            <span v-for="i in 8" :key="i" class="skel h-14" />
          </div>
          <div v-else class="grid max-h-[42vh] grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3">
            <button
              v-for="make in filteredMakes"
              :key="make.id"
              type="button"
              class="flex h-14 items-center gap-2 rounded-xl border border-ui-line bg-white px-3 text-start transition-colors hover:border-ui-teal hover:bg-ui-teal-wash"
              @click="chooseMake(make)"
            >
              <img v-if="make.logo" :src="make.logo" :alt="make.faName || make.name" class="h-7 w-7 object-contain" loading="lazy" @error="($event.target as HTMLImageElement).style.display = 'none'">
              <span v-else class="grid h-7 w-7 place-items-center rounded-lg bg-ui-hair text-[11px] font-black text-ui-muted">{{ (make.faName || make.name || '?').slice(0, 1) }}</span>
              <span class="min-w-0 flex-1 truncate text-[12.5px] font-extrabold text-ui-ink">{{ make.faName || make.name }}</span>
              <UiIcon name="chevron-start" :size="14" class="text-ui-subtle" />
            </button>
          </div>
          <p v-if="!loading && !filteredMakes.length" class="mt-6 text-center text-[12.5px] font-semibold text-ui-muted">برندی با این نام پیدا نشد.</p>
        </template>

        <template v-else>
          <div class="mb-3 flex items-center gap-2">
            <button type="button" class="btn-ghost btn-sm h-8" @click="activeMake = null">
              <UiIcon name="chevron-end" :size="15" /> برندها
            </button>
            <span class="text-[12.5px] font-extrabold text-ui-ink">{{ activeMake.faName || activeMake.name }}</span>
          </div>
          <div v-if="loadingModels" class="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <span v-for="i in 6" :key="i" class="skel h-11" />
          </div>
          <div v-else class="grid max-h-[42vh] grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3">
            <button
              v-for="model in models"
              :key="model.id"
              type="button"
              class="flex h-11 items-center justify-between gap-2 rounded-xl border border-ui-line bg-white px-3 text-start transition-colors hover:border-ui-teal hover:bg-ui-teal-wash"
              @click="chooseModel(model)"
            >
              <span class="truncate text-[12.5px] font-extrabold text-ui-ink">{{ model.faName || model.name }}</span>
              <UiIcon name="chevron-start" :size="14" class="text-ui-subtle" />
            </button>
          </div>
          <p v-if="!loadingModels && !models.length" class="mt-6 text-center text-[12.5px] font-semibold text-ui-muted">
            برای این برند مدلی ثبت نشده است.
            <button type="button" class="font-black text-ui-teal-deep underline" @click="chooseModel(null)">نمایش همه قطعات این برند</button>
          </p>
        </template>
      </div>
    </div>
  </UiModal>
</template>
