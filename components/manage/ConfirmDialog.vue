<script setup lang="ts">
/**
 * Destructive-action confirmation. It is deliberately small and explicit: the
 * caller supplies the wording, this component owns focus, escape handling and
 * the busy state so a second click cannot fire the action twice.
 */
const props = withDefaults(defineProps<{
  open: boolean
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  tone?: 'danger' | 'neutral'
  busy?: boolean
}>(), {
  description: '',
  confirmLabel: 'تأیید',
  cancelLabel: 'انصراف',
  tone: 'danger',
  busy: false,
})

const emit = defineEmits<{ close: []; confirm: [] }>()
const cancelButton = ref<HTMLButtonElement | null>(null)

// Escape closes, and the safe choice keeps focus when the dialog opens.
function onKey(event: KeyboardEvent) {
  if (!props.open) return
  if (event.key === 'Escape' && !props.busy) emit('close')
}
watch(() => props.open, open => {
  if (!open || !import.meta.client) return
  nextTick(() => cancelButton.value?.focus())
})
onMounted(() => document.addEventListener('keydown', onKey))
onBeforeUnmount(() => document.removeEventListener('keydown', onKey))
</script>

<template>
  <UiModal :open="open" labelled-by="mg-confirm-title" panel-class="max-w-[440px]" @close="busy ? undefined : emit('close')">
    <div class="mg-confirm" :class="`is-${tone}`">
      <span class="mg-confirm-icon">
        <UiIcon :name="tone === 'danger' ? 'alert-triangle' : 'shield'" :size="22" :stroke="1.9" />
      </span>

      <div class="min-w-0">
        <h2 id="mg-confirm-title" class="mg-confirm-title">{{ title }}</h2>
        <p v-if="description" class="mg-confirm-text">{{ description }}</p>
        <slot />
      </div>
    </div>

    <div class="mg-confirm-actions">
      <button ref="cancelButton" type="button" class="mg-btn is-sm" :disabled="busy" @click="emit('close')">
        {{ cancelLabel }}
      </button>
      <button
        type="button"
        class="mg-btn is-sm"
        :class="tone === 'danger' ? 'is-danger-solid' : 'is-solid'"
        :disabled="busy"
        @click="emit('confirm')"
      >
        <span v-if="busy" class="mg-confirm-spinner" aria-hidden="true" />
        {{ busy ? 'در حال انجام…' : confirmLabel }}
      </button>
    </div>
  </UiModal>
</template>

<style scoped>
.mg-confirm { display: flex; align-items: flex-start; gap: 12px; padding: 20px 20px 16px; }
.mg-confirm-icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 44px;
  height: 44px;
  border-radius: 14px;
}
.mg-confirm.is-danger .mg-confirm-icon { background: rgb(var(--c-coral-soft)); color: rgb(var(--c-coral)); }
.mg-confirm.is-neutral .mg-confirm-icon { background: rgb(var(--c-teal-soft)); color: rgb(var(--c-teal-deep)); }
.mg-confirm-title { font-size: 14.5px; font-weight: 900; color: rgb(var(--c-ink)); }
.mg-confirm-text { margin-top: 5px; font-size: 11.5px; font-weight: 600; line-height: 1.95; color: rgb(var(--c-muted)); }
.mg-confirm-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 7px;
  padding: 12px 20px;
  border-top: 1px solid rgb(var(--c-hair));
  background: rgb(var(--c-bg) / .6);
}
.mg-confirm-spinner {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid currentColor;
  border-inline-start-color: transparent;
  animation: mg-confirm-spin .7s linear infinite;
}
@keyframes mg-confirm-spin { to { transform: rotate(360deg); } }
</style>
