import { Button } from '@base-ui-components/react/button'
import { css, cx } from '../../styled-system/css'
import { tv } from '../lib/tv'
import { CANISTERS, type CanisterId } from '../lib/film'

const rail = css({
  gridColumn: '1', gridRow: '2',
  borderRightWidth: '1px', borderRightStyle: 'solid', borderRightColor: tv('colors.line.hairline'),
  background: tv('colors.bg.rail'),
  padding: tv('spacing.5'), paddingRight: tv('spacing.4'),
  display: 'flex', flexDirection: 'column', gap: tv('spacing.5'),
  overflowY: 'auto',
})
const label = css({
  fontFamily: tv('fonts.mono'), fontSize: tv('fontSizes.micro'),
  letterSpacing: tv('letterSpacings.edge'), color: tv('colors.fg.muted'),
  textTransform: 'uppercase',
})
const canister = css({
  display: 'flex', alignItems: 'center', gap: tv('spacing.3'),
  cursor: 'pointer', borderRadius: tv('radii.sm'), padding: tv('spacing.1'),
  margin: `-${tv('spacing.1')} -${tv('spacing.1')}`,
  background: 'transparent', borderWidth: '0', textAlign: 'left', width: '100%',
  '&:hover': { background: 'rgba(255,255,255,0.03)' },
})
const can = (on: boolean) => css({
  width: '40px', height: '40px', borderRadius: tv('radii.full'),
  background: `radial-gradient(circle at 34% 30%, #26262e, #141419 62%, #0b0b0e)`,
  borderWidth: '1px', borderStyle: 'solid',
  borderColor: on ? 'rgba(255,255,255,0.55)' : '#2a2a33',
  boxShadow: on
    ? 'inset 0 0 0 5px #0d0d11, inset 0 0 0 6px #26262e, 0 0 12px rgba(255,255,255,0.15)'
    : 'inset 0 0 0 5px #0d0d11, inset 0 0 0 6px #26262e, 0 2px 6px rgba(0,0,0,0.6)',
  position: 'relative', flexShrink: '0',
  '&::after': {
    content: '""', position: 'absolute', inset: '6px', borderRadius: tv('radii.full'),
    borderWidth: '1px', borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.08)',
  },
})
const meta = (on: boolean) => css({
  fontFamily: tv('fonts.mono'), fontSize: tv('fontSizes.label'),
  color: on ? tv('colors.fg.primary') : tv('colors.fg.secondary'), lineHeight: '1.7',
  '& em': { fontStyle: 'normal', color: on ? tv('colors.fg.primary') : tv('colors.fg.muted') },
})
const note = css({
  marginTop: 'auto',
  fontFamily: tv('fonts.mono'), fontSize: tv('fontSizes.micro'),
  color: tv('colors.fg.muted'), lineHeight: '1.9',
  borderTopWidth: '1px', borderTopStyle: 'solid', borderTopColor: tv('colors.line.hairline'),
  paddingTop: tv('spacing.4'),
})

export default function Bin({ canister, setCanister }: { canister: CanisterId; setCanister: (c: CanisterId) => void }) {
  return (
    <aside className={rail}>
      <div className={label}>Film Bin · Rushes</div>
      {CANISTERS.map((c) => {
        const on = c.id === canister
        return (
          <Button
            key={c.id}
            className={canister}
            onClick={() => setCanister(c.id)}
            aria-pressed={on}
          >
            <span className={can(on)} />
            <span className={meta(on)}>
              {c.id}<br /><em>{c.feet} · {c.fps}</em>
            </span>
          </Button>
        )
      })}
      <div className={note}>select a canister,<br />then drag a strip onto the table</div>
    </aside>
  )
}
