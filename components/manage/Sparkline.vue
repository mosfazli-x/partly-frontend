<script setup lang="ts">
/** Tiny trend line; in RTL the oldest point sits on the right edge. */
const props = withDefaults(defineProps<{
  values: number[]
  color?: string
  width?: number
  height?: number
  filled?: boolean
}>(), { color: 'rgb(var(--c-teal))', width: 96, height: 30, filled: true })

const id = useId()

const geometry = computed(() => {
  const values = (props.values || []).map(value => Number(value) || 0)
  if (values.length < 2) return null
  const max = Math.max(...values)
  const min = Math.min(...values)
  const span = max - min || 1
  const pad = 3
  const stepX = props.width / (values.length - 1)
  const points = values.map((value, index) => ({
    x: props.width - index * stepX,
    y: pad + (1 - (value - min) / span) * (props.height - pad * 2),
  }))
  const line = points.map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(' ')
  const area = `${line} L0 ${props.height} L${props.width} ${props.height} Z`
  return { line, area, last: points[0] }
})
</script>

<template>
  <svg
    v-if="geometry"
    :viewBox="`0 0 ${width} ${height}`"
    :width="width"
    :height="height"
    fill="none"
    aria-hidden="true"
    class="mg-spark"
  >
    <defs>
      <linearGradient :id="id" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" :stop-color="color" stop-opacity=".24" />
        <stop offset="100%" :stop-color="color" stop-opacity="0" />
      </linearGradient>
    </defs>
    <path v-if="filled" :d="geometry.area" :fill="`url(#${id})`" />
    <path :d="geometry.line" :stroke="color" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
    <circle :cx="geometry.last.x" :cy="geometry.last.y" r="2.4" :fill="color" />
  </svg>
</template>

<style scoped>
.mg-spark { display: block; overflow: visible; }
</style>
