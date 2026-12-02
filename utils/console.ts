// Shared vocabulary for the management console (/admin, /vendor, /account).
// Keeping labels, tones and formatters here means every list, pill and card
// speaks the same language instead of each screen inventing its own.

export type ConsoleTone = 'teal' | 'green' | 'orange' | 'coral' | 'blue' | 'violet' | 'amber' | 'muted'

export const CONSOLE_LABELS: Record<string, string> = {
  // product & user status
  ACTIVE: 'فعال',
  PENDING: 'در انتظار',
  SUSPENDED: 'تعلیق‌شده',
  REJECTED: 'رد شده',
  // order status
  PROCESSING: 'در حال آماده‌سازی',
  SHIPPED: 'ارسال‌شده',
  DELIVERED: 'تحویل‌شده',
  CANCELLED: 'لغوشده',
  // roles
  CUSTOMER: 'خریدار',
  VENDOR: 'فروشنده',
  ADMIN: 'مدیر',
}

export function consoleLabel(value: string | null | undefined) {
  if (!value) return '—'
  return CONSOLE_LABELS[value] || value
}

const STATUS_TONES: Record<string, ConsoleTone> = {
  ACTIVE: 'green',
  DELIVERED: 'green',
  PENDING: 'amber',
  PROCESSING: 'blue',
  SHIPPED: 'violet',
  SUSPENDED: 'coral',
  CANCELLED: 'coral',
  REJECTED: 'coral',
  CUSTOMER: 'blue',
  VENDOR: 'violet',
  ADMIN: 'teal',
}

export function consoleStatusTone(status: string | null | undefined): ConsoleTone {
  return (status && STATUS_TONES[status]) || 'muted'
}

/** Static Tailwind classes per tone so the JIT compiler can see every variant. */
export const CONSOLE_TONE_CLASS: Record<ConsoleTone, { chip: string; dot: string; soft: string; ink: string }> = {
  teal: { chip: 'bg-ui-teal-soft text-ui-teal-deep', dot: 'bg-ui-teal', soft: 'bg-ui-teal-wash', ink: 'text-ui-teal-deep' },
  green: { chip: 'bg-ui-green-soft text-ui-green', dot: 'bg-ui-green', soft: 'bg-ui-green-soft', ink: 'text-ui-green' },
  orange: { chip: 'bg-ui-orange-soft text-ui-orange-text', dot: 'bg-ui-orange', soft: 'bg-ui-orange-wash', ink: 'text-ui-orange-text' },
  coral: { chip: 'bg-ui-coral-soft text-ui-coral', dot: 'bg-ui-coral', soft: 'bg-ui-coral-soft', ink: 'text-ui-coral' },
  blue: { chip: 'bg-ui-blue-soft text-ui-blue', dot: 'bg-ui-blue', soft: 'bg-ui-blue-soft', ink: 'text-ui-blue' },
  violet: { chip: 'bg-ui-violet-soft text-ui-violet', dot: 'bg-ui-violet', soft: 'bg-ui-violet-soft', ink: 'text-ui-violet' },
  amber: { chip: 'bg-ui-orange-wash text-ui-orange-text', dot: 'bg-ui-amber', soft: 'bg-ui-orange-wash', ink: 'text-ui-orange-text' },
  muted: { chip: 'bg-ui-hair text-ui-muted', dot: 'bg-ui-subtle', soft: 'bg-ui-hair', ink: 'text-ui-muted' },
}

export const CONSOLE_STATUS_ORDER = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'] as const

/** The four happy-path stages of an order, used by progress tracks. */
export const CONSOLE_ORDER_STAGES = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED'] as const

export function consoleStageIndex(status: string | null | undefined) {
  return CONSOLE_ORDER_STAGES.indexOf(status as typeof CONSOLE_ORDER_STAGES[number])
}

/** Raw CSS colours for SVG charts, mirroring CONSOLE_TONE_CLASS. */
export const CONSOLE_TONE_COLOR: Record<ConsoleTone, string> = {
  teal: 'rgb(var(--c-teal))',
  green: 'rgb(var(--c-green))',
  orange: 'rgb(var(--c-orange))',
  coral: 'rgb(var(--c-coral))',
  blue: 'rgb(var(--c-blue))',
  violet: 'rgb(var(--c-violet))',
  amber: 'rgb(var(--c-amber))',
  muted: 'rgb(var(--c-subtle))',
}

export function shortOrderId(id: string | null | undefined) {
  return (id || '').slice(-8).toUpperCase()
}

export function initialsOf(value?: string | null) {
  const source = (value || '').trim()
  if (!source) return '؟'
  return source.split(/\s+/).slice(0, 2).map(part => part.charAt(0)).join('')
}

export function consoleNumber(value: unknown) {
  const amount = Number(value || 0)
  return Number.isFinite(amount) ? amount.toLocaleString('fa-IR') : '۰'
}

export function consolePercent(value: number, total: number) {
  if (!total) return 0
  return Math.round((value / total) * 100)
}

export function consoleDate(value: string | Date | null | undefined) {
  if (!value) return '—'
  const date = value instanceof Date ? value : new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' })
}

export function consoleDateTime(value: string | Date | null | undefined) {
  if (!value) return '—'
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return `${date.toLocaleDateString('fa-IR', { month: 'short', day: 'numeric' })}، ${date.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}`
}

export function consoleRelativeTime(value: string | Date | null | undefined) {
  if (!value) return '—'
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  const diff = Date.now() - date.getTime()
  if (diff < 60_000) return 'همین حالا'
  if (diff < 3_600_000) return `${consoleNumber(Math.floor(diff / 60_000))} دقیقه پیش`
  if (diff < 86_400_000) return `${consoleNumber(Math.floor(diff / 3_600_000))} ساعت پیش`
  if (diff < 30 * 86_400_000) return `${consoleNumber(Math.floor(diff / 86_400_000))} روز پیش`
  return consoleDate(date)
}

/** Short axis label for a `YYYY-MM-DD` bucket, parsed as a local date. */
export function consoleShortDate(value: string | null | undefined) {
  if (!value) return ''
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('fa-IR', { month: 'short', day: 'numeric' })
}

/** Long, human date used in the console greeting. */
export function consoleTodayLabel(value: Date = new Date()) {
  return value.toLocaleDateString('fa-IR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}

export function consoleGreeting(value: Date = new Date()) {
  const hour = value.getHours()
  if (hour < 12) return 'صبح بخیر'
  if (hour < 17) return 'وقت بخیر'
  return 'شب بخیر'
}

/** Compact money/number for chart axes, e.g. ۱۲٫۴ میلیون. */
export function consoleCompact(value: unknown) {
  const amount = Number(value) || 0
  const magnitude = Math.abs(amount)
  const trim = (input: number) => input.toLocaleString('fa-IR', { maximumFractionDigits: 1 })
  if (magnitude >= 1_000_000_000) return `${trim(amount / 1_000_000_000)} میلیارد`
  if (magnitude >= 1_000_000) return `${trim(amount / 1_000_000)} میلیون`
  if (magnitude >= 1_000) return `${trim(amount / 1_000)} هزار`
  return consoleNumber(amount)
}

/** Label for the visible window of a daily series, e.g. «۱ تا ۱۴ آذر». */
export function consoleRange(series: any[] | null | undefined) {
  const list = series || []
  if (!list.length) return ''
  const first = consoleShortDate(list[0]?.date)
  const last = consoleShortDate(list.at(-1)?.date)
  if (!first || !last) return ''
  return first === last ? first : `${first} تا ${last}`
}
/** Turns a daily series into a compact list of numbers for sparklines. */
export function seriesValues(series: any[] | null | undefined, key: string) {
  return (series || []).map(point => Number(point?.[key] || 0))
}

/** Percentage change between the first and second half of a series window. */
export function seriesMomentum(values: number[]) {
  if (values.length < 4) return null
  const half = Math.floor(values.length / 2)
  const previous = values.slice(0, half).reduce((sum, value) => sum + value, 0)
  const current = values.slice(half).reduce((sum, value) => sum + value, 0)
  if (!previous) return current > 0 ? 100 : null
  return Math.round(((current - previous) / previous) * 100)
}

export function stockTone(stock: number): ConsoleTone {
  if (!stock) return 'coral'
  if (stock <= 5) return 'orange'
  return 'green'
}
