import { css } from '../../styled-system/css'
import { tcOf } from '../lib/film'
import { BenchSelect } from './ui/select'

const SEQS = ['SEQ_0142', 'SEQ_0143', 'SEQ_0144']

const bar = css({
  gridArea: 'top',
  height: 'var(--grid-topbar)',
  display: 'flex', alignItems: 'center', gap: 'var(--spacing-6)',
  paddingInline: 'var(--grid-margin)',
  borderBottomWidth: '1px', borderBottomStyle: 'solid', borderBottomColor: 'var(--colors-line-hairline)',
  background: 'var(--colors-bg-rail)',
})
const brand = css({
  fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-micro)',
  letterSpacing: 'var(--letter-spacings-edge)', color: 'var(--colors-fg-secondary)',
  textTransform: 'uppercase',
  '& b': { color: 'var(--colors-fg-primary)', fontWeight: 'var(--font-weights-medium)' },
})
const seqMeta = css({
  fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-label)', color: 'var(--colors-fg-muted)',
})
const spacer = css({ flex: '1' })
const tcReadout = css({
  fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-readout)',
  color: 'var(--colors-fg-primary)', letterSpacing: 'var(--letter-spacings-tc)',
  fontVariantNumeric: 'tabular-nums',
  '& .fps': { fontSize: 'var(--font-sizes-micro)', color: 'var(--colors-fg-muted)', marginLeft: 'var(--spacing-2)' },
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
