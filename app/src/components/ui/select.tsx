import { Select } from '@base-ui-components/react/select'
import { css } from '../../../styled-system/css'

// BENCH select primitive — BaseUI owns popup positioning, keyboard nav and
// selection state; every part is styled here from tokens.

const trigger = css({
  display: 'inline-flex', alignItems: 'center', gap: 'var(--spacing-2)',
  fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-label)',
  color: 'var(--colors-fg-secondary)',
  background: 'var(--colors-bg-sunken)',
  borderWidth: '1px', borderStyle: 'solid', borderColor: 'var(--colors-line-hairline)',
  borderRadius: 'var(--radii-xs)',
  paddingBlock: 'var(--spacing-1)', paddingInline: 'var(--spacing-2)',
  cursor: 'pointer',
  transition: `border-color var(--durations-fast) var(--easings-out), color var(--durations-fast) var(--easings-out)`,
  '&:hover': { borderColor: 'var(--colors-line-default)', color: 'var(--colors-fg-primary)' },
  '&[data-popup-open]': { borderColor: 'var(--colors-line-strong)', color: 'var(--colors-fg-primary)' },
})
const icon = css({
  display: 'inline-flex', color: 'var(--colors-fg-muted)', transition: `transform var(--durations-fast) var(--easings-out)`,
  '[data-popup-open] &': { transform: 'rotate(180deg)' },
})
const positioner = css({ zIndex: 'var(--z-popover)' })
const popup = css({
  background: 'var(--colors-bg-raised)',
  borderWidth: '1px', borderStyle: 'solid', borderColor: 'var(--colors-line-default)',
  borderRadius: 'var(--radii-xs)',
  padding: 'var(--spacing-1)',
  minWidth: 'var(--size-menu-min)',
  boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
  animation: `popIn var(--durations-fast) var(--easings-out)`,
  transformOrigin: 'var(--transform-origin)',
})
const item = css({
  display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-3)',
  fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-label)', color: 'var(--colors-fg-secondary)',
  paddingBlock: 'var(--spacing-1)', paddingInline: 'var(--spacing-2)', borderRadius: 'var(--radii-xs)',
  cursor: 'pointer', outline: 'none',
  '&[data-highlighted]': { background: 'var(--colors-bg-sunken)', color: 'var(--colors-fg-primary)' },
})
const check = css({ color: 'var(--colors-fg-primary)', fontSize: 'var(--font-sizes-micro)' })

export function BenchSelect({
  value, options, onValueChange, 'aria-label': ariaLabel,
}: {
  value: string
  options: readonly string[]
  onValueChange: (v: string) => void
  'aria-label'?: string
}) {
  return (
    <Select.Root value={value} onValueChange={(v) => onValueChange(String(v))}>
      <Select.Trigger className={trigger} aria-label={ariaLabel}>
        <Select.Value />
        <Select.Icon className={icon}>
          <svg width="7" height="4" viewBox="0 0 7 4" fill="none" aria-hidden>
            <path d="M1 1l2.5 2.5L6 1" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner sideOffset={4} className={positioner}>
          <Select.Popup className={popup}>
            <Select.List>
              {options.map((o) => (
                <Select.Item key={o} value={o} className={item}>
                  <Select.ItemText>{o}</Select.ItemText>
                  {o === value && <span className={check} aria-hidden>✓</span>}
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  )
}
