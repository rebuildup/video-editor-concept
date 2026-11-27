import { defineConfig } from '@pandacss/dev'

// BENCH design system — monochrome hierarchy, minimal radius, grid metrics.
// Raw values live here and in :root layout vars only.
export default defineConfig({
  preflight: true,
  include: ['./src/**/*.{ts,tsx}'],
  exclude: [],
  outdir: 'styled-system',
  jsxFramework: 'react',
  presets: ['@pandacss/preset-panda'],
  theme: {
    extend: {
      tokens: {
        colors: {
          // strict neutral ramp; every surface/ink step is a luminance level
          ink: {
            975: { value: '#050507' },
            950: { value: '#08080a' },
            925: { value: '#0c0c0f' },
            900: { value: '#101014' },
            875: { value: '#15151a' },
            850: { value: '#191920' },
            800: { value: '#1f1f26' },
            700: { value: '#2a2a33' },
            600: { value: '#3d3d46' },
            500: { value: '#55555f' },
            400: { value: '#82828c' },
            300: { value: '#a6a6ae' },
            200: { value: '#cfcfd4' },
            100: { value: '#ececee' },
            50:  { value: '#f5f5f6' },
          },
        },
        gradients: {
          // program "shots" — scene separation by luminance only
          shotA: { value: 'linear-gradient(160deg,#3a3a41,#1c1c22 60%,#0d0d10)' },
          shotB: { value: 'linear-gradient(200deg,#4d4d55,#232329 55%,#101014)' },
          shotC: { value: 'linear-gradient(180deg,#2f2f36,#15151a 70%,#0b0b0d)' },
          shotD: { value: 'linear-gradient(150deg,#55555e,#2e2e35 60%,#18181c)' },
          shotE: { value: 'linear-gradient(190deg,#38383f,#18181d 65%,#0c0c0f)' },
          shotF: { value: 'linear-gradient(170deg,#42424a,#1a1a20 60%,#0d0d10)' },
          shotG: { value: 'linear-gradient(185deg,#303036,#141419 65%,#0a0a0c)' },
          shotH: { value: 'linear-gradient(165deg,#46464f,#24242b 60%,#131316)' },
        },
        spacing: {
          px: { value: '1px' }, 0: { value: '0' }, 1: { value: '4px' }, 2: { value: '8px' },
          3: { value: '12px' }, 4: { value: '16px' }, 5: { value: '24px' }, 6: { value: '32px' }, 7: { value: '48px' },
        },
        fonts: {
          sans: { value: 'Inter,-apple-system,sans-serif' },
          mono: { value: '"IBM Plex Mono",ui-monospace,monospace' },
        },
        fontSizes: {
          stamp:  { value: '7px' },
          nano:   { value: '8.5px' },
          micro:  { value: '9px' },
          ruler:  { value: '9.5px' },
          label:  { value: '10px' },
          body:   { value: '12px' },
          readout:{ value: '15px' },
        },
        fontWeights: {
          normal:   { value: '400' },
          medium:   { value: '500' },
          semibold: { value: '600' },
        },
        letterSpacings: {
          edge:  { value: '0.18em' },
          label: { value: '0.1em' },
          tc:    { value: '0.06em' },
          tight: { value: '0.04em' },
          caps:  { value: '0.12em' },
        },
        // minimal radius: film stays near-square
        radii: {
          none: { value: '0' },
          xs:   { value: '2px' },
          sm:   { value: '3px' },
          md:   { value: '4px' },
          full: { value: '9999px' },
        },
        durations: {
          fast: { value: '120ms' },
          med:  { value: '220ms' },
        },
        easings: {
          out:     { value: 'cubic-bezier(0.22,0.9,0.3,1)' },
          shuttle: { value: 'cubic-bezier(0.3,0.7,0.3,1)' },
        },
      },
      semanticTokens: {
        colors: {
          bg: {
            app:    { value: '{colors.ink.950}' },
            rail:   { value: '{colors.ink.925}' },
            raised: { value: '{colors.ink.900}' },
            sunken: { value: '{colors.ink.975}' },
            // interaction surface states
            hover:  { value: 'rgba(255,255,255,0.04)' },
            active: { value: 'rgba(255,255,255,0.08)' },
            fill:   { value: 'rgba(255,255,255,0.03)' },
          },
          fg: {
            primary:   { value: '{colors.ink.100}' },
            secondary: { value: '{colors.ink.400}' },
            muted:     { value: '{colors.ink.500}' },
          },
          line: {
            hairline: { value: 'rgba(255,255,255,0.07)' },
            default:  { value: 'rgba(255,255,255,0.12)' },
            strong:   { value: 'rgba(255,255,255,0.2)' },
            bright:   { value: 'rgba(255,255,255,0.55)' },
            faint:    { value: 'rgba(255,255,255,0.05)' },
            key:      { value: 'rgba(255,255,255,0.28)' },
          },
        },
      },
      keyframes: {
        weave: {
          '0%,100%': { transform: 'translate(0,0)' },
          '50%':     { transform: 'translate(.6px,-.4px)' },
        },
        shuttleNeedle: {
          from: { transform: 'translate(-50%,-100%) rotate(-38deg)' },
          to:   { transform: 'translate(-50%,-100%) rotate(38deg)' },
        },
        popIn: {
          from: { opacity: '0', transform: 'translateY(-4px) scale(0.98)' },
          to:   { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
      },
    },
  },
  globalCss: {
    ':root': {
      // ---- grid system: page geometry, the only layout raw values ----
      '--grid-rail-left':  '216px',
      '--grid-rail-right': '300px',
      '--grid-gutter':     '14px',
      '--grid-margin':     '20px',
      '--grid-topbar':     '44px',
      '--grid-transport':  '54px',
      '--grid-statusbar':  '26px',
      '--grid-monitor-cols': '1fr 1.35fr',
      '--grid-gate-x':     '56%',
      // ---- film metrics (mirrored by src/lib/film.ts) ----
      '--frame-w':          '34px',
      '--frame-h-main':     '34px',
      '--frame-h-overlay':  '24px',
      '--frame-h-audio':    '20px',
      '--fps':              '24',
      // stacking order — film surface, floating film, gate, popovers
      '--z-film':    '1',
      '--z-filmpop': '3',
      '--z-gate':    '4',
      '--z-popover': '20',
      // control & component metrics
      '--size-gutter':    '44px',
      '--size-ruler-h':   '34px',
      '--size-shuttle':   '52px',
      '--size-tc-field':  '120px',
      '--size-menu-min':  '160px',
      '--size-thumb-h':   '30px',
      '--size-thumb-w':   '20px',
      '--size-wave-w':    '26px',
      '--size-wave-h':    '15px',
      '--size-frame-pad':'12px',
    },
    'html, body, #root': { height: '100%' },
    body: {
      background: 'var(--colors-bg-app)',
      color: 'var(--colors-fg-primary)',
      fontFamily: 'var(--fonts-sans)',
      overflow: 'hidden',
      fontFeatureSettings: '"tnum"',
    },
  },
})
