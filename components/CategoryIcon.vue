<script setup lang="ts">
/**
 * Tinted category artwork used in the landing grid, the mega menu and
 * the listing sidebar. The glyph is picked from the category slug, with
 * a sensible fallback chain (parent code → generic part icon).
 */
const props = withDefaults(defineProps<{ slug?: string | null; code?: string | null; size?: 'sm' | 'md' | 'lg' }>(), { size: 'md' })

const GLYPHS: Record<string, string> = {
  'engine-drivetrain': '<path d="M6 9h2V7h5v2h3l2 3v6H4v-6z"/><path d="M9 7V5h4v2M2 13h2M20 13h2"/>',
  'braking-system': '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5"/><path d="M12 4v3M12 17v3M4 12h3M17 12h3"/>',
  'suspension-steering': '<path d="M7 3h10M9 3c0 3-3 3-3 6s3 3 3 6-3 3-3 6M15 3c0 3 3 3 3 6s-3 3-3 6 3 3 3 6M7 21h10"/>',
  'electrical-lighting': '<rect x="3" y="8" width="14" height="10" rx="2"/><path d="M7 8V6h6v2M17 11h4v4h-4"/><path d="M8 11v4M11 11v4"/>',
  'body-exterior': '<path d="M3 15l2-5a2 2 0 0 1 1.9-1.3h10.2A2 2 0 0 1 19 10l2 5v3h-3M6 18H3v-3h18"/><circle cx="7.5" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/>',
  'interior-comfort': '<path d="M7 4h3v8h4v3H7z"/><path d="M14 15h5v5h-2v-3h-3z"/><path d="M5 12h2v8H5z"/>',
  'maintenance-fluids': '<path d="M8 3h5l1 4H7zM6 7h9v4a4.5 4.5 0 0 1-9 0z"/><path d="M15 9h3v5a3 3 0 0 1-3 3"/><path d="M11 21v-3"/>',
  'automotive-filters': '<path d="M4 5h16l-6 7v7l-4 2v-9z"/>',
  'motorcycle-engine': '<circle cx="6" cy="16" r="4"/><circle cx="18" cy="16" r="4"/><path d="M6 16l4-6h5l3 6M10 10V7h4"/>',
  'motorcycle-electrical': '<circle cx="5.5" cy="16.5" r="3.5"/><circle cx="18.5" cy="16.5" r="3.5"/><path d="M5.5 16.5L10 8h5l3.5 8.5M12 8V5"/>',
  default: '<path d="M12 3l3 3-3 3-3-3z"/><circle cx="12" cy="15" r="5"/><path d="M12 10v10"/>',
}

const ACCENTS: Record<string, { bg: string; ink: string }> = {
  'engine-drivetrain': { bg: 'bg-ui-teal-soft', ink: 'text-ui-teal-deep' },
  'braking-system': { bg: 'bg-ui-orange-soft', ink: 'text-ui-orange-text' },
  'suspension-steering': { bg: 'bg-ui-blue-soft', ink: 'text-ui-blue' },
  'electrical-lighting': { bg: 'bg-ui-violet-soft', ink: 'text-ui-violet' },
  'body-exterior': { bg: 'bg-ui-green-soft', ink: 'text-ui-green' },
  'interior-comfort': { bg: 'bg-ui-coral-soft', ink: 'text-ui-coral' },
  'maintenance-fluids': { bg: 'bg-ui-orange-wash', ink: 'text-ui-orange-deep' },
}
const FALLBACK_ACCENTS = [
  { bg: 'bg-ui-teal-soft', ink: 'text-ui-teal-deep' },
  { bg: 'bg-ui-orange-wash', ink: 'text-ui-orange-text' },
  { bg: 'bg-ui-blue-soft', ink: 'text-ui-blue' },
  { bg: 'bg-ui-violet-soft', ink: 'text-ui-violet' },
  { bg: 'bg-ui-green-soft', ink: 'text-ui-green' },
  { bg: 'bg-ui-coral-soft', ink: 'text-ui-coral' },
]

const glyph = computed(() => GLYPHS[props.slug || ''] || GLYPHS.default)
const accent = computed(() => ACCENTS[props.slug || ''] || FALLBACK_ACCENTS[(Number(props.code?.[2] ?? 0) || 0) % FALLBACK_ACCENTS.length])
const box = computed(() => props.size === 'lg' ? 'h-16 w-16 rounded-[20px]' : props.size === 'sm' ? 'h-10 w-10 rounded-xl' : 'h-[52px] w-[52px] rounded-[16px]')
const glyphSize = computed(() => props.size === 'lg' ? 'h-9 w-9' : props.size === 'sm' ? 'h-5 w-5' : 'h-7 w-7')
</script>

<template>
  <span :class="['grid place-items-center transition-colors', box, accent.bg]">
    <svg :class="[glyphSize, accent.ink]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" v-html="glyph" />
  </span>
</template>
