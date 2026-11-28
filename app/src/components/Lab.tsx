import { css, cx } from '../../styled-system/css'
import { tcOf, durOf, type Marks, type PassId } from '../lib/film'
import { Palette, Waves, Aperture, Printer } from 'lucide-react'
import { BenchButton } from './ui/button'
import Inspector from './Inspector'
import type { Clip, AnimProp } from '../lib/model'
import { BenchIcon } from './ui/icon'

const rail = css({
  gridArea: 'lab',
  borderLeftWidth: '1px', borderLeftStyle: 'solid', borderLeftColor: 'var(--colors-line-hairline)',
  background: 'var(--colors-bg-rail)',
  display: 'flex', flexDirection: 'column', minHeight: '0',
})
const lab = css({
  padding: 'var(--grid-margin)',
})
const passes = css({ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-2)' })
const pass = css({
  aspectRatio: '1', display: 'flex', alignItems: 'center', justifyContent: 'center',
  color: 'var(--colors-fg-secondary)',
})
const passDone = css({ '&::after': { content: '"·"', position: 'absolute', top: '4px', right: '6px', fontSize: 'var(--font-sizes-micro)', color: 'var(--colors-fg-primary)' } })
const readout = css({
  marginTop: 'auto', padding: 'var(--grid-margin)', paddingTop: 'var(--spacing-4)',
  borderTopWidth: '1px', borderTopStyle: 'solid', borderTopColor: 'var(--colors-line-hairline)',
  fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-micro)',
  color: 'var(--colors-fg-muted)', lineHeight: '2', letterSpacing: 'var(--letter-spacings-tight)',
  '& b': { color: 'var(--colors-fg-primary)', fontWeight: 'var(--font-weights-medium)' },
  '& .row': { display: 'flex', justifyContent: 'space-between' },
})

const PASSES: { id: PassId; icon: Parameters<typeof BenchIcon>[0]['icon']; name: string }[] = [
  { id: 'DEV',   icon: Palette,  name: 'develop' },
  { id: 'MIX',   icon: Waves,    name: 'mix' },
  { id: 'OPTIC', icon: Aperture, name: 'optic' },
  { id: 'PRINT', icon: Printer,  name: 'print' },
]

export default function Lab({ marks, layer, pass, setPass, applied, clip, frame, onFx, onKey }: {
  marks: Marks; layer: string; pass: PassId | null; setPass: (p: PassId | null) => void
  applied: PassId | null
  clip: Clip | null; frame: number
  onFx: (patch: Partial<Clip['fx']>) => void
  onKey: (prop: AnimProp, v: number) => void
}) {
  const { in: a, out: b } = marks
  const lo = a != null && b != null ? Math.min(a, b) : a
  const hi = a != null && b != null ? Math.max(a, b) : b
  const dur = lo != null && hi != null ? hi - lo : null
  return (
    <aside className={rail}>
      <div className={lab}>
        <div className={passes}>
          {PASSES.map((p) => (
            <BenchButton
              key={p.id}
              variant="chip"
              active={pass === p.id}
              className={cx(pass, applied === p.id && passDone)}
              title={p.name}
              aria-label={p.name}
              onClick={() => setPass(pass === p.id ? null : p.id)}
            >
              <BenchIcon icon={p.icon} />
            </BenchButton>
          ))}
        </div>
      </div>
      <Inspector clip={clip} frame={frame} onFx={onFx} onKey={onKey} />
      <div className={readout}>
        <div className="row"><span>I</span><b>{a != null ? tcOf(a) : '——:——:——:——'}</b></div>
        <div className="row"><span>O</span><b>{b != null ? tcOf(b) : '——:——:——:——'}</b></div>
        <div className="row"><span>Δ</span><b>{dur != null ? durOf(dur) : '——:——:——:——'}</b></div>
        <div className="row"><span>L</span><b>{layer}</b></div>
      </div>
    </aside>
  )
}
