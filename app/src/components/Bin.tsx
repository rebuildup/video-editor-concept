import { css } from '../../styled-system/css'
import { CANISTERS, type CanisterId } from '../lib/film'
import { BenchButton } from './ui/button'

const rail = css({
  gridArea: 'bin',
  borderRightWidth: '1px', borderRightStyle: 'solid', borderRightColor: 'var(--colors-line-hairline)',
  background: 'var(--colors-bg-rail)',
  padding: 'var(--grid-margin)',
  display: 'flex', flexDirection: 'column', gap: 'var(--spacing-5)',
  overflowY: 'auto',
})
const sprockets = css({
  height: '8px', flexShrink: '0',
  backgroundImage: 'radial-gradient(circle, var(--colors-ink-600) 1.6px, transparent 2.1px)',
  backgroundSize: '12px 8px', backgroundRepeat: 'repeat-x', opacity: '.8',
})
const list = css({ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' })
const can = (on: boolean, size: number) => css({
  width: `${size}px`, height: `${size}px`, borderRadius: 'var(--radii-full)',
  background: `radial-gradient(circle at 34% 30%, #26262e, #141419 62%, #0b0b0e)`,
  borderWidth: '1px', borderStyle: 'solid',
  borderColor: on ? 'var(--colors-line-bright)' : 'var(--colors-ink-700)',
  boxShadow: on
    ? 'inset 0 0 0 5px #0d0d11, inset 0 0 0 6px #26262e, 0 0 12px rgba(255,255,255,0.15)'
    : 'inset 0 0 0 5px #0d0d11, inset 0 0 0 6px #26262e, 0 2px 6px rgba(0,0,0,0.6)',
  position: 'relative', flexShrink: '0',
  '&::after': {
    content: '""', position: 'absolute', inset: '6px', borderRadius: 'var(--radii-full)',
    borderWidth: '1px', borderStyle: 'dashed', borderColor: 'var(--colors-line-faint)',
  },
})
const code = (on: boolean) => css({
  fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-micro)',
  color: on ? 'var(--colors-fg-primary)' : 'var(--colors-fg-muted)',
  fontVariantNumeric: 'tabular-nums', letterSpacing: 'var(--letter-spacings-tc)',
})

export default function Bin({ canister, setCanister }: { canister: CanisterId; setCanister: (c: CanisterId) => void }) {
  const maxFt = Math.max(...CANISTERS.map((c) => c.ft ?? 0))
  return (
    <aside className={rail}>
      <div className={sprockets} aria-hidden />
      <div className={list}>
        {CANISTERS.map((c, i) => {
          const on = c.id === canister
          const size = 30 + Math.round(((c.ft ?? 100) / maxFt) * 14)
          return (
            <BenchButton
              key={c.id}
              variant="row"
              active={on}
              onClick={() => setCanister(c.id)}
              aria-pressed={on}
              aria-label={c.id}
              title={c.id}
            >
              <span className={can(on, size)} />
              <span className={code(on)}>{String(i + 1).padStart(2, '0')}</span>
            </BenchButton>
          )
        })}
      </div>
    </aside>
  )
}
