<script setup lang="ts">
/**
 * Area chart used on the overview. It is drawn on a fixed viewBox with
 * `vector-effect` so the stroke stays crisp at any container width, and time
 * flows right → left to match the RTL reading direction.
 */
const props = withDefaults(defineProps<{
  values: number[]
  labels?: string[]
  color?: string
  formatValue?: (value: number) => string
  formatAxis?: (value: number) => string
  height?: number
  emptyText?: string
}>(), {
  labels: () => [],
  color: 'rgb(var(--c-teal))',
  formatValue: (value: number) => value.toLocaleString('fa-IR'),
  formatAxis: undefined,
  height: 216,
  emptyText: 'داده‌ای برای نمایش نیست',
})

const WIDTH = 680
const PAD_TOP = 16
const PAD_BOTTOM = 10
const fillId = useId()

const series = computed(() => (props.values || []).map(value => Number(value) || 0))
const hasData = computed(() => series.value.length > 1 && series.value.some(value => value > 0))

/** Catmull-Rom style smoothing; keeps the curve readable without overshoot. */
function smoothPath(points: { x: number; y: number }[]) {
  if (points.length < 2) return ''
  let path = `M${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`
  for (let index = 0; index < points.length - 1; index++) {
    const p0 = points[index - 1] || points[index]
    const p1 = points[index]
    const p2 = points[index + 1]
    const p3 = points[index + 2] || p2
    const c1x = p1.x + (p2.x - p0.x) / 6
    const c1y = p1.y + (p2.y - p0.y) / 6
    const c2x = p2.x - (p3.x - p1.x) / 6
    const c2y = p2.y - (p3.y - p1.y) / 6
    path += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`
  }
  return path
}

const geometry = computed(() => {
  const values = series.value
  if (values.length < 2) return null
  const max = Math.max(...values)
  const span = max || 1
  const usable = props.height - PAD_TOP - PAD_BOTTOM
  const stepX = WIDTH / (values.length - 1)
  const points = values.map((value, index) => ({
    x: WIDTH - index * stepX,
    y: PAD_TOP + (1 - value / span) * usable,
    value,
  }))
  const line = smoothPath(points)
  const area = `${line} L0 ${props.height - PAD_BOTTOM} L${WIDTH} ${props.height - PAD_BOTTOM} Z`
  return { line, area, points, max }
})

const axisFormat = computed(() => props.formatAxis || props.formatValue)

const gridLines = computed(() => [0, 0.25, 0.5, 0.75, 1].map(ratio => ({
  y: PAD_TOP + ratio * (props.height - PAD_TOP - PAD_BOTTOM),
  label: geometry.value ? axisFormat.value(Math.round(geometry.value.max * (1 - ratio))) : '',
})))

const xLabels = computed(() => {
  const labels = props.labels || []
  if (labels.length < 2) return []
  const wanted = 5
  const step = (labels.length - 1) / (wanted - 1)
  return Array.from({ length: wanted }, (_, index) => labels[Math.round(index * step)])
})

const hover = ref<number | null>(null)
const root = ref<HTMLElement | null>(null)
// Axis ticks are anchored to the exact x of their data point and clamped at both edges.
function axisStyle(index: number) {
  const count = xLabels.value.length
  const total = Math.max(1, count - 1)
  const left = (1 - index / total) * 100
  const transform = index === 0 ? 'translateX(-100%)' : index === count - 1 ? 'translateX(0)' : 'translateX(-50%)'
  return { left: `${left}%`, transform }
}
const active = computed(() => {
  if (!geometry.value) return null
  const index = hover.value
  if (index === null || index < 0 || index >= geometry.value.points.length) return null
  return { point: geometry.value.points[index], label: (props.labels || [])[index] ?? '' }
})
const hoverPercent = computed(() => {
  if (!active.value) return 0
  return (active.value.point.x / WIDTH) * 100
})
function onMove(event: PointerEvent) {
  if (!root.value || !geometry.value) return
  const rect = root.value.getBoundingClientRect()
  const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
  hover.value = Math.round((1 - ratio) * (geometry.value.points.length - 1))
}
function onLeave() { hover.value = null }
</script>

<template>
  <div ref="root" class="mg-chart" :style="{ height: `${height}px` }" @pointermove="onMove" @pointerleave="onLeave">
    <p v-if="!hasData" class="mg-chart-empty">
      <span class="mg-chart-empty-icon"><UiIcon name="chart" :size="22" :stroke="1.6" /></span>
      {{ emptyText }}
    </p>

    <template v-else-if="geometry">
      <div class="mg-chart-grid" aria-hidden="true">
        <span v-for="(line, index) in gridLines" :key="index" class="mg-chart-gridline" :style="{ top: `${line.y}px` }">
          <span class="mg-chart-gridlabel">{{ line.label }}</span>
        </span>
      </div>

      <svg class="mg-chart-svg" :viewBox="`0 0 ${WIDTH} ${height}`" preserveAspectRatio="none" fill="none" role="img" aria-label="نمودار روند">
        <defs>
          <linearGradient :id="fillId" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" :stop-color="color" stop-opacity=".26" />
            <stop offset="70%" :stop-color="color" stop-opacity=".05" />
            <stop offset="100%" :stop-color="color" stop-opacity="0" />
          </linearGradient>
        </defs>
        <path :d="geometry.area" :fill="`url(#${fillId})`" />
        <path :d="geometry.line" :stroke="color" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
        <g v-if="active">
          <line :x1="active.point.x" :y1="PAD_TOP - 4" :x2="active.point.x" :y2="height - PAD_BOTTOM" :stroke="color" stroke-width="1" stroke-dasharray="3 4" opacity=".4" vector-effect="non-scaling-stroke" />
          <circle :cx="active.point.x" :cy="active.point.y" r="7" :fill="color" opacity=".14" vector-effect="non-scaling-stroke" />
          <circle :cx="active.point.x" :cy="active.point.y" r="4" fill="#fff" :stroke="color" stroke-width="2.4" vector-effect="non-scaling-stroke" />
        </g>
        <circle v-else :cx="geometry.points[0].x" :cy="geometry.points[0].y" r="3.4" fill="#fff" :stroke="color" stroke-width="2.2" vector-effect="non-scaling-stroke" />
      </svg>

      <div v-if="active" class="mg-chart-tip" :style="{ left: `${hoverPercent}%` }">
        <span class="mg-chart-tip-date">{{ active.label }}</span>
        <span class="mg-chart-tip-value">{{ formatValue(active.point.value) }}</span>
      </div>

      <div class="mg-chart-axis" aria-hidden="true">
        <span v-for="(label, index) in xLabels" :key="index" :style="axisStyle(index)">{{ label }}</span>
      </div>
    </template>
  </div>
</template>

<style scoped>
.mg-chart { position: relative; width: 100%; padding-bottom: 20px; }
.mg-chart-svg { position: absolute; inset: 0 0 20px; width: 100%; height: calc(100% - 20px); overflow: visible; }
.mg-chart-grid { position: absolute; inset: 0 0 20px; }
.mg-chart-gridline { position: absolute; inset-inline: 0; height: 1px; background: rgb(var(--c-hair)); }
.mg-chart-gridline:first-child { background: rgb(var(--c-line)); }
.mg-chart-gridlabel {
  position: absolute;
  inset-inline-start: 0;
  top: -8px;
  padding-inline: 5px;
  background: #fff;
  color: rgb(var(--c-subtle));
  font-size: 9px;
  font-weight: 700;
}
.mg-chart-axis { position: absolute; inset-inline: 0; bottom: 0; height: 14px; }
.mg-chart-axis span { position: absolute; top: 0; white-space: nowrap; font-size: 9.5px; font-weight: 700; color: rgb(var(--c-subtle)); }
.mg-chart-tip {
  position: absolute;
  top: -8px;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  gap: 1px;
  padding: 6px 10px;
  border-radius: 10px;
  background: rgb(var(--c-night));
  color: #fff;
  font-size: 10.5px;
  font-weight: 800;
  white-space: nowrap;
  pointer-events: none;
  box-shadow: 0 14px 30px -14px rgba(14, 38, 36, .8);
  z-index: 2;
}
.mg-chart-tip-date { color: rgba(255, 255, 255, .58); font-size: 9px; font-weight: 600; }
.mg-chart-empty {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 7px;
  color: rgb(var(--c-subtle));
  font-size: 11.5px;
  font-weight: 600;
}
.mg-chart-empty-icon { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 14px; background: rgb(var(--c-bg)); color: rgb(var(--c-subtle)); }
</style>
