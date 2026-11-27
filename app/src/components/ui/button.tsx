import type { ComponentProps } from 'react'
import { Button as BaseButton } from '@base-ui-components/react/button'
import { cva, cx } from '../../../styled-system/css'
import { tv } from '../../lib/tv'

// BENCH control primitive — BaseUI supplies behavior (focus, keyboard,
// aria-pressed); all visuals come from the Panda recipe below.
export const button = cva({
  base: {
    fontFamily: tv('fonts.mono'),
    fontSize: tv('fontSizes.label'),
    letterSpacing: tv('letterSpacings.tight'),
    cursor: 'pointer',
    color: tv('colors.fg.secondary'),
    background: 'transparent',
    borderWidth: '1px', borderStyle: 'solid', borderColor: 'transparent',
    borderRadius: tv('radii.xs'),
    paddingBlock: tv('spacing.2'), paddingInline: tv('spacing.3'),
    transition: `color ${tv('durations.fast')} ${tv('easings.out')}, background ${tv('durations.fast')} ${tv('easings.out')}, border-color ${tv('durations.fast')} ${tv('easings.out')}`,
    '&:hover': { color: tv('colors.fg.primary') },
    '&:focus-visible': { outlineWidth: '1px', outlineStyle: 'solid', outlineColor: tv('colors.line.strong'), outlineOffset: '1px' },
  },
  variants: {
    variant: {
      // bordered control chip (transport keys, lab passes)
      chip: {
        background: tv('colors.bg.raised'),
        borderColor: tv('colors.line.hairline'),
        '&:hover': { color: tv('colors.fg.primary'), borderColor: tv('colors.line.default') },
      },
      // full-width list row (bin canisters)
      row: {
        display: 'flex', alignItems: 'center', gap: tv('spacing.3'),
        width: '100%', textAlign: 'left',
        padding: tv('spacing.1'),
        margin: `-${tv('spacing.1')} -${tv('spacing.1')}`,
        borderRadius: tv('radii.sm'),
        '&:hover': { background: tv('colors.bg.hover') },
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
        color: tv('colors.fg.primary'),
        background: tv('colors.bg.active'),
        borderColor: tv('colors.line.strong'),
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
