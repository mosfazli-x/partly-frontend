<script setup lang="ts">
/** Modal shell shared by the mega menu, vehicle picker and mobile menu. */
const props = withDefaults(defineProps<{ open: boolean; labelledBy?: string; align?: 'center' | 'top'; panelClass?: string }>(), { align: 'center', panelClass: '' })
const emit = defineEmits<{ close: [] }>()
const panel = ref<HTMLElement | null>(null)

watch(() => props.open, (open) => {
  if (!import.meta.client) return
  document.documentElement.style.overflow = open ? 'hidden' : ''
  if (open) nextTick(() => panel.value?.focus())
})
onBeforeUnmount(() => { if (import.meta.client) document.documentElement.style.overflow = '' })

function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape') emit('close')
  if (event.key !== 'Tab' || !panel.value) return
  const nodes = panel.value.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])')
  if (!nodes.length) return
  const first = nodes[0]
  const last = nodes[nodes.length - 1]
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
}
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-200"
      enter-from-class="opacity-0"
      leave-active-class="transition-opacity duration-150"
      leave-to-class="opacity-0"
    >
      <div
        v-if="open"
        class="overlay"
        :class="align === 'top' ? 'sm:items-start sm:pt-6' : 'sm:items-center'"
        @click.self="emit('close')"
        @keydown="onKey"
      >
        <div
          ref="panel"
          class="modal-card animate-ui-pop"
          :class="panelClass"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="labelledBy"
          tabindex="-1"
        >
          <slot />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
