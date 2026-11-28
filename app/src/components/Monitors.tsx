import { css, cx } from '../../styled-system/css'
import { shotVar, shotOf, tcOf, CANISTERS, SHOTS, type CanisterId, type Shot, type Marks } from '../lib/film'
import type { FxState } from './Inspector'

const monitors = css({
  gridArea: 'view',
  display: 'grid',
  gridTemplateColumns: 'var(--grid-monitor-cols)',
  gap: 'var(--spacing-4)',
  padding: `var(--grid-margin) var(--grid-margin) var(--spacing-2)`,
})
const monitor = (program: boolean) => css({
  borderWidth: '1px', borderStyle: 'solid',
  borderColor: program ? 'var(--colors-line-key)' : 'var(--colors-line-default)',
  borderRadius: 'var(--radii-sm)', background: 'var(--colors-bg-sunken)',
  padding: 'var(--spacing-2)', paddingBottom: 'var(--spacing-1)',
  boxShadow: '0 8px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.04)',
  minWidth: '0',
})
const footage = css({
  position: 'absolute', inset: '0',
  '& .figure': {},
})
const frameView = css({
  aspectRatio: '16 / 9', borderRadius: 'var(--radii-xs)', position: 'relative', overflow: 'hidden',
  '&::before': {
    content: '""', position: 'absolute', inset: '0',
    backgroundImage: 'radial-gradient(rgba(255,255,255,0.028) 1px, transparent 1px)',
    backgroundSize: '3px 3px', animation: 'weave .9s steps(2) infinite',
  },
})
const figure = css({
  position: 'absolute', left: '50%', bottom: '6%', transform: 'translateX(-50%)',
  width: '26%', height: '74%',
  background: 'radial-gradient(ellipse at 50% 22%, rgba(255,255,255,0.5), rgba(10,10,12,0.9) 75%)',
  borderRadius: '50% 50% 0 0 / 55% 55% 0 0',
})
const safe = css({
  position: 'absolute', inset: '6% 8%',
  borderWidth: '1px', borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.14)',
  borderRadius: 'var(--radii-xs)', pointerEvents: 'none',
})
const mLabel = css({
  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
  marginTop: 'var(--spacing-2)', height: '14px',
  fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-micro)',
  color: 'var(--colors-fg-muted)', letterSpacing: 'var(--letter-spacings-label)',
  '& .tc': { color: 'var(--colors-fg-primary)', fontSize: 'var(--font-sizes-readout)', fontVariantNumeric: 'tabular-nums' },
  '& .idx': { color: 'var(--colors-fg-secondary)' },
  '& .live': { width: '6px', height: '6px', borderRadius: 'var(--radii-full)', background: 'var(--colors-fg-primary)', boxShadow: '0 0 6px rgba(255,255,255,0.7)' },
})
const thumbs = css({
  marginTop: 'var(--spacing-2)', height: 'var(--size-thumb-h)', display: 'flex',
  borderRadius: 'var(--radii-xs)', overflow: 'hidden',
  borderWidth: '1px', borderStyle: 'solid', borderColor: 'var(--colors-line-hairline)',
  background: 'var(--colors-bg-app)', position: 'relative',
  '&::before': {
    content: '""', position: 'absolute', left: '0', right: '0', top: '0', height: '4px',
    backgroundImage: 'radial-gradient(circle, #1c1c22 1.4px, transparent 1.9px)',
    backgroundSize: '11px 4px', backgroundRepeat: 'repeat-x', opacity: '.7',
  },
})
const thumb = css({
  width: 'var(--size-thumb-w)', height: '100%', flexShrink: '0',
  borderRightWidth: '1px', borderRightStyle: 'solid', borderRightColor: 'rgba(0,0,0,0.5)',
  position: 'relative',
})
const thumbOn = css({ outlineWidth: '1px', outlineStyle: 'solid', outlineColor: 'var(--colors-fg-primary)', outlineOffset: '-1px' })

const SRC_SHOTS: Shot[] = ['shotC', 'shotB', 'shotG', 'shotE']

export default function Monitors({ frame, canister, marks, fx }: { frame: number; canister: CanisterId; marks: Marks; fx: FxState }) {
  const { in: a, out: b } = marks
  const lo = a != null && b != null ? Math.min(a, b) : null
  const hi = a != null && b != null ? Math.max(a, b) : null
  const prog = lo != null && hi != null && hi > lo ? Math.min(1, Math.max(0, (frame - lo) / (hi - lo))) : 0
  const animX = fx.travel > 0 && lo != null ? (prog - 0.5) * fx.travel : 0
  const footageStyle = {
    filter: `contrast(${fx.contrast}) brightness(${fx.bright}) saturate(${fx.sat}) blur(${fx.blur}px)`,
    transform: `translate(${fx.x}%, ${fx.y}%) translateX(${animX}px) scale(${fx.scale})`,
  }
  const canIdx = CANISTERS.findIndex((c) => c.id === canister)
  const can = CANISTERS[canIdx]
  const srcShot = SRC_SHOTS[canIdx % SRC_SHOTS.length]
  return (
    <div className={monitors}>
      <div className={monitor(false)}>
        <div className={frameView} style={{ background: shotVar(srcShot) }}>
          <div className={figure} /><div className={safe} />
        </div>
        <div className={mLabel}>
          <span className="idx">{String(canIdx + 1).padStart(2, '0')}</span>
          <span className="tc">00:04:31:12</span>
        </div>
        <div className={thumbs}>
          {Array.from({ length: 40 }, (_, i) => (
            <div
              key={i}
              className={cx(thumb, i === 9 && thumbOn)}
              style={{ background: shotVar(SHOTS[(i + canIdx * 3 + 2) % SHOTS.length]) }}
            />
          ))}
        </div>
      </div>
      <div className={monitor(true)}>
        <div className={frameView}>
          <div className={footage} style={{ background: shotVar(shotOf(frame)), ...footageStyle }}>
            <div className={figure} />
          </div>
          <div className={safe} />
        </div>
        <div className={mLabel}>
          <span className="live" aria-hidden />
          <span className="tc">{tcOf(frame)}</span>
        </div>
      </div>
    </div>
  )
}
