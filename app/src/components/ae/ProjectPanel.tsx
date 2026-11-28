import { css } from '../../../styled-system/css'
import { FOOTAGE, type FootageItem } from '../../lib/ae'
import { Film, Type, Box } from 'lucide-react'
import { BenchIcon } from '../ui/icon'

const panel = css({
  gridArea: 'proj', minHeight: 0, display: 'flex', flexDirection: 'column',
  background: 'var(--colors-bg-raised)',
  borderRightWidth: '1px', borderRightStyle: 'solid', borderRightColor: 'var(--colors-line-default)',
})
const head = css({
  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  padding: 'var(--spacing-2) var(--spacing-3)',
  borderBottomWidth: '1px', borderBottomStyle: 'solid', borderBottomColor: 'var(--colors-line-hairline)',
  fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-micro)',
  color: 'var(--colors-fg-muted)', letterSpacing: 'var(--letter-spacings-label)',
})
const list = css({ flex: 1, overflow: 'auto', padding: 'var(--spacing-1) 0' })
const row = css({
  display: 'flex', alignItems: 'center', gap: 'var(--spacing-2)',
  padding: 'var(--spacing-1) var(--spacing-3)', cursor: 'default',
  fontFamily: 'var(--fonts-sans)', fontSize: 'var(--font-sizes-body)',
  color: 'var(--colors-fg-secondary)',
  '&[data-sel="true"]': { background: 'var(--colors-bg-active)', color: 'var(--colors-fg-primary)' },
})
const meta = css({
  marginLeft: 'auto', fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-micro)',
  color: 'var(--colors-fg-muted)', fontVariantNumeric: 'tabular-nums',
})
const iconFor = (f: FootageItem) =>
  f.id === 'TEXT' ? Type : f.id === 'SOLID' ? Box : Film

export default function ProjectPanel({ sel, onSel }: {
  sel: string | null; onSel: (id: string) => void
}) {
  return (
    <aside className={panel}>
      <div className={head}><span>PROJECT</span><span>BENCH.aep</span></div>
      <div className={list}>
        {FOOTAGE.map((f) => (
          <div key={f.id} className={row} data-sel={sel === f.id}
            onClick={() => onSel(f.id)} title={f.name}>
            <BenchIcon icon={iconFor(f)} />
            <span>{f.name}</span>
            <span className={meta}>{String(f.frames).padStart(3, '0')}f</span>
          </div>
        ))}
      </div>
    </aside>
  )
}
