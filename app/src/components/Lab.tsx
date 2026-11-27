import { Button } from '@base-ui-components/react/button'
import { css, cx } from '../../styled-system/css'
import { tv } from '../lib/tv'
import { tcOf, durOf, type Marks, type PassId } from '../lib/film'

const rail = css({
  gridColumn: '3', gridRow: '2',
  borderLeftWidth: '1px', borderLeftStyle: 'solid', borderLeftColor: tv('colors.line.hairline'),
  background: tv('colors.bg.rail'),
  display: 'flex', flexDirection: 'column', minHeight: '0',
})
const lab = css({
  padding: tv('spacing.4'), paddingBottom: tv('spacing.3'),
  borderBottomWidth: '1px', borderBottomStyle: 'solid', borderBottomColor: tv('colors.line.hairline'),
})
const label = css({
  fontFamily: tv('fonts.mono'), fontSize: tv('fontSizes.label'),
  letterSpacing: tv('letterSpacings.edge'), color: tv('colors.fg.muted'),
  textTransform: 'uppercase', marginBottom: tv('spacing.3'),
})
const passes = css({ display: 'grid', gridTemplateColumns: '1fr', gap: tv('spacing.2') })
const passCss = (on: boolean) => css({
  borderWidth: '1px', borderStyle: 'solid',
  borderColor: on ? 'rgba(255,255,255,0.4)' : tv('colors.line.hairline'),
  borderRadius: tv('radii.sm'), padding: tv('spacing.2'), paddingRight: tv('spacing.3'),
  background: on ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.015)',
  fontFamily: tv('fonts.mono'), fontSize: tv('fontSizes.label'),
  color: tv('colors.fg.secondary'), lineHeight: '1.6', cursor: 'pointer',
  textAlign: 'left', transition: `all ${tv('durations.fast')} ${tv('easings.out')}`,
  '&:hover': { borderColor: tv('colors.line.strong') },
  '& b': { display: 'block', fontSize: tv('fontSizes.label'), color: on ? tv('colors.fg.primary') : tv('colors.fg.primary'), fontWeight: tv('fontWeights.medium'), marginBottom: tv('spacing.px') },
})
const passDone = css({ '&::after': { content: '" ✓"', color: tv('colors.fg.primary') } })
const selinfo = css({
  padding: tv('spacing.4'),
  fontFamily: tv('fonts.mono'), fontSize: tv('fontSizes.label'),
  color: tv('colors.fg.muted'), lineHeight: '2',
  '& .row': { display: 'flex', justifyContent: 'space-between' },
  '& .row b': { color: tv('colors.fg.primary'), fontWeight: tv('fontWeights.medium') },
  '& .row .tc': { color: tv('colors.fg.primary') },
})
const foot = css({
  marginTop: 'auto', padding: tv('spacing.3'), paddingTop: tv('spacing.4'),
  borderTopWidth: '1px', borderTopStyle: 'solid', borderTopColor: tv('colors.line.hairline'),
  fontFamily: tv('fonts.mono'), fontSize: tv('fontSizes.micro'),
  color: tv('colors.fg.muted'), lineHeight: '1.9', letterSpacing: '.04em',
})

export default function Lab({ marks, layer, pass, setPass, applied }: {
  marks: Marks; layer: string; pass: PassId | null; setPass: (p: PassId | null) => void
  applied: PassId | null
}) {
  const { in: a, out: b } = marks
  const lo = a != null && b != null ? Math.min(a, b) : null
  const hi = a != null && b != null ? Math.max(a, b) : null
  const dur = lo != null && hi != null ? hi - lo : null
  return (
    <aside className={rail}>
      <div className={lab}>
        <div className={label}>Lab passes · apply to selection</div>
        <div className={passes}>
          {(['DEV', 'MIX', 'OPTIC', 'PRINT'] as const).map((id) => (
            <Button
              key={id}
              className={cx(passCss(pass === id), applied === id && passDone)}
              onClick={() => setPass(pass === id ? null : id)}
            >
              <b>{id === 'DEV' ? 'DEVELOP' : id === 'MIX' ? 'MIX' : id === 'OPTIC' ? 'OPTIC' : 'PRINT'}</b>
              {id === 'DEV' ? 'color · node pass' : id === 'MIX' ? 'audio · stems' : id === 'OPTIC' ? 'effects · lens' : 'titles · type'}
            </Button>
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
        grease pencil marks live on the film edge.<br />
        passes are chemistry, not modes.<br />
        the gate never moves — the film does.
      </div>
    </aside>
  )
}
