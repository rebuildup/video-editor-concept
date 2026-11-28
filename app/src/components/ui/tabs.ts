import { css } from '../../../styled-system/css'

// BENCH tab styles — used with BaseUI Tabs parts (List/Tab). Selection state
// is passed in by the caller; BaseUI owns roving focus and aria wiring.

export const tabsList = css({
  display: 'flex', flexDirection: 'column',
})

export const tab = (active: boolean) => css({
  fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-micro)',
  letterSpacing: 'var(--letter-spacings-edge)',
  textTransform: 'uppercase', whiteSpace: 'nowrap',
  cursor: 'pointer', borderWidth: '0', background: 'transparent',
  padding: `var(--spacing-2) var(--spacing-px)`,
  borderRadius: 'var(--radii-xs)',
  color: active ? 'var(--colors-fg-primary)' : 'var(--colors-fg-muted)',
  transition: `color var(--durations-fast) var(--easings-out)`,
  '&:hover': { color: 'var(--colors-fg-primary)' },
})
