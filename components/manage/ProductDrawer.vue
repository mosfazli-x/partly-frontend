<script setup lang="ts">
/**
 * Create/edit form for a catalog entry. It owns its own validation, upload and
 * submit cycle and reports a single `saved` event so the list stays decoupled.
 */
const props = withDefaults(defineProps<{
  open: boolean
  product: any | null
  categories: any[]
  vehicles: any[]
  brands: string[]
  admin: boolean
}>(), { product: null, categories: () => [], vehicles: () => [], brands: () => [] })

const emit = defineEmits<{ close: []; saved: [message: string] }>()
const { api, message } = useMarketplace()

const MEDIA_ACCEPT = 'image/jpeg,image/png,image/webp,image/gif,image/avif,image/bmp,image/tiff,image/heic,image/heif,video/mp4,video/webm,video/ogg,video/quicktime,video/x-m4v,video/x-msvideo,video/mpeg,video/3gpp,video/x-matroska'
const MEDIA_TYPES = new Set(MEDIA_ACCEPT.split(','))
const IMAGE_MAX_BYTES = 10 * 1024 * 1024
const VIDEO_MAX_BYTES = 50 * 1024 * 1024

const blank = () => ({
  name: '', sku: '', description: '', price: 0, compareAt: 0, stock: 0, brand: '', categoryId: '',
  image: '/products/brake-pad.svg', packaging: '', variantIds: [] as string[], images: [] as string[],
  packagePrice: 0, quantityPerPackage: 1, markupPercent: 0,
})

const form = reactive(blank())
const saving = ref(false)
const error = ref('')
const uploading = ref(false)
const fileName = ref('')
let uploadVersion = 0
let snapshot = ''

const editing = computed(() => !!props.product)
const title = computed(() => editing.value ? 'ویرایش کالا' : props.admin ? 'ثبت کالای فروشگاه' : 'افزودن کالا')
const variants = computed(() => props.vehicles.flatMap((make: any) =>
  make.models.flatMap((model: any) => model.variants.map((variant: any) => ({
    id: variant.id,
    name: `${make.name} / ${model.name} / ${variant.name}`,
  }))),
))
const selectedCategory = computed(() => findCategoryNode(props.categories as any, form.categoryId, 'id'))
const categoryLabel = computed(() => selectedCategory.value ? categoryPathLabel(selectedCategory.value, ' › ') : 'دسته‌بندی‌ای انتخاب نشده است')

const isVideoUrl = (url: string) => /\.(?:mp4|webm|ogv|mov|m4v|avi|mpeg|mpg|3gp|mkv)(?:[?#]|$)/i.test(url)
const pricingQty = () => {
  const value = Math.floor(Number(form.quantityPerPackage))
  return Number.isFinite(value) && value > 0 ? value : 1
}
function syncPackageFromUnit() {
  const unit = Math.max(0, Number(form.price) || 0)
  form.packagePrice = Math.round(unit * pricingQty() * 1000) / 1000
}
function syncUnitFromPackage() {
  const pack = Math.max(0, Number(form.packagePrice) || 0)
  const markup = Math.max(0, Number(form.markupPercent) || 0)
  form.price = pack > 0 ? Math.round((pack / pricingQty()) * (1 + markup / 100) * 1000) / 1000 : 0
}

function hydrate(product: any) {
  uploadVersion++
  uploading.value = false
  fileName.value = ''
  error.value = ''
  const quantityPerPackage = Math.max(1, Math.floor(Number(product?.quantityPerPackage) || 1))
  const markupPercent = product?.markupPercent != null ? Number(product.markupPercent) : 0
  const price = Number(product?.price ?? 0) / 1000
  const compareAt = Number(product?.compareAt ?? 0) / 1000
  const packagePrice = product?.packagePrice != null ? Number(product.packagePrice) / 1000 : price * quantityPerPackage
  Object.assign(form, blank(), product ? {
    name: product.name,
    sku: product.sku,
    description: product.description,
    price,
    compareAt,
    packagePrice,
    quantityPerPackage,
    markupPercent,
    stock: product.stock,
    brand: product.brand,
    categoryId: product.categoryId,
    image: product.image,
    packaging: product.packaging || '',
    variantIds: product.fitments?.map((fitment: any) => fitment.variantId) || [],
    images: (product.images ?? []).filter((image: any) => image.url !== product.image).map((image: any) => image.url),
  } : {})
  snapshot = JSON.stringify(form)
}

watch(() => props.open, open => { if (open) hydrate(props.product) }, { immediate: true })

async function submit() {
  if (uploading.value || saving.value) return
  error.value = ''
  if (!form.categoryId) { error.value = 'انتخاب دسته‌بندی برای کالا الزامی است.'; return }
  if (!form.brand.trim()) { error.value = 'انتخاب یا وارد کردن برند کالا الزامی است.'; return }
  const quantityPerPackage = Math.floor(Number(form.quantityPerPackage))
  if (!Number.isFinite(quantityPerPackage) || quantityPerPackage < 1) { error.value = 'تعداد در بسته باید عددی بزرگ‌تر از صفر باشد.'; return }

  // Administrators register store-owned listings through a dedicated endpoint.
  const adminCreate = props.admin && !editing.value
  const adminEdit = props.admin && editing.value
  const original = snapshot ? JSON.parse(snapshot) : {}
  const { sku: _sku, ...values } = form
  const body: Record<string, any> = editing.value && !adminCreate
    ? Object.fromEntries(Object.entries(values).filter(([key, value]) => JSON.stringify(value) !== JSON.stringify(original[key])))
    : { ...values }

  // The form collects prices in thousands of tomans; the API stores actual toman amounts.
  if (body.price !== undefined) body.price = Math.round(Number(body.price) * 1000)
  if (body.compareAt !== undefined) body.compareAt = Number(body.compareAt) > 0 ? Math.round(Number(body.compareAt) * 1000) : null
  if (body.packagePrice !== undefined) body.packagePrice = Number(body.packagePrice) > 0 ? Math.round(Number(body.packagePrice) * 1000) : null
  if (body.quantityPerPackage !== undefined) body.quantityPerPackage = quantityPerPackage
  if (body.markupPercent !== undefined) body.markupPercent = Math.max(0, Number(body.markupPercent) || 0)
  if (body.packaging === '') body.packaging = null

  if (!adminCreate && editing.value && !Object.keys(body).length) {
    emit('saved', 'تغییری برای ذخیره وجود نداشت.')
    return
  }

  const path = adminCreate
    ? '/api/admin/products'
    : adminEdit
      ? `/api/admin/products/${props.product.id}`
      : `/api/vendor/products${editing.value ? '/' + props.product.id : ''}`
  saving.value = true
  try {
    await api(path, { method: editing.value ? 'PATCH' : 'POST', body })
    emit('saved', adminCreate
      ? 'کالای فروشگاه ثبت و فعال شد.'
      : editing.value
        ? (adminEdit ? 'تغییرات کالا ذخیره شد.' : 'تغییرات کالا ذخیره و برای بررسی ارسال شد.')
        : 'کالا ثبت شد و برای بررسی مدیر ارسال می‌شود.')
  } catch (e) {
    error.value = message(e)
  } finally {
    saving.value = false
  }
}

function pickFiles(event: Event) {
  const input = event.target as HTMLInputElement | null
  const files = Array.from(input?.files ?? [])
  if (input) input.value = ''
  if (!files.length) return
  for (const file of files) {
    if (!MEDIA_TYPES.has(file.type)) {
      error.value = 'فرمت فایل مجاز نیست. تصاویر JPEG، PNG، WebP، GIF، AVIF، BMP، TIFF، HEIC و ویدیوهای MP4، WebM، OGG، MOV، M4V، AVI، MPEG، 3GP و MKV پذیرفته می‌شوند.'
      return
    }
    const limit = file.type.startsWith('video/') ? VIDEO_MAX_BYTES : IMAGE_MAX_BYTES
    if (file.size > limit) {
      error.value = file.type.startsWith('video/') ? 'حجم ویدیو نباید بیشتر از ۵۰ مگابایت باشد.' : 'حجم تصویر نباید بیشتر از ۱۰ مگابایت باشد.'
      return
    }
  }
  if (form.images.length + files.length > 9) { error.value = 'حداکثر ۹ فایل فراتر از تصویر اصلی مجاز است.'; return }
  for (const file of files) upload(file)
}

async function upload(file: File) {
  const version = ++uploadVersion
  uploading.value = true
  error.value = ''
  fileName.value = file.name
  try {
    const result = await api<{ image: string }>('/api/admin/product-image', { method: 'POST', body: file, headers: { 'Content-Type': file.type } })
    if (version !== uploadVersion) return
    const video = isVideoUrl(result.image)
    // Only images can be the cover; videos join the gallery.
    if (!video && (!form.image || form.image === '/products/brake-pad.svg')) form.image = result.image
    if (!form.images.includes(result.image)) form.images.push(result.image)
  } catch (e) {
    if (version === uploadVersion) error.value = message(e)
  } finally {
    if (version === uploadVersion) uploading.value = false
  }
}

function removeMedia(url: string) {
  form.images = form.images.filter(item => item !== url)
  if (form.image === url) form.image = editing.value ? '' : '/products/brake-pad.svg'
}
</script>

<template>
  <ManageDrawer :open="open" :title="title" :subtitle="admin ? 'کاتالوگ فروشگاه' : 'کالاهای من'" width="lg" @close="emit('close')">
    <form id="mg-product-form" class="grid gap-5" @submit.prevent="submit">
      <p v-if="error" class="alert-error">{{ error }}</p>

      <fieldset class="mg-fieldset">
        <legend class="mg-legend">اطلاعات پایه</legend>
        <div class="grid gap-3.5 sm:grid-cols-2">
          <label class="block sm:col-span-2">
            <span class="mg-label">نام کالا</span>
            <input v-model="form.name" required maxlength="200" class="mg-input" placeholder="مثلاً لنت ترمز جلو پراید">
          </label>
          <div class="block">
            <span class="mg-label">برند</span>
            <SearchSelect v-model="form.brand" :options="brands" placeholder="جستجو یا نام برند جدید…" aria-label="انتخاب برند کالا" />
          </div>
          <div class="block">
            <span class="mg-label">کد کالا</span>
            <p class="mg-readonly">{{ editing ? form.sku : 'پس از ذخیره، خودکار از کد دسته‌بندی ساخته می‌شود.' }}</p>
          </div>
          <label v-if="!admin" class="block sm:col-span-2">
            <span class="mg-label">نشانی تصویر</span>
            <input v-model="form.image" required class="mg-input" dir="ltr" placeholder="/products/brake-pad.svg">
          </label>
          <label class="block sm:col-span-2">
            <span class="mg-label">توضیحات</span>
            <textarea v-model="form.description" rows="4" class="mg-input h-auto py-2.5 leading-6" placeholder="ویژگی‌ها، جنس، برند سازنده و نکات نصب" />
          </label>
        </div>
      </fieldset>

      <fieldset class="mg-fieldset">
        <legend class="mg-legend">قیمت و بسته‌بندی</legend>
        <div class="grid gap-3.5 sm:grid-cols-2">
          <label class="block">
            <span class="mg-label">قیمت واحد (هزار تومان)</span>
            <input v-model.number="form.price" type="number" min="1" max="9999999" step="1" required class="mg-input" @input="syncPackageFromUnit">
            <small v-if="Number(form.price) > 0" class="mg-hint">{{ priceInWords(Number(form.price) * 1000) }}</small>
          </label>
          <label class="block">
            <span class="mg-label">قیمت بسته (هزار تومان)</span>
            <input v-model.number="form.packagePrice" type="number" min="0" step="1" class="mg-input" @input="syncUnitFromPackage">
          </label>
          <label class="block">
            <span class="mg-label">قیمت پیش از تخفیف (هزار تومان)</span>
            <input v-model.number="form.compareAt" type="number" min="0" step="1" class="mg-input">
            <small class="mg-hint">اختیاری؛ باید از قیمت واحد بیشتر باشد تا نشان تخفیف نمایش داده شود.</small>
          </label>
          <label class="block">
            <span class="mg-label">تعداد در بسته</span>
            <input v-model.number="form.quantityPerPackage" type="number" min="1" max="100000" step="1" required class="mg-input" @input="syncPackageFromUnit">
          </label>
          <label class="block">
            <span class="mg-label">درصد سود (٪)</span>
            <input v-model.number="form.markupPercent" type="number" min="0" max="1000" step="0.1" class="mg-input" @input="syncUnitFromPackage">
          </label>
          <p class="mg-note sm:col-span-2">
            قیمت بسته از قیمت واحد × تعداد در بسته به‌روزرسانی می‌شود؛ با تغییر قیمت بسته، قیمت واحد از تقسیم قیمت بسته بر تعداد، با احتساب درصد سود، محاسبه می‌شود.
          </p>
        </div>
      </fieldset>

      <fieldset class="mg-fieldset">
        <legend class="mg-legend">موجودی و دسته‌بندی</legend>
        <div class="grid gap-3.5 sm:grid-cols-2">
          <label class="block">
            <span class="mg-label">موجودی</span>
            <input v-model.number="form.stock" type="number" min="0" step="1" required class="mg-input">
          </label>
          <label class="block">
            <span class="mg-label">نوع بسته‌بندی</span>
            <select v-model="form.packaging" required class="mg-input">
              <option value="" disabled>انتخاب نوع بسته‌بندی</option>
              <option v-for="option in packagingOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
            </select>
          </label>
          <div class="block sm:col-span-2">
            <span class="mg-label">دسته‌بندی</span>
            <CategoryPicker v-model="form.categoryId" :categories="categories" value-key="id" placeholder="جستجوی نام یا کد دسته‌بندی…" aria-label="انتخاب دسته‌بندی کالا" />
            <small class="mg-hint">{{ categoryLabel }}</small>
          </div>
        </div>
      </fieldset>

      <fieldset class="mg-fieldset">
        <legend class="mg-legend">خودروهای سازگار</legend>
        <VehicleFitmentPicker v-model="form.variantIds" :options="variants" />
      </fieldset>

      <fieldset v-if="admin" class="mg-fieldset">
        <legend class="mg-legend">تصویرها و ویدیوهای کالا</legend>
        <p class="mg-note">
          تصاویر JPEG، PNG، WebP، GIF، AVIF، BMP، TIFF و HEIC تا ۱۰ مگابایت؛ ویدیوهای MP4، WebM، OGG، MOV، M4V، AVI، MPEG، 3GP و MKV تا ۵۰ مگابایت.
          نخستین تصویر، تصویر اصلی کالا است و ویدیوها به گالری اضافه می‌شوند.
        </p>
        <div class="mg-media-preview">
          <video v-if="form.image && isVideoUrl(form.image)" :src="form.image" controls muted playsinline class="h-full w-full object-contain" aria-label="پیش‌نمایش ویدیوی کالا" />
          <img v-else-if="form.image" :src="form.image" alt="پیش‌نمایش تصویر کالا" class="h-full w-full object-contain">
          <span v-else class="text-[11px] font-semibold text-ui-subtle">پیش‌نمایش تصویر</span>
        </div>
        <div v-if="form.images.length" class="mg-media-grid">
          <figure v-for="(url, index) in form.images" :key="url" class="mg-media-item">
            <video v-if="isVideoUrl(url)" :src="url" muted playsinline preload="metadata" aria-label="ویدیوی کالا" />
            <img v-else :src="url" :alt="`تصویر ${index + 1}`" loading="lazy">
            <span v-if="isVideoUrl(url)" class="mg-media-badge" aria-hidden="true">▶</span>
            <button type="button" class="mg-media-remove" :disabled="saving || uploading" aria-label="حذف فایل" @click="removeMedia(url)">
              <UiIcon name="close" :size="11" :stroke="2.6" />
            </button>
          </figure>
        </div>
        <label class="mg-upload" :class="{ 'is-busy': uploading }">
          <input type="file" :accept="MEDIA_ACCEPT" multiple :disabled="uploading || saving" @change="pickFiles">
          <UiIcon name="plus" :size="16" />
          انتخاب فایل‌های تصویر و ویدیو
        </label>
        <p v-if="uploading" class="mg-hint" role="status">در حال بارگذاری «{{ fileName }}»…</p>
      </fieldset>

      <p class="mg-note">
        {{ admin ? 'این کالا به‌نام فروشگاه پلاک ۲ و فعال ثبت می‌شود.' : 'کالا پس از ثبت یا ویرایش برای بررسی مدیر ارسال می‌شود.' }}
      </p>
    </form>

    <template #footer>
      <button type="button" class="btn-outline btn-md" @click="emit('close')">انصراف</button>
      <button type="submit" form="mg-product-form" class="btn-teal btn-md ms-auto" :disabled="saving || uploading">
        {{ uploading ? 'در حال بارگذاری فایل…' : saving ? 'در حال ذخیره…' : 'ذخیره کالا' }}
      </button>
    </template>
  </ManageDrawer>
</template>

<style scoped>
.mg-fieldset { border: 0; margin: 0; padding: 0; }
.mg-legend { margin-bottom: 10px; padding: 0; font-size: 11.5px; font-weight: 900; color: rgb(var(--c-teal-deep)); }
.mg-readonly { display: flex; align-items: center; min-height: 44px; padding: 8px 12px; border: 1px dashed rgb(var(--c-line)); border-radius: 12px; background: rgb(var(--c-bg)); color: rgb(var(--c-muted)); font-size: 11px; font-weight: 600; line-height: 1.8; }
.mg-note { margin: 0; padding: 9px 11px; border-radius: 10px; background: rgb(var(--c-bg)); color: rgb(var(--c-muted)); font-size: 10.5px; font-weight: 600; line-height: 1.9; }

.mg-media-preview { display: grid; place-items: center; height: 150px; margin-bottom: 10px; overflow: hidden; border-radius: 12px; background: rgb(var(--c-bg)); }
.mg-media-grid { display: flex; flex-wrap: wrap; gap: 7px; margin-bottom: 10px; }
.mg-media-item { position: relative; width: 64px; height: 64px; overflow: hidden; border: 1px solid rgb(var(--c-line)); border-radius: 10px; background: #fff; }
.mg-media-item img, .mg-media-item video { width: 100%; height: 100%; object-fit: cover; }
.mg-media-badge { position: absolute; inset-block-end: 2px; inset-inline-start: 2px; padding: 0 4px; border-radius: 999px; background: rgba(32, 38, 35, .82); color: #fff; font-size: 8px; }
.mg-media-remove { position: absolute; top: 2px; inset-inline-end: 2px; display: grid; place-items: center; width: 18px; height: 18px; border: 0; border-radius: 999px; background: rgba(32, 38, 35, .78); color: #fff; }
.mg-media-remove:hover { background: rgb(var(--c-coral)); }

.mg-upload { display: flex; align-items: center; justify-content: center; gap: 6px; height: 42px; border: 1px dashed rgb(var(--c-line)); border-radius: 12px; background: rgb(var(--c-bg)); color: rgb(var(--c-teal-deep)); font-size: 11.5px; font-weight: 800; cursor: pointer; transition: border-color .15s, background .15s; }
.mg-upload:hover { border-color: rgb(var(--c-teal)); background: rgb(var(--c-teal-wash)); }
.mg-upload.is-busy { pointer-events: none; opacity: .6; }
.mg-upload input { display: none; }
</style>
