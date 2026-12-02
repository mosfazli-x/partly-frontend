import type { Config } from 'tailwindcss'

/**
 * Design tokens are declared once here and mirrored as CSS variables
 * in `assets/css/main.css`. Everything visual in the storefront reads
 * from this palette so a single change re-skins the whole site.
 */
export default <Partial<Config>>{
  content: [
    './components/**/*.{vue,js,ts}',
    './composables/**/*.{js,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './utils/**/*.{js,ts}',
    './app.vue',
    './error.vue',
  ],
  theme: {
    extend: {
      colors: {
        ui: {
          ink: 'rgb(var(--c-ink) / <alpha-value>)',
          muted: 'rgb(var(--c-muted) / <alpha-value>)',
          subtle: 'rgb(var(--c-subtle) / <alpha-value>)',
          line: 'rgb(var(--c-line) / <alpha-value>)',
          hair: 'rgb(var(--c-hair) / <alpha-value>)',
          bg: 'rgb(var(--c-bg) / <alpha-value>)',
          card: 'rgb(var(--c-card) / <alpha-value>)',
          teal: {
            DEFAULT: 'rgb(var(--c-teal) / <alpha-value>)',
            deep: 'rgb(var(--c-teal-deep) / <alpha-value>)',
            soft: 'rgb(var(--c-teal-soft) / <alpha-value>)',
            wash: 'rgb(var(--c-teal-wash) / <alpha-value>)',
          },
          orange: {
            DEFAULT: 'rgb(var(--c-orange) / <alpha-value>)',
            text: 'rgb(var(--c-orange-text) / <alpha-value>)',
            deep: 'rgb(var(--c-orange-deep) / <alpha-value>)',
            soft: 'rgb(var(--c-orange-soft) / <alpha-value>)',
            wash: 'rgb(var(--c-orange-wash) / <alpha-value>)',
          },
          amber: 'rgb(var(--c-amber) / <alpha-value>)',
          blue: {
            DEFAULT: 'rgb(var(--c-blue) / <alpha-value>)',
            soft: 'rgb(var(--c-blue-soft) / <alpha-value>)',
          },
          green: {
            DEFAULT: 'rgb(var(--c-green) / <alpha-value>)',
            soft: 'rgb(var(--c-green-soft) / <alpha-value>)',
          },
          coral: {
            DEFAULT: 'rgb(var(--c-coral) / <alpha-value>)',
            soft: 'rgb(var(--c-coral-soft) / <alpha-value>)',
          },
          violet: {
            DEFAULT: 'rgb(var(--c-violet) / <alpha-value>)',
            soft: 'rgb(var(--c-violet-soft) / <alpha-value>)',
          },
          night: {
            DEFAULT: 'rgb(var(--c-night) / <alpha-value>)',
            soft: 'rgb(var(--c-night-2) / <alpha-value>)',
          },
          cream: 'rgb(var(--c-cream) / <alpha-value>)',
        },
      },
      fontFamily: {
        sans: ['IRANSansX', 'Vazirmatn', 'Tahoma', 'system-ui', 'sans-serif'],
        code: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
        panel: '20px',
        card: '16px',
        control: '12px',
      },
      maxWidth: {
        shell: '1280px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(18, 49, 47, .04), 0 10px 26px -14px rgba(18, 49, 47, .18)',
        lift: '0 18px 40px -18px rgba(18, 49, 47, .3)',
        pop: '0 24px 70px -24px rgba(14, 38, 36, .45)',
        rail: '0 10px 30px -18px rgba(18, 49, 47, .35)',
      },
      transitionTimingFunction: {
        ui: 'cubic-bezier(.22, 1, .36, 1)',
      },
      keyframes: {
        'ui-fade': { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'none' } },
        'ui-pop': { from: { opacity: '0', transform: 'scale(.96)' }, to: { opacity: '1', transform: 'none' } },
        'ui-sweep': { from: { backgroundPosition: '200% 0' }, to: { backgroundPosition: '-60% 0' } },
        'ui-spin-slow': { to: { transform: 'rotate(360deg)' } },
        'ui-marquee': { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        'ui-float': { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
      },
      animation: {
        'ui-fade': 'ui-fade .3s cubic-bezier(.22,1,.36,1) both',
        'ui-pop': 'ui-pop .3s cubic-bezier(.22,1,.36,1) both',
        'ui-sweep': 'ui-sweep 1.4s ease-in-out infinite',
        'ui-spin-slow': 'ui-spin-slow 46s linear infinite',
        'ui-marquee': 'ui-marquee 22s linear infinite',
        'ui-float': 'ui-float 5s ease-in-out infinite',
      },
      screens: {
        xs: '420px',
      },
    },
  },
  plugins: [],
}
