<script setup lang="ts">
/** KPI tile: value, context line, momentum chip and a 14-day sparkline. */
const props = withDefaults(defineProps<{
  label: string
  value: string
  icon: string
  tone?: ConsoleTone
  hint?: string
  series?: number[]
  trend?: number | null
  unit?: string
}>(), { tone: 'teal', hint: '', series: () => [], trend: null, unit: '' })

const classes = computed(() => CONSOLE_TONE_CLASS[props.tone])
const color = computed(() => CONSOLE_TONE_COLOR[props.tone])
const up = computed(() => (props.trend ?? 0) >= 0)
const style = computed(() => ({ '--kpi': color.value }))
</script>

<template>
  <article class="mg-kpi" :style="style">
    <span class="mg-kpi-accent" aria-hidden="true" />

    <header class="mg-kpi-head">
      <span class="mg-kpi-icon" :class="classes.chip">
        <UiIcon :name="icon" :size="17" :stroke="1.9" />
      </span>
      <span
        v-if="trend !== null"
        class="mg-kpi-trend"
        :class="up ? 'is-up' : 'is-down'"
        title="تغییر نسبت به نیمه نخست بازه"
      >
        <UiIcon :name="up ? 'arrow-up' : 'arrow-down'" :size="10" :stroke="2.8" />
        {{ Math.abs(trend).toLocaleString('fa-IR') }}٪
      </span>
    </header>

    <p class="mg-kpi-value">
      {{ value }}
      <span v-if="unit" class="mg-kpi-unit">{{ unit }}</span>
    </p>
    <p class="mg-kpi-label">{{ label }}</p>

    <footer class="mg-kpi-foot">
      <span class="mg-kpi-hint">{{ hint }}</span>
      <ManageSparkline v-if="series.length > 1" :values="series" :color="color" :width="78" :height="26" />
    </footer>
  </article>
</template>

<style scoped>
.mg-kpi {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 1px;
  overflow: hidden;
  padding: 13px 14px 11px;
  border: 1px solid rgb(var(--c-line));
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 1px 2px rgba(18, 49, 47, .03);
  transition: border-color .18s, box-shadow .18s, transform .18s;
}
.mg-kpi:hover {
  border-color: rgb(var(--c-teal-soft));
  box-shadow: 0 16px 34px -24px rgba(18, 49, 47, .5);
  transform: translateY(-1px);
}
.mg-kpi-accent {
  position: absolute;
  inset-inline: 0;
  top: 0;
  height: 3px;
  background: var(--kpi);
  opacity: 0;
  transition: opacity .18s;
}
.mg-kpi:hover .mg-kpi-accent { opacity: .9; }

.mg-kpi-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.mg-kpi-icon { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 10px; }
.mg-kpi-trend {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  height: 19px;
  padding-inline: 6px;
  border-radius: 999px;
  font-size: 9.5px;
  font-weight: 800;
}
.mg-kpi-trend.is-up { background: rgb(var(--c-green-soft)); color: rgb(var(--c-green)); }
.mg-kpi-trend.is-down { background: rgb(var(--c-coral-soft)); color: rgb(var(--c-coral)); }

.mg-kpi-value {
  margin-top: 11px;
  font-size: 23px;
  font-weight: 900;
  line-height: 1.15;
  letter-spacing: -.01em;
  color: rgb(var(--c-ink));
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.mg-kpi-unit { margin-inline-start: 3px; font-size: 10px; font-weight: 700; color: rgb(var(--c-muted)); }
.mg-kpi-label { margin-top: 1px; font-size: 11px; font-weight: 700; color: rgb(var(--c-muted)); }

.mg-kpi-foot { display: flex; align-items: flex-end; justify-content: space-between; gap: 8px; margin-top: 9px; }
.mg-kpi-hint { font-size: 10px; font-weight: 600; line-height: 1.7; color: rgb(var(--c-subtle)); }
</style>
