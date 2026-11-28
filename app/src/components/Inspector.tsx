import type { LucideIcon } from 'lucide-react'
import { Contrast, Sun, Palette, Droplet, Volume2, Move, Expand, Clapperboard } from 'lucide-react'
import { css } from '../../styled-system/css'
import { BenchSlider } from './ui/slider'
import { BenchIcon } from './ui/icon'

export interface FxState {
  contrast: number; bright: number; sat: number; blur: number
  gain: number; x: number; y: number; scale: number; travel: number
}
export const FX_DEFAULT: FxState = {
  contrast: 1, bright: 1, sat: 1, blur: 0,
  gain: 1, x: 0, y: 0, scale: 1, travel: 0,
}

const section = css({
  padding: 'var(--grid-margin)', paddingTop: 'var(--spacing-4)',
  borderTopWidth: '1px', borderTopStyle: 'solid', borderTopColor: 'var(--colors-line-hairline)',
  display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3)',
})
const row = css({
  display: 'grid', gridTemplateColumns: '16px 1fr', alignItems: 'center', gap: 'var(--spacing-2)',
  color: 'var(--colors-fg-muted)',
})
const val = css({
  fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-micro)',
  color: 'var(--colors-fg-muted)', fontVariantNumeric: 'tabular-nums',
  textAlign: 'right', minWidth: '34px',
})

function Param({ icon, label, value, min, max, step, format, onChange }: {
  icon: LucideIcon; label: string; value: number; min: number; max: number
  step?: number; format?: (v: number) => string; onChange: (v: number) => void
}) {
  return (
    <div className={row} title={label}>
      <BenchIcon icon={icon} />
      <BenchSlider value={value} min={min} max={max} step={step} aria-label={label} onValueChange={onChange} />
      <span className={val}>{format ? format(value) : value.toFixed(2)}</span>
    </div>
  )
}

export default function Inspector({ fx, setFx }: { fx: FxState; setFx: (f: FxState) => void }) {
  const set = (k: keyof FxState) => (v: number) => setFx({ ...fx, [k]: v })
  return (
    <div className={section}>
      <Param icon={Contrast} label="contrast" value={fx.contrast} min={0} max={2} onChange={set('contrast')} />
      <Param icon={Sun} label="brightness" value={fx.bright} min={0.4} max={1.8} onChange={set('bright')} />
      <Param icon={Palette} label="saturation" value={fx.sat} min={0} max={2} onChange={set('sat')} />
      <Param icon={Droplet} label="blur" value={fx.blur} min={0} max={8} step={0.5} format={(v) => `${v}px`} onChange={set('blur')} />
      <Param icon={Move} label="position x" value={fx.x} min={-40} max={40} step={1} format={(v) => `${v}%`} onChange={set('x')} />
      <Param icon={Move} label="position y" value={fx.y} min={-40} max={40} step={1} format={(v) => `${v}%`} onChange={set('y')} />
      <Param icon={Expand} label="scale" value={fx.scale} min={0.5} max={2} onChange={set('scale')} />
      <Param icon={Clapperboard} label="travel" value={fx.travel} min={0} max={120} step={1} format={(v) => `${v}px`} onChange={set('travel')} />
      <Param icon={Volume2} label="gain" value={fx.gain} min={0} max={1.6} onChange={set('gain')} />
    </div>
  )
}
