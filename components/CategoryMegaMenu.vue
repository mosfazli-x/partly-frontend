<script setup lang="ts">
const props = defineProps<{ open: boolean; categories: any[] }>()
const emit = defineEmits<{ close: [] }>()
const roots = computed(() => (props.categories || []).filter(c => c?.slug).slice(0, 9))
function count(cat: any) {
  return Number(cat?.productCount ?? cat?.directProductCount ?? 0)
}
</script>

<template>
  <UiModal :open="open" labelled-by="mega-title" align="top" panel-class="max-w-[1200px]" @close="emit('close')">
    <div class="mx-4 flex items-center justify-between gap-3 border-b border-ui-hair py-4 sm:mx-6 lg:mx-8">
      <div class="flex min-w-0 items-center gap-3">
        <span class="grid h-11 w-11 place-items-center rounded-xl bg-ui-teal text-white"><UiIcon name="grid" :size="20" /></span>
        <div class="min-w-0">
          <h2 id="mega-title" class="text-[17px] font-black text-ui-ink">همه دسته‌بندی‌ها</h2>
          <p class="mt-0.5 text-[11.5px] font-semibold text-ui-muted">دسته اصلی یا زیردسته را انتخاب کنید</p>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <NuxtLink to="/brands" class="btn-white btn-sm hidden border border-ui-line sm:inline-flex" @click="emit('close')">همه محصولات</NuxtLink>
        <button type="button" class="btn-icon h-9 w-9" aria-label="بستن" @click="emit('close')"><UiIcon name="close" :size="18" /></button>
      </div>
    </div>

    <div class="grid gap-3 p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-3 lg:gap-4 lg:p-8">
      <article
        v-for="cat in roots"
        :key="cat.id || cat.slug"
        class="rounded-2xl border border-ui-line bg-white p-3.5 transition-colors hover:border-ui-teal-soft lg:p-4"
      >
        <NuxtLink :to="`/brands?category=${cat.slug}`" class="group flex items-center gap-3" @click="emit('close')">
          <CategoryIcon :slug="cat.slug" :code="cat.code" size="lg" />
          <span class="min-w-0 flex-1">
            <span class="block text-[14.5px] font-black leading-6 text-ui-ink group-hover:text-ui-teal-deep">{{ cat.name }}</span>
            <span class="mt-0.5 block text-[11px] font-semibold text-ui-muted">
              {{ (cat.children?.length || 0).toLocaleString('fa-IR') }} زیردسته
            </span>
          </span>
          <span class="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ui-teal-soft text-ui-teal-deep transition-transform group-hover:-translate-x-0.5">
            <UiIcon name="chevron-start" :size="15" />
          </span>
        </NuxtLink>

        <ul v-if="cat.children?.length" class="mt-3 border-t border-ui-hair">
          <li v-for="child in cat.children.slice(0, 6)" :key="child.id || child.slug">
            <NuxtLink
              :to="`/brands?category=${child.slug}`"
              class="flex items-center justify-between gap-2 border-b border-ui-hair py-2 text-[12.5px] font-bold text-ui-ink last:border-0 hover:text-ui-teal-deep"
              @click="emit('close')"
            >
              <span class="truncate">{{ child.name }}</span>
              <span class="flex items-center gap-1.5 text-ui-subtle">
                <span v-if="count(child)" class="text-[10.5px] font-semibold">{{ count(child).toLocaleString('fa-IR') }}</span>
                <UiIcon name="chevron-start" :size="13" />
              </span>
            </NuxtLink>
          </li>
        </ul>
      </article>
    </div>

    <div class="mx-4 mb-4 rounded-xl bg-ui-teal-wash px-4 py-3 text-[12px] font-semibold text-ui-teal-deep sm:mx-6 lg:mx-8">
      با انتخاب «خودروی من» در هدر، فقط قطعات سازگار با خودروی شما نمایش داده می‌شود.
    </div>
  </UiModal>
</template>
