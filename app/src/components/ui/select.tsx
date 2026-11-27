import { Select } from '@base-ui-components/react/select'
import { css } from '../../../styled-system/css'
import { tv } from '../../lib/tv'

// BENCH select primitive — BaseUI owns popup positioning, keyboard nav and
// selection state; every part is styled here from tokens.

const trigger = css({
  display: 'inline-flex', alignItems: 'center', gap: tv('spacing.2'),
  fontFamily: tv('fonts.mono'), fontSize: tv('fontSizes.label'),
  color: tv('colors.fg.secondary'),
  background: tv('colors.bg.sunken'),
  borderWidth: '1px', borderStyle: 'solid', borderColor: tv('colors.line.hairline'),
  borderRadius: tv('radii.xs'),
  paddingBlock: tv('spacing.1'), paddingInline: tv('spacing.2'),
  cursor: 'pointer',
  transition: `border-color ${tv('durations.fast')} ${tv('easings.out')}, color ${tv('durations.fast')} ${tv('easings.out')}`,
  '&:hover': { borderColor: tv('colors.line.default'), color: tv('colors.fg.primary') },
  '&[data-popup-open]': { borderColor: tv('colors.line.strong'), color: tv('colors.fg.primary') },
})
const icon = css({
  display: 'inline-flex', color: tv('colors.fg.muted'), transition: `transform ${tv('durations.fast')} ${tv('easings.out')}`,
  '[data-popup-open] &': { transform: 'rotate(180deg)' },
})
const positioner = css({ zIndex: 'var(--z-popover)' })
const popup = css({
  background: tv('colors.bg.raised'),
  borderWidth: '1px', borderStyle: 'solid', borderColor: tv('colors.line.default'),
  borderRadius: tv('radii.xs'),
  padding: tv('spacing.1'),
  minWidth: 'var(--size-menu-min)',
  boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
  animation: `popIn ${tv('durations.fast')} ${tv('easings.out')}`,
  transformOrigin: 'var(--transform-origin)',
})
const item = css({
  display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: tv('spacing.3'),
  fontFamily: tv('fonts.mono'), fontSize: tv('fontSizes.label'), color: tv('colors.fg.secondary'),
  paddingBlock: tv('spacing.1'), paddingInline: tv('spacing.2'), borderRadius: tv('radii.xs'),
  cursor: 'pointer', outline: 'none',
  '&[data-highlighted]': { background: tv('colors.bg.sunken'), color: tv('colors.fg.primary') },
})
const check = css({ color: tv('colors.fg.primary'), fontSize: tv('fontSizes.micro') })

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
