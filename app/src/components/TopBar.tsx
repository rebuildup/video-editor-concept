import { Select } from '@base-ui-components/react/select'
import { css } from '../../styled-system/css'
import { tv } from '../lib/tv'
import { tcOf } from '../lib/film'

const SEQS = ['SEQ_0142', 'SEQ_0143', 'SEQ_0144']

const bar = css({
  gridColumn: '1 / -1', gridRow: '1',
  height: 'var(--grid-topbar)',
  display: 'flex', alignItems: 'center', gap: tv('spacing.6'),
  paddingInline: tv('spacing.5'),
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
const trigger = css({
  display: 'inline-flex', alignItems: 'center', gap: tv('spacing.2'),
  fontFamily: tv('fonts.mono'), fontSize: tv('fontSizes.label'), color: tv('colors.fg.secondary'),
  background: tv('colors.bg.sunken'), borderWidth: '1px', borderStyle: 'solid',
  borderColor: tv('colors.line.hairline'), borderRadius: tv('radii.xs'),
  paddingBlock: tv('spacing.1'), paddingInline: tv('spacing.2'), cursor: 'pointer',
  '&:hover': { borderColor: tv('colors.line.default'), color: tv('colors.fg.primary') },
})
const popup = css({
  background: tv('colors.bg.raised'), borderWidth: '1px', borderStyle: 'solid',
  borderColor: tv('colors.line.default'), borderRadius: tv('radii.xs'),
  padding: tv('spacing.1'), minWidth: '140px',
  boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
})
const item = css({
  fontFamily: tv('fonts.mono'), fontSize: tv('fontSizes.label'), color: tv('colors.fg.secondary'),
  paddingBlock: tv('spacing.1'), paddingInline: tv('spacing.2'), borderRadius: tv('radii.xs'),
  cursor: 'pointer', outline: 'none',
  '&[data-highlighted]': { background: tv('colors.bg.sunken'), color: tv('colors.fg.primary') },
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
      <Select.Root value={seq} onValueChange={(v) => setSeq(String(v))}>
        <Select.Trigger className={trigger}>
          <Select.Value />
        </Select.Trigger>
        <Select.Portal>
          <Select.Positioner sideOffset={4}>
            <Select.Popup className={popup}>
              <Select.List>
                {SEQS.map((s) => (
                  <Select.Item key={s} value={s} className={item}>
                    <Select.ItemText>{s}</Select.ItemText>
                  </Select.Item>
                ))}
              </Select.List>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
      <div className={spacer} />
      <div className={tcReadout}>
        <span>{tcOf(frame)}</span><span className="fps">TC · PROGRAM</span>
      </div>
    </header>
  )
}
