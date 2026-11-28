import { css, cx } from '../../styled-system/css'
import { tcOf, durOf, type Marks, type PassId } from '../lib/film'
import { BenchButton } from './ui/button'

const rail = css({
  gridArea: 'lab',
  borderLeftWidth: '1px', borderLeftStyle: 'solid', borderLeftColor: 'var(--colors-line-hairline)',
  background: 'var(--colors-bg-rail)',
  display: 'flex', flexDirection: 'column', minHeight: '0',
})
const lab = css({
  padding: 'var(--grid-margin)',
  borderBottomWidth: '1px', borderBottomStyle: 'solid', borderBottomColor: 'var(--colors-line-hairline)',
})
const label = css({
  fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-micro)',
  letterSpacing: 'var(--letter-spacings-edge)', color: 'var(--colors-fg-muted)',
  textTransform: 'uppercase', marginBottom: 'var(--spacing-3)',
})
const passes = css({ display: 'grid', gridTemplateColumns: '1fr', gap: 'var(--spacing-2)' })
const pass = css({
  width: '100%', textAlign: 'left', lineHeight: '1.6',
  '& b': { display: 'block', fontSize: 'var(--font-sizes-label)', color: 'var(--colors-fg-primary)', fontWeight: 'var(--font-weights-medium)', marginBottom: 'var(--spacing-px)' },
})
const passDone = css({ '&::after': { content: '" ✓"', color: 'var(--colors-fg-primary)' } })
const selinfo = css({
  padding: 'var(--grid-margin)',
  fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-label)',
  color: 'var(--colors-fg-muted)', lineHeight: '2',
  '& .row': { display: 'flex', justifyContent: 'space-between' },
  '& .row b': { color: 'var(--colors-fg-primary)', fontWeight: 'var(--font-weights-medium)' },
  '& .row .tc': { color: 'var(--colors-fg-primary)' },
})
const foot = css({
  marginTop: 'auto', padding: 'var(--grid-margin)', paddingTop: 'var(--spacing-4)',
  borderTopWidth: '1px', borderTopStyle: 'solid', borderTopColor: 'var(--colors-line-hairline)',
  fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-micro)',
  color: 'var(--colors-fg-muted)', lineHeight: '1.9', letterSpacing: 'var(--letter-spacings-tight)',
})

export default function Lab({ marks, layer, pass, setPass, applied }: {
  marks: Marks; layer: string; pass: PassId | null; setPass: (p: PassId | null) => void
  applied: PassId | null
}) {
  const { in: a, out: b } = marks
  const lo = a != null && b != null ? Math.min(a, b) : a
  const hi = a != null && b != null ? Math.max(a, b) : b
  const dur = lo != null && hi != null ? hi - lo : null
  return (
    <aside className={rail}>
      <div className={lab}>
        <div className={label}>Lab passes · apply to selection</div>
        <div className={passes}>
          {(['DEV', 'MIX', 'OPTIC', 'PRINT'] as const).map((id) => (
            <BenchButton
              key={id}
              variant="chip"
              active={pass === id}
              className={cx(pass, applied === id && passDone)}
              onClick={() => setPass(pass === id ? null : id)}
            >
              <b>{id === 'DEV' ? 'DEVELOP' : id === 'MIX' ? 'MIX' : id === 'OPTIC' ? 'OPTIC' : 'PRINT'}</b>
              {id === 'DEV' ? 'color · node pass' : id === 'MIX' ? 'audio · stems' : id === 'OPTIC' ? 'effects · lens' : 'titles · type'}
            </BenchButton>
          ))}
        </div>
      </div>
      <div className={selinfo}>
        <div className={label}>Selection</div>
        <div className="row"><span>IN</span><span className="tc">{a != null ? tcOf(a) : '—'}</span></div>
        <div className="row"><span>OUT</span><span className="tc">{b != null ? tcOf(b) : '—'}</span></div>
        <div className="row"><span>DURATION</span><b>{dur != null ? durOf(dur) : '—'}</b></div>
        <div className="row"><span>LAYER</span><b>{layer}</b></div>
      </div>
      <div className={foot}>
        lab passes are non-destructive.<br />
        they stamp the selection range<br />on the light table.
      </div>
    </aside>
  )
}
