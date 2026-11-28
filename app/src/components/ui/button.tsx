import type { ComponentProps } from 'react'
import { Button as BaseButton } from '@base-ui-components/react/button'
import { cva, cx } from '../../../styled-system/css'

// BENCH control primitive — BaseUI supplies behavior (focus, keyboard,
// aria-pressed); all visuals come from the Panda recipe below.
export const button = cva({
  base: {
    fontFamily: 'var(--fonts-mono)',
    fontSize: 'var(--font-sizes-label)',
    letterSpacing: 'var(--letter-spacings-tight)',
    cursor: 'pointer',
    color: 'var(--colors-fg-secondary)',
    background: 'transparent',
    borderWidth: '1px', borderStyle: 'solid', borderColor: 'transparent',
    borderRadius: 'var(--radii-xs)',
    paddingBlock: 'var(--spacing-2)', paddingInline: 'var(--spacing-3)',
    transition: `color var(--durations-fast) var(--easings-out), background var(--durations-fast) var(--easings-out), border-color var(--durations-fast) var(--easings-out)`,
    '&:hover': { color: 'var(--colors-fg-primary)' },
    '&:focus-visible': { outlineWidth: '1px', outlineStyle: 'solid', outlineColor: 'var(--colors-line-strong)', outlineOffset: '1px' },
  },
  variants: {
    variant: {
      // bordered control chip (transport keys, lab passes)
      chip: {
        background: 'var(--colors-bg-raised)',
        borderColor: 'var(--colors-line-hairline)',
        '&:hover': { color: 'var(--colors-fg-primary)', borderColor: 'var(--colors-line-default)' },
      },
      // full-width list row (bin canisters)
      row: {
        display: 'flex', alignItems: 'center', gap: 'var(--spacing-3)',
        width: '100%', textAlign: 'left',
        padding: 'var(--spacing-1)',
        borderRadius: 'var(--radii-sm)',
        '&:hover': { background: 'var(--colors-bg-hover)' },
      },
    },
    active: {
      true: {},
      false: {},
    },
  },
  compoundVariants: [
    {
      variant: 'chip', active: true,
      css: {
        color: 'var(--colors-fg-primary)',
        background: 'var(--colors-bg-active)',
        borderColor: 'var(--colors-line-strong)',
      },
    },
  ],
})

export function BenchButton({
  variant = 'chip', active = false, className, ...props
}: Omit<ComponentProps<typeof BaseButton>, 'className'> & {
  className?: string
  variant?: 'chip' | 'row'
  active?: boolean
}) {
  return (
    <BaseButton
      className={cx(button({ variant, active }), className)}
      {...props}
    />
  )
}
