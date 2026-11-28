import { Play, Square, Scissors } from 'lucide-react'
import { css } from '../../styled-system/css'
import { BenchIcon } from './ui/icon'
import type { Marks, LayerId } from '../lib/film'
import { tcOf, durOf } from '../lib/film'

const bar = css({
  gridArea: 'status',
  height: 'var(--grid-statusbar)',
  display: 'flex', alignItems: 'center', gap: 'var(--spacing-5)',
  paddingInline: 'var(--grid-margin)',
  borderTopWidth: '1px', borderTopStyle: 'solid', borderTopColor: 'var(--colors-line-hairline)',
  background: 'var(--colors-bg-app)',
  fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-micro)',
  color: 'var(--colors-fg-muted)', letterSpacing: 'var(--letter-spacings-tight)',
})
const mode = css({ color: 'var(--colors-fg-primary)', width: '12px', display: 'inline-flex', justifyContent: 'center' })
const spacer = css({ flex: '1' })
const val = css({ color: 'var(--colors-fg-secondary)', fontVariantNumeric: 'tabular-nums' })

export default function StatusBar({ razor, playing, marks, layer }: {
  razor: boolean; playing: boolean; marks: Marks; layer: LayerId
}) {
  const { in: a, out: b } = marks
  const lo = a != null && b != null ? Math.min(a, b) : null
  const hi = a != null && b != null ? Math.max(a, b) : null
  const dur = lo != null && hi != null ? hi - lo : null
  return (
    <footer className={bar}>
      <span className={mode}><BenchIcon icon={razor ? Scissors : playing ? Play : Square} /></span>
      {a != null && <span className={val}>I {tcOf(a)}</span>}
      {b != null && <span className={val}>O {tcOf(b)}</span>}
      {dur != null && <span className={val}>Δ {durOf(dur)}</span>}
      <span className={spacer} />
      <span className={val}>{layer}</span>
    </footer>
  )
}
