<script setup lang="ts">
/**
 * Side sheet for create/edit forms. It anchors to the inline-end edge so the
 * console navigation on the start side stays visible while a form is open.
 */
const props = withDefaults(defineProps<{
  open: boolean
  title: string
  subtitle?: string
  width?: 'md' | 'lg'
}>(), { subtitle: '', width: 'md' })

const emit = defineEmits<{ close: [] }>()
const panel = ref<HTMLElement | null>(null)

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.open) emit('close')
}
watch(() => props.open, open => {
  if (!import.meta.client) return
  document.body.style.overflow = open ? 'hidden' : ''
  if (open) nextTick(() => panel.value?.focus())
}, { immediate: true })
onMounted(() => document.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
  if (import.meta.client) document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <Transition name="mg-drawer">
      <div v-if="open" class="mg-drawer-root" role="dialog" aria-modal="true" :aria-label="title" @click.self="emit('close')">
        <div ref="panel" class="mg-drawer-panel" :class="width === 'lg' ? 'is-lg' : ''" tabindex="-1">
          <span class="mg-drawer-accent" aria-hidden="true" />

          <header class="mg-drawer-head">
            <div class="min-w-0">
              <p class="mg-drawer-eyebrow">{{ subtitle || 'فرم مدیریت' }}</p>
              <h2 class="mg-drawer-title">{{ title }}</h2>
            </div>
            <button type="button" class="mg-drawer-close" aria-label="بستن" @click="emit('close')">
              <UiIcon name="close" :size="16" />
            </button>
          </header>

          <div class="mg-drawer-body">
            <slot />
          </div>

          <footer v-if="$slots.footer" class="mg-drawer-foot">
            <slot name="footer" />
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.mg-drawer-root {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: flex;
  justify-content: flex-start;
  background: rgba(14, 38, 36, .5);
  backdrop-filter: blur(3px);
}
.mg-drawer-panel {
  position: relative;
  display: flex;
  flex-direction: column;
  width: min(100%, 540px);
  height: 100%;
  margin-inline-start: auto;
  background: rgb(var(--c-card));
  box-shadow: -34px 0 80px -34px rgba(14, 38, 36, .6);
  outline: none;
}
.mg-drawer-panel.is-lg { width: min(100%, 740px); }
.mg-drawer-accent {
  position: absolute;
  inset-block: 0;
  inset-inline-start: 0;
  width: 3px;
  background: linear-gradient(180deg, rgb(var(--c-teal)), rgb(var(--c-teal-deep)) 55%, rgb(var(--c-orange)));
}
.mg-drawer-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 20px 15px;
  border-bottom: 1px solid rgb(var(--c-hair));
  background: linear-gradient(180deg, rgb(var(--c-teal-wash)), #fff 82%);
}
.mg-drawer-eyebrow { font-size: 9.5px; font-weight: 800; letter-spacing: .08em; color: rgb(var(--c-orange-text)); }
.mg-drawer-title { margin-top: 2px; font-size: 17px; font-weight: 900; color: rgb(var(--c-ink)); }
.mg-drawer-close {
  display: grid;
  place-items: center;
  flex: none;
  width: 34px;
  height: 34px;
  border: 1px solid rgb(var(--c-line));
  border-radius: 10px;
  background: #fff;
  color: rgb(var(--c-muted));
  transition: background .15s, color .15s, border-color .15s;
}
.mg-drawer-close:hover { border-color: rgb(var(--c-coral)); background: rgb(var(--c-coral-soft)); color: rgb(var(--c-coral)); }
.mg-drawer-body { flex: 1; overflow-y: auto; padding: 18px 20px 26px; }
.mg-drawer-foot {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  border-top: 1px solid rgb(var(--c-hair));
  background: #fff;
}
.mg-drawer-enter-active, .mg-drawer-leave-active { transition: opacity .2s ease; }
.mg-drawer-enter-active .mg-drawer-panel, .mg-drawer-leave-active .mg-drawer-panel { transition: transform .28s cubic-bezier(.22, 1, .36, 1); }
.mg-drawer-enter-from, .mg-drawer-leave-to { opacity: 0; }
.mg-drawer-enter-from .mg-drawer-panel, .mg-drawer-leave-to .mg-drawer-panel { transform: translateX(-100%); }
@media (max-width: 640px) {
  .mg-drawer-root { align-items: flex-end; }
  .mg-drawer-panel, .mg-drawer-panel.is-lg { width: 100%; height: 92dvh; margin: 0; border-radius: 22px 22px 0 0; }
  .mg-drawer-accent { inset-inline: 24px; inset-block: auto 0; width: auto; height: 3px; border-radius: 999px; }
  .mg-drawer-enter-from .mg-drawer-panel, .mg-drawer-leave-to .mg-drawer-panel { transform: translateY(100%); }
}
</style>
