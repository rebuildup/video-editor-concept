import { Slider } from '@base-ui-components/react/slider'
import { css } from '../../../styled-system/css'

// BENCH slider — BaseUI owns drag/keyboard/a11y; track/thumb are token-styled.

const control = css({
  display: 'flex', alignItems: 'center', width: '100%', height: '20px', cursor: 'pointer',
})
const track = css({
  position: 'relative', width: '100%', height: '2px',
  background: 'var(--colors-line-default)', borderRadius: 'var(--radii-full)',
})
const indicator = css({
  position: 'absolute', left: '0', top: '0', bottom: '0',
  background: 'var(--colors-fg-secondary)', borderRadius: 'var(--radii-full)',
})
const thumb = css({
  position: 'absolute', top: '50%', width: '10px', height: '10px',
  transform: 'translate(-50%,-50%)', borderRadius: 'var(--radii-xs)',
  background: 'var(--colors-fg-primary)',
  borderWidth: '1px', borderStyle: 'solid', borderColor: 'var(--colors-ink-950)',
  boxShadow: '0 0 0 1px var(--colors-line-strong)',
  '&[data-dragging], &[data-focused]': { boxShadow: '0 0 0 1px var(--colors-fg-primary)' },
})

export function BenchSlider({
  value, min, max, step = 0.01, onValueChange, 'aria-label': ariaLabel,
}: {
  value: number; min: number; max: number; step?: number
  onValueChange: (v: number) => void
  'aria-label'?: string
}) {
  return (
    <Slider.Root
      value={value} min={min} max={max} step={step}
      onValueChange={(v) => onValueChange(Array.isArray(v) ? v[0] : v)}
      aria-label={ariaLabel}
    >
      <Slider.Control className={control}>
        <Slider.Track className={track}>
          <Slider.Indicator className={indicator} />
          <Slider.Thumb className={thumb} />
        </Slider.Track>
      </Slider.Control>
    </Slider.Root>
  )
}
