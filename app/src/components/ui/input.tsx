import type { ComponentProps } from 'react'
import { Input as BaseInput } from '@base-ui-components/react/input'
import { css, cx } from '../../../styled-system/css'
import { tv } from '../../lib/tv'

// BENCH text field — BaseUI Input owns the element; styling is token-only.

const field = css({
  width: 'var(--size-tc-field)',
  fontFamily: tv('fonts.mono'), fontSize: tv('fontSizes.label'),
  color: tv('colors.fg.primary'), background: tv('colors.bg.sunken'),
  borderWidth: '1px', borderStyle: 'solid', borderColor: tv('colors.line.hairline'),
  borderRadius: tv('radii.xs'),
  paddingBlock: tv('spacing.1'), paddingInline: tv('spacing.2'),
  letterSpacing: tv('letterSpacings.tc'), outline: 'none',
  transition: `border-color ${tv('durations.fast')} ${tv('easings.out')}`,
  '&:focus': { borderColor: tv('colors.line.strong') },
  '&::placeholder': { color: tv('colors.fg.muted') },
})

export function BenchInput({ className, ...props }: Omit<ComponentProps<typeof BaseInput>, 'className'> & { className?: string }) {
  return <BaseInput className={cx(field, className)} {...props} />
}
