import { css } from '../../../styled-system/css'
import { tv } from '../../lib/tv'

// BENCH tab styles — used with BaseUI Tabs parts (List/Tab). Selection state
// is passed in by the caller; BaseUI owns roving focus and aria wiring.

export const tabsList = css({
  display: 'flex', flexDirection: 'column',
})

export const tab = (active: boolean) => css({
  fontFamily: tv('fonts.mono'), fontSize: tv('fontSizes.micro'),
  letterSpacing: tv('letterSpacings.edge'),
  textTransform: 'uppercase', whiteSpace: 'nowrap',
  cursor: 'pointer', borderWidth: '0', background: 'transparent',
  padding: `${tv('spacing.2')} ${tv('spacing.px')}`,
  borderRadius: tv('radii.xs'),
  color: active ? tv('colors.fg.primary') : tv('colors.fg.muted'),
  transition: `color ${tv('durations.fast')} ${tv('easings.out')}`,
  '&:hover': { color: tv('colors.fg.primary') },
})
