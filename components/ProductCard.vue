<script setup lang="ts">
const props = withDefaults(defineProps<{ product: any; showAdd?: boolean }>(), { showAdd: true })
const emit = defineEmits<{ add: [product: any] }>()
const percent = computed(() => discountPercent(props.product?.compareAt, props.product?.price))
const inStock = computed(() => Number(props.product?.stock) > 0)
const link = computed(() => `/products/${props.product?.slug}`)
const fallback = ref(false)

function addToCart() {
  if (!inStock.value) return
  emit('add', props.product)
}
</script>

<template>
  <article class="group relative flex h-full flex-col rounded-[18px] border border-ui-line bg-white p-2 transition-[transform,box-shadow,border-color] duration-300 ease-ui hover:-translate-y-0.5 hover:border-ui-teal-soft hover:shadow-card">
    <NuxtLink :to="link" class="relative block overflow-hidden rounded-[14px] bg-white" :aria-label="product.name">
      <div class="aspect-[1/1] w-full p-2">
        <img
          v-if="!fallback && product.image"
          :src="product.image"
          :alt="product.name"
          loading="lazy"
          class="h-full w-full object-contain transition-transform duration-500 ease-ui group-hover:scale-[1.04]"
          @error="fallback = true"
        >
        <div v-else class="grid h-full w-full place-items-center rounded-xl bg-ui-hair text-ui-subtle">
          <UiIcon name="package" :size="34" :stroke="1.4" />
        </div>
      </div>
      <span v-if="percent" class="tag-discount" :aria-label="`${percent} درصد تخفیف`">{{ percent.toLocaleString('fa-IR') }}٪</span>
      <span v-if="!inStock" class="absolute inset-0 grid place-items-center rounded-[14px] bg-white/70 text-[12.5px] font-black text-ui-coral">ناموجود</span>
    </NuxtLink>

    <div class="flex flex-1 flex-col px-1 pb-0.5 pt-2">
      <NuxtLink :to="link" class="clamp-2 min-h-[40px] text-center text-[12.5px] font-bold leading-[1.7] text-ui-ink transition-colors hover:text-ui-teal-deep">
        {{ product.name }}
      </NuxtLink>

      <div class="mt-auto flex items-end justify-between gap-1 pt-2.5">
        <button
          v-if="showAdd"
          type="button"
          class="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-ui-teal text-white transition-colors hover:bg-ui-teal-deep disabled:bg-ui-hair disabled:text-ui-subtle"
          :disabled="!inStock"
          :aria-label="`افزودن ${product.name} به سبد خرید`"
          @click="addToCart"
        >
          <UiIcon name="plus" :size="18" :stroke="2.4" />
        </button>
        <span v-else class="h-9 w-9" />

        <div class="min-w-0 text-end">
          <div v-if="percent" class="flex items-center justify-end gap-1.5 whitespace-nowrap">
            <span class="badge-orange h-[18px] px-1.5 text-[10.5px]">{{ percent.toLocaleString('fa-IR') }}٪</span>
            <s class="price-old">{{ formatTomanFull(product.compareAt) }}</s>
          </div>
          <p class="mt-1 flex items-baseline justify-end gap-1 whitespace-nowrap">
            <span class="text-[15px] font-black leading-none text-ui-ink">{{ formatTomanFull(product.price) }}</span>
            <span class="text-[10.5px] font-semibold text-ui-muted">تومان</span>
          </p>
        </div>
      </div>
    </div>
  </article>
</template>
