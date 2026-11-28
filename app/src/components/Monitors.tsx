import { css, cx } from '../../styled-system/css'
import { CANISTERS, tcOf, type CanisterId } from '../lib/film'
import { clipAt, srcFrameAt, clipPose, clipDur, shotFor, type Clip } from '../lib/model'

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
  minWidth: '0', minHeight: '0', display: 'flex', flexDirection: 'column',
})
const frameView = css({
  flex: '1', minHeight: '0', borderRadius: 'var(--radii-xs)', position: 'relative', overflow: 'hidden',
  '&::before': {
    content: '""', position: 'absolute', inset: '0',
    backgroundImage: 'radial-gradient(rgba(255,255,255,0.028) 1px, transparent 1px)',
    backgroundSize: '3px 3px', animation: 'weave .9s steps(2) infinite',
  },
})
const footage = css({ position: 'absolute', inset: '0' })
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
const slate = css({
  position: 'absolute', inset: '0', display: 'flex', alignItems: 'center', justifyContent: 'center',
  fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-micro)', color: 'var(--colors-fg-muted)',
  letterSpacing: 'var(--letter-spacings-edge)',
})

export default function Monitors({ frame, canister, clips, selId }: {
  frame: number; canister: CanisterId; clips: Clip[]; selId: string | null
}) {
  const prog = clipAt(clips, frame)
  const sel = clips.find((c) => c.id === selId) ?? prog ?? null
  const canIdx = CANISTERS.findIndex((c) => c.id === canister)

  // program: clip under gate, with its fx + keyframed pose
  const pose = prog ? clipPose(prog, frame) : null
  const progStyle = prog ? {
    background: shotFor(prog.src, srcFrameAt(prog, frame)),
    filter: `contrast(${prog.fx.contrast}) brightness(${prog.fx.bright}) saturate(${prog.fx.sat}) blur(${prog.fx.blur}px)`,
    transform: `translate(${pose!.x}%, ${pose!.y}%) scale(${pose!.scale})`,
    opacity: pose!.opacity,
  } : undefined

  // source: selected clip's window (or canister fallback)
  const srcClip = sel
  const srcSf = srcClip ? Math.min(srcClip.srcOut - 1, srcClip.srcIn + Math.max(0, Math.min(clipDur(srcClip), frame - srcClip.dst))) : frame * 3
  const srcStyle = { background: shotFor(srcClip?.src ?? canister, srcSf) }

  return (
    <div className={monitors}>
      <div className={monitor(false)}>
        <div className={frameView}>
          <div className={footage} style={srcStyle}>
            <div className={figure} />
          </div>
          <div className={safe} />
        </div>
        <div className={mLabel}>
          <span className="idx">{String((srcClip ? CANISTERS.findIndex((c) => c.id === srcClip.src) : canIdx) + 1).padStart(2, '0')}</span>
          <span className="tc">00:04:31:12</span>
        </div>
        <div className={thumbs}>
          {Array.from({ length: 40 }, (_, i) => (
            <div key={i} className={cx(thumb, i === 9 && thumbOn)} style={{ background: shotFor(canister, i * 3 + canIdx * 2) }} />
          ))}
        </div>
      </div>
      <div className={monitor(true)}>
        <div className={frameView}>
          {progStyle
            ? <div className={footage} style={progStyle}><div className={figure} /></div>
            : <div className={slate}>NO CLIP</div>}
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

