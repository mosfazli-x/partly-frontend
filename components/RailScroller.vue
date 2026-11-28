<script setup lang="ts">
defineOptions({ inheritAttrs: false })
withDefaults(defineProps<{
  title?: string
  subtitle?: string
  to?: string
  linkLabel?: string
  arrows?: boolean
}>(), { linkLabel: 'مشاهده همه', arrows: true })
const track = ref<HTMLElement | null>(null)
const canPrev = ref(false)
const canNext = ref(false)

function update() {
  const el = track.value
  if (!el) return
  const max = el.scrollWidth - el.clientWidth
  canPrev.value = Math.abs(el.scrollLeft) > 4
  canNext.value = Math.abs(el.scrollLeft) < max - 4
}
function nudge(direction: 1 | -1) {
  const el = track.value
  if (!el) return
  el.scrollBy({ left: direction * Math.max(220, el.clientWidth * 0.7), behavior: 'smooth' })
}
onMounted(() => {
  update()
  track.value?.addEventListener('scroll', update, { passive: true })
  window.addEventListener('resize', update)
})
onBeforeUnmount(() => {
  track.value?.removeEventListener('scroll', update)
  window.removeEventListener('resize', update)
})
</script>

<template>
  <section class="min-w-0">
    <div v-if="title || $slots.actions" class="mb-3 flex flex-wrap items-center justify-between gap-2">
      <div class="min-w-0">
        <slot name="title">
          <h2 class="section-title">{{ title }}</h2>
        </slot>
        <p v-if="subtitle" class="mt-1 text-[11.5px] font-semibold text-ui-muted">{{ subtitle }}</p>
      </div>
      <div class="flex items-center gap-1.5">
        <slot name="actions" />
        <template v-if="arrows">
          <button type="button" class="grid h-8 w-8 place-items-center rounded-lg border border-ui-line bg-white text-ui-ink transition-colors hover:border-ui-teal hover:text-ui-teal-deep disabled:opacity-35 disabled:hover:border-ui-line" :disabled="!canPrev" aria-label="اسلاید قبلی" @click="nudge(1)">
            <UiIcon name="chevron-end" :size="16" />
          </button>
          <button type="button" class="grid h-8 w-8 place-items-center rounded-lg border border-ui-line bg-white text-ui-ink transition-colors hover:border-ui-teal hover:text-ui-teal-deep disabled:opacity-35 disabled:hover:border-ui-line" :disabled="!canNext" aria-label="اسلاید بعدی" @click="nudge(-1)">
            <UiIcon name="chevron-start" :size="16" />
          </button>
        </template>
        <NuxtLink v-if="to" :to="to" class="chip chip-soft h-8 gap-1">
          {{ linkLabel }}
          <UiIcon name="chevron-start" :size="13" />
        </NuxtLink>
      </div>
    </div>

    <div ref="track" class="rail no-scrollbar" :class="$attrs.class">
      <slot />
    </div>
  </section>
</template>
