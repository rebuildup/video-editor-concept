import { css } from '../../styled-system/css'
import { tv } from '../lib/tv'
import type { Marks, LayerId } from '../lib/film'
import { tcOf } from '../lib/film'

const bar = css({
  gridArea: 'status',
  height: 'var(--grid-statusbar)',
  display: 'flex', alignItems: 'center', gap: tv('spacing.5'),
  paddingInline: 'var(--grid-margin)',
  borderTopWidth: '1px', borderTopStyle: 'solid', borderTopColor: tv('colors.line.hairline'),
  background: tv('colors.bg.app'),
  fontFamily: tv('fonts.mono'), fontSize: tv('fontSizes.micro'),
  color: tv('colors.fg.muted'), letterSpacing: tv('letterSpacings.tight'),
})
const mode = css({ color: tv('colors.fg.primary') })
const spacer = css({ flex: '1' })

export default function StatusBar({ razor, playing, marks, layer }: {
  razor: boolean; playing: boolean; marks: Marks; layer: LayerId
}) {
  const { in: a, out: b } = marks
  const sel = a != null && b != null
    ? `selection ${tcOf(Math.min(a, b))} → ${tcOf(Math.max(a, b))}`
    : 'no selection'
  return (
    <footer className={bar}>
      <span className={mode}>{razor ? 'RAZOR' : playing ? 'PLAY' : 'SHUTTLE'}</span>
      <span>{sel}</span>
      <span className={spacer} />
      <span>layer: {layer}</span>
      <span>{a != null ? `IN ${tcOf(a)}` : ''}{a != null && b != null ? ' · ' : ''}{b != null ? `OUT ${tcOf(b)}` : ''}</span>
    </footer>
  )
}
