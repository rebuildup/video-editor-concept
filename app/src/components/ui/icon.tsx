import type { LucideIcon } from 'lucide-react'
import { css } from '../../../styled-system/css'

const icon = css({
  width: 'var(--font-sizes-body)', height: 'var(--font-sizes-body)',
  strokeWidth: '1.75', flexShrink: '0',
})

// BENCH icon primitive — lucide supplies the glyph; stroke/size are token-bound.
export function BenchIcon({ icon: Icon, label }: { icon: LucideIcon; label?: string }) {
  return <Icon className={icon} aria-hidden={label ? undefined : true} aria-label={label} role={label ? 'img' : undefined} />
}
