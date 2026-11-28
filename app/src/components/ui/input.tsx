import type { ComponentProps } from 'react'
import { Input as BaseInput } from '@base-ui-components/react/input'
import { css, cx } from '../../../styled-system/css'

// BENCH text field — BaseUI Input owns the element; styling is token-only.

const field = css({
  width: 'var(--size-tc-field)',
  fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-label)',
  color: 'var(--colors-fg-primary)', background: 'var(--colors-bg-sunken)',
  borderWidth: '1px', borderStyle: 'solid', borderColor: 'var(--colors-line-hairline)',
  borderRadius: 'var(--radii-xs)',
  paddingBlock: 'var(--spacing-1)', paddingInline: 'var(--spacing-2)',
  letterSpacing: 'var(--letter-spacings-tc)', outline: 'none',
  transition: `border-color var(--durations-fast) var(--easings-out)`,
  '&:focus': { borderColor: 'var(--colors-line-strong)' },
  '&::placeholder': { color: 'var(--colors-fg-muted)' },
})

export function BenchInput({ className, ...props }: Omit<ComponentProps<typeof BaseInput>, 'className'> & { className?: string }) {
  return <BaseInput className={cx(field, className)} {...props} />
}
