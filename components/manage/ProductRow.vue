<script setup lang="ts">
/** One catalog entry inside the products list. */
const props = defineProps<{
  product: any
  role: 'admin' | 'vendor'
  categoryLabel?: string
  saving?: boolean
}>()
const emit = defineEmits<{ edit: [product: any]; status: [product: any, status: string]; delete: [product: any] }>()
const { money } = useMarketplace()

const stock = computed(() => Number(props.product?.stock) || 0)
const tone = computed(() => stockTone(stock.value))
const toneClasses = computed(() => CONSOLE_TONE_CLASS[tone.value])
const meter = computed(() => `${Math.min(100, Math.max(4, (stock.value / 20) * 100))}%`)
const cover = computed(() => props.product?.image || '')
const owner = computed(() => props.product?.vendor?.shopName || props.product?.vendor?.name || 'فروشگاه پلاک ۲')
const hasDiscount = computed(() => Number(props.product?.compareAt) > Number(props.product?.price))
</script>

<template>
  <article class="mg-product" :class="{ 'is-pending': product.status === 'PENDING' }">
    <div class="mg-product-main">
      <span class="mg-thumb">
        <img v-if="cover" :src="cover" :alt="product.name" loading="lazy">
        <UiIcon v-else name="package" :size="19" class="text-ui-subtle" />
        <span v-if="!stock" class="mg-thumb-badge">ناموجود</span>
      </span>
      <span class="min-w-0">
        <span class="mg-product-name">{{ product.name }}</span>
        <span class="mg-product-meta">
          <span dir="ltr" class="font-code text-[9.5px] text-ui-subtle">{{ product.sku }}</span>
          <span class="mg-dot" aria-hidden="true" />
          <span>{{ product.brand || 'بدون برند' }}</span>
          <template v-if="role === 'admin'">
            <span class="mg-dot" aria-hidden="true" />
            <span class="truncate">{{ owner }}</span>
          </template>
        </span>
        <span v-if="categoryLabel" class="mg-product-category">{{ categoryLabel }}</span>
      </span>
    </div>

    <div class="mg-product-price">
      <span class="mg-price">{{ money(product.price) }}</span>
      <span v-if="hasDiscount" class="mg-price-old">{{ money(product.compareAt) }}</span>
    </div>

    <div class="mg-product-stock">
      <span class="mg-stock-count" :class="toneClasses.ink">{{ stock.toLocaleString('fa-IR') }} عدد</span>
      <span class="mg-meter" :class="toneClasses.soft">
        <span class="mg-meter-fill" :class="toneClasses.dot" :style="{ width: meter }" />
      </span>
    </div>

    <div class="mg-product-status">
      <ManageStatusPill :status="product.status" :label="product.status === 'PENDING' ? 'در انتظار بررسی' : ''" size="sm" />
    </div>

    <div class="mg-product-actions">
      <template v-if="role === 'vendor'">
        <button type="button" class="mg-btn is-sm" :disabled="saving" @click="emit('edit', product)">
          <UiIcon name="sliders" :size="13" />
          ویرایش
        </button>
      </template>
      <template v-else>
        <button type="button" class="mg-icon-btn is-sm" :disabled="saving" title="ویرایش کالا" aria-label="ویرایش کالا" @click="emit('edit', product)">
          <UiIcon name="pencil" :size="13" />
        </button>
        <button
          v-if="product.status !== 'ACTIVE'"
          type="button"
          class="mg-btn is-approve is-sm"
          :disabled="saving"
          @click="emit('status', product, 'ACTIVE')"
        >
          <UiIcon name="check" :size="13" :stroke="2.6" />
          تأیید
        </button>
        <button
          v-if="product.status !== 'REJECTED'"
          type="button"
          class="mg-btn is-reject is-sm"
          :disabled="saving"
          @click="emit('status', product, 'REJECTED')"
        >
          <UiIcon name="close" :size="13" :stroke="2.6" />
          رد
        </button>
        <button
          v-if="product.status === 'ACTIVE'"
          type="button"
          class="mg-btn is-sm"
          :disabled="saving"
          title="بازگشت به صف بررسی"
          @click="emit('status', product, 'PENDING')"
        >
          بازبینی
        </button>
      </template>
      <NuxtLink :to="`/products/${product.slug}`" class="mg-icon-btn is-sm" target="_blank" aria-label="مشاهده در فروشگاه">
        <UiIcon name="external" :size="13" />
      </NuxtLink>
      <button
        type="button"
        class="mg-icon-btn is-sm is-danger"
        :disabled="saving"
        title="حذف کالا"
        aria-label="حذف کالا"
        @click="emit('delete', product)"
      >
        <UiIcon name="trash" :size="13" />
      </button>
    </div>
  </article>
</template>

<style scoped>
.mg-product {
  position: relative;
  display: grid;
  align-items: center;
  gap: 10px 12px;
  grid-template-columns: minmax(0, 1fr) 132px 116px 108px auto;
  grid-template-areas: 'main price stock status actions';
  padding: 11px 16px;
  border-bottom: 1px solid rgb(var(--c-hair));
  transition: background .15s;
}
.mg-product:last-child { border-bottom: 0; border-end-start-radius: 20px; border-end-end-radius: 20px; }
.mg-product:hover { background: rgb(var(--c-bg) / .65); }
.mg-product.is-pending::before {
  content: '';
  position: absolute;
  inset-block: 10px;
  inset-inline-start: 0;
  width: 3px;
  border-radius: 999px;
  background: rgb(var(--c-amber));
}

.mg-product-main { grid-area: main; display: flex; align-items: center; gap: 11px; min-width: 0; }
.mg-thumb {
  position: relative;
  display: grid;
  place-items: center;
  flex: none;
  width: 46px;
  height: 46px;
  overflow: hidden;
  border: 1px solid rgb(var(--c-hair));
  border-radius: 12px;
  background: #fff;
}
.mg-thumb img { width: 100%; height: 100%; object-fit: contain; padding: 4px; }
.mg-thumb-badge {
  position: absolute;
  inset-inline: 0;
  bottom: 0;
  padding-block: 1px;
  background: rgb(var(--c-coral-soft));
  color: rgb(var(--c-coral));
  font-size: 7px;
  font-weight: 800;
  text-align: center;
}
.mg-product-name { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: 800; color: rgb(var(--c-ink)); }
.mg-product-meta { display: flex; flex-wrap: nowrap; align-items: center; gap: 5px; margin-top: 2px; overflow: hidden; font-size: 10px; font-weight: 600; color: rgb(var(--c-muted)); min-width: 0; }
.mg-product-meta > span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mg-product-category { display: block; margin-top: 1px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 9.5px; font-weight: 600; color: rgb(var(--c-subtle)); }
.mg-dot { width: 3px; height: 3px; border-radius: 50%; background: rgb(var(--c-line)); flex: none; }

.mg-product-price { grid-area: price; display: flex; flex-direction: column; gap: 1px; }
.mg-price { font-size: 11.5px; font-weight: 800; color: rgb(var(--c-ink)); white-space: nowrap; }
.mg-price-old { font-size: 9.5px; font-weight: 600; color: rgb(var(--c-subtle)); text-decoration: line-through; }

.mg-product-stock { grid-area: stock; display: flex; flex-direction: column; gap: 4px; }
.mg-stock-count { font-size: 10.5px; font-weight: 800; }
.mg-meter { display: block; height: 4px; border-radius: 999px; overflow: hidden; }
.mg-meter-fill { display: block; height: 100%; border-radius: 999px; }

.mg-product-status { grid-area: status; display: flex; justify-content: flex-end; }
.mg-product-actions { grid-area: actions; display: flex; align-items: center; justify-content: flex-end; gap: 5px; }

@media (max-width: 1100px) {
  .mg-product {
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-areas:
      'main status'
      'price stock'
      'actions actions';
    row-gap: 8px;
  }
  .mg-product-price { flex-direction: row; align-items: baseline; gap: 6px; }
  .mg-product-stock { flex-direction: row; align-items: center; gap: 8px; }
  .mg-meter { width: 90px; }
  .mg-product-actions { justify-content: flex-start; padding-top: 2px; }
}
</style>
