import type { Config } from 'tailwindcss'

// Every value maps to a CSS variable in src/styles/tokens.css. No raw hex here.
const v = (name: string) => `var(--${name})`

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      primary: v('md-primary'),
      'on-primary': v('md-on-primary'),
      'primary-container': v('md-primary-container'),
      'on-primary-container': v('md-on-primary-container'),
      secondary: v('md-secondary'),
      'secondary-container': v('md-secondary-container'),
      'on-secondary-container': v('md-on-secondary-container'),
      surface: v('md-surface'),
      'surface-container-low': v('md-surface-container-low'),
      'surface-container': v('md-surface-container'),
      'surface-container-high': v('md-surface-container-high'),
      'on-surface': v('md-on-surface'),
      'on-surface-variant': v('md-on-surface-variant'),
      outline: v('md-outline'),
      'outline-variant': v('md-outline-variant'),
      success: v('md-success'),
      error: v('md-error'),
      scrim: v('md-scrim'),
      lock: {
        text: v('lock-text'),
        'text-muted': v('lock-text-muted'),
        'card-bg': v('lock-card-bg'),
        'card-border': v('lock-card-border'),
        'cta-bg': v('lock-cta-bg'),
        'cta-fg': v('lock-cta-fg'),
      },
      device: {
        bezel: v('device-bezel'),
        backdrop: v('device-backdrop'),
        screen: v('device-screen'),
      },
    },
    borderRadius: {
      none: '0',
      xs: v('r-xs'),
      s: v('r-s'),
      m: v('r-m'),
      l: v('r-l'),
      xl: v('r-xl'),
      full: v('r-full'),
      frame: v('frame-radius'),
    },
    spacing: {
      0: '0',
      px: '1px',
      1: v('s-1'),
      2: v('s-2'),
      3: v('s-3'),
      4: v('s-4'),
      5: v('s-5'),
      6: v('s-6'),
      8: v('s-8'),
      // Larger steps on the same 4 dp grid
      10: 'calc(var(--s-1) * 10)',
      12: 'calc(var(--s-1) * 12)',
      16: 'calc(var(--s-1) * 16)',
      20: 'calc(var(--s-1) * 20)',
      touch: v('touch-min'),
      status: v('status-h'),
      gesture: v('gesture-h'),
      'frame-w': v('frame-w'),
      'frame-h': v('frame-h'),
    },
    fontFamily: {
      sans: v('font'),
    },
    extend: {
      backgroundImage: {
        'lock-scrim-top': v('lock-scrim-top'),
        'lock-scrim-bottom': v('lock-scrim-bottom'),
      },
      boxShadow: {
        e1: v('e-1'),
        e3: v('e-3'),
      },
      transitionTimingFunction: {
        standard: v('ease-standard'),
        emphasized: v('ease-emphasized'),
      },
      transitionDuration: {
        short: v('d-short'),
        medium: v('d-medium'),
        long: v('d-long'),
      },
    },
  },
  plugins: [],
} satisfies Config
