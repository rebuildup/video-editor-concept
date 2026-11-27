import { css } from '../../styled-system/css'
import { tv } from '../lib/tv'
import { tcOf } from '../lib/film'
import { BenchSelect } from './ui/select'

const SEQS = ['SEQ_0142', 'SEQ_0143', 'SEQ_0144']

const bar = css({
  gridArea: 'top',
  height: 'var(--grid-topbar)',
  display: 'flex', alignItems: 'center', gap: tv('spacing.6'),
  paddingInline: 'var(--grid-margin)',
  borderBottomWidth: '1px', borderBottomStyle: 'solid', borderBottomColor: tv('colors.line.hairline'),
  background: tv('colors.bg.rail'),
})
const brand = css({
  fontFamily: tv('fonts.mono'), fontSize: tv('fontSizes.micro'),
  letterSpacing: tv('letterSpacings.edge'), color: tv('colors.fg.secondary'),
  textTransform: 'uppercase',
  '& b': { color: tv('colors.fg.primary'), fontWeight: tv('fontWeights.medium') },
})
const seqMeta = css({
  fontFamily: tv('fonts.mono'), fontSize: tv('fontSizes.label'), color: tv('colors.fg.muted'),
})
const spacer = css({ flex: '1' })
const tcReadout = css({
  fontFamily: tv('fonts.mono'), fontSize: tv('fontSizes.readout'),
  color: tv('colors.fg.primary'), letterSpacing: tv('letterSpacings.tc'),
  fontVariantNumeric: 'tabular-nums',
  '& .fps': { fontSize: tv('fontSizes.micro'), color: tv('colors.fg.muted'), marginLeft: tv('spacing.2') },
})

export default function TopBar({ frame, seq, setSeq }: { frame: number; seq: string; setSeq: (s: string) => void }) {
  return (
    <header className={bar}>
      <div className={brand}><b>BENCH</b>&nbsp;&nbsp;edit bay 01</div>
      <div className={seqMeta}>23.976 fps · 4K RAW</div>
      <BenchSelect value={seq} options={SEQS} onValueChange={setSeq} aria-label="sequence" />
      <div className={spacer} />
      <div className={tcReadout}>
        <span>{tcOf(frame)}</span><span className="fps">TC · PROGRAM</span>
      </div>
    </header>
  )
}
