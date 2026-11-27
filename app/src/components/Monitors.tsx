import { css, cx } from '../../styled-system/css'
import { tv } from '../lib/tv'
import { shotVar, shotOf, tcOf, CANISTERS, SHOTS, type CanisterId, type Shot } from '../lib/film'

const monitors = css({
  display: 'grid',
  gridTemplateColumns: 'var(--grid-monitor-cols)',
  gap: tv('spacing.4'),
  padding: tv('spacing.4'), paddingBottom: tv('spacing.2'),
  paddingLeft: tv('spacing.5'), paddingRight: tv('spacing.5'),
})
const monitor = (program: boolean) => css({
  borderWidth: '1px', borderStyle: 'solid',
  borderColor: program ? 'rgba(255,255,255,0.28)' : tv('colors.line.default'),
  borderRadius: tv('radii.md'), background: tv('colors.bg.sunken'),
  padding: tv('spacing.2'), paddingBottom: tv('spacing.1'),
  boxShadow: '0 8px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.04)',
  minWidth: '0',
})
const frameView = css({
  aspectRatio: '16 / 9', borderRadius: tv('radii.sm'), position: 'relative', overflow: 'hidden',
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
  borderRadius: tv('radii.xs'), pointerEvents: 'none',
})
const mLabel = css({
  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
  marginTop: tv('spacing.2'),
  fontFamily: tv('fonts.mono'), fontSize: tv('fontSizes.label'),
  color: tv('colors.fg.muted'), letterSpacing: tv('letterSpacings.label'),
  '& .tc': { color: tv('colors.fg.primary'), fontSize: tv('fontSizes.readout'), fontVariantNumeric: 'tabular-nums' },
  '& .src-name': { color: tv('colors.fg.secondary') },
})
const thumbs = css({
  marginTop: tv('spacing.2'), height: '30px', display: 'flex',
  borderRadius: tv('radii.xs'), overflow: 'hidden',
  borderWidth: '1px', borderStyle: 'solid', borderColor: tv('colors.line.hairline'),
  background: tv('colors.bg.app'), position: 'relative',
  '&::before': {
    content: '""', position: 'absolute', left: '0', right: '0', top: '0', height: '4px',
    backgroundImage: 'radial-gradient(circle, #1c1c22 1.4px, transparent 1.9px)',
    backgroundSize: '11px 4px', backgroundRepeat: 'repeat-x', opacity: '.7',
  },
})
const thumb = css({
  width: '20px', height: '100%', flexShrink: '0',
  borderRightWidth: '1px', borderRightStyle: 'solid', borderRightColor: 'rgba(0,0,0,0.5)',
  position: 'relative',
})
const thumbOn = css({ outlineWidth: '1px', outlineStyle: 'solid', outlineColor: tv('colors.fg.primary'), outlineOffset: '-1px' })

const SRC_SHOTS: Shot[] = ['shotC', 'shotB', 'shotG', 'shotE']

export default function Monitors({ frame, canister }: { frame: number; canister: CanisterId }) {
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
          <span>SOURCE · <span className="src-name">{can.id}</span></span>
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
        <div className={frameView} style={{ background: shotVar(shotOf(frame)) }}>
          <div className={figure} /><div className={safe} />
        </div>
        <div className={mLabel}>
          <span>PROGRAM · GATE</span>
          <span className="tc">{tcOf(frame)}</span>
        </div>
      </div>
    </div>
  )
}
