import { css } from '../../../styled-system/css'

const MENUS = ['File', 'Edit', 'Composition', 'Layer', 'Effect', 'Animation', 'View', 'Window', 'Help']

const bar = css({
  gridArea: 'menu',
  display: 'flex', alignItems: 'center', gap: 'var(--spacing-1)',
  paddingInline: 'var(--spacing-3)',
  background: 'var(--colors-bg-raised)',
  borderBottomWidth: '1px', borderBottomStyle: 'solid', borderBottomColor: 'var(--colors-line-default)',
  fontFamily: 'var(--fonts-sans)', fontSize: 'var(--font-sizes-body)',
  color: 'var(--colors-fg-primary)', userSelect: 'none',
})
const brand = css({
  fontFamily: 'var(--fonts-mono)', fontWeight: 'var(--font-weights-bold)',
  letterSpacing: 'var(--letter-spacings-label)', marginRight: 'var(--spacing-4)',
  color: 'var(--colors-fg-primary)',
})
const item = css({
  padding: 'var(--spacing-1) var(--spacing-2)', borderRadius: 'var(--radii-xs)',
  color: 'var(--colors-fg-secondary)', cursor: 'default',
  '&:hover': { background: 'var(--colors-bg-hover)', color: 'var(--colors-fg-primary)' },
})

export default function MenuBar() {
  return (
    <div className={bar}>
      <span className={brand}>EFFECTCRAFT</span>
      {MENUS.map((m) => <span key={m} className={item}>{m}</span>)}
    </div>
  )
}
