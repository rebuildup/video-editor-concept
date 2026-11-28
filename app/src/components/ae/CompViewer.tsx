import { css } from '../../../styled-system/css'
import {
  COMP_W, COMP_H, layerStyle, layerVisible, layerFootageFrame, footageBg,
  chanValue, type AeLayer,
} from '../../lib/ae'

const view = css({
  gridArea: 'comp', minHeight: 0, minWidth: 0,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  background: 'var(--colors-bg-app)', padding: 'var(--spacing-3)',
  position: 'relative', overflow: 'hidden',
})
const frame = css({
  position: 'relative', overflow: 'hidden',
  background: 'var(--colors-bg-sunken)',
  boxShadow: '0 0 0 1px var(--colors-line-default), 0 16px 48px rgba(0,0,0,0.5)',
  maxWidth: '100%', maxHeight: '100%',
})
const layerEl = css({
  position: 'absolute', inset: 0,
  backgroundSize: 'cover', backgroundPosition: 'center',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
})
const textGlyph = css({
  fontFamily: 'var(--fonts-sans)', fontWeight: 'var(--font-weights-bold)',
  fontSize: '64px', letterSpacing: 'var(--letter-spacings-caps)',
  color: 'rgba(255,255,255,0.92)', textShadow: '0 2px 12px rgba(0,0,0,0.6)',
})
const hud = css({
  position: 'absolute', left: 'var(--spacing-3)', bottom: 'var(--spacing-3)',
  display: 'flex', gap: 'var(--spacing-3)', alignItems: 'center',
  fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-micro)',
  color: 'var(--colors-fg-muted)', letterSpacing: 'var(--letter-spacings-label)',
  background: 'rgba(10,10,12,0.72)', padding: 'var(--spacing-1) var(--spacing-2)',
  borderRadius: 'var(--radii-xs)', borderWidth: '1px', borderStyle: 'solid',
  borderColor: 'var(--colors-line-hairline)', pointerEvents: 'none',
  '& b': { color: 'var(--colors-fg-primary)', fontWeight: 'var(--font-weights-medium)' },
})

export default function CompViewer({ layers, t, compName }: {
  layers: AeLayer[]; t: number; compName: string
}) {
  // AE draws highest layer number on top -> render reversed
  const visible = layers.filter((l) => layerVisible(l, t)).reverse()
  // fit comp into available space, keep 16:9
  const scale = `min(1, calc((100vw - 620px) / ${COMP_W}), calc((100vh - 220px) / ${COMP_H}))`
  return (
    <div className={view}>
      <div className={frame} style={{ width: COMP_W, height: COMP_H, transform: `scale(${scale})` }}>
        {visible.map((l) => {
          const ff = layerFootageFrame(l, t)
          return (
            <div key={l.id} className={layerEl} style={{ ...layerStyle(l, t), background: footageBg(l.footage, ff) }}>
              {l.footage === 'TEXT' && <span className={textGlyph}>AFTEREFFECTS</span>}
              {l.footage === 'SOLID' && null}
            </div>
          )
        })}
        <div className={hud}>
          <span>{compName}</span>
          <span><b>{String(Math.floor(t / 24 / 60)).padStart(2, '0')}:{String(Math.floor(t / 24) % 60).padStart(2, '0')}:{String(t % 24).padStart(2, '0')}</b></span>
          <span>{chanValue(layers[0].transform.opacity, t) | 0}%</span>
        </div>
      </div>
    </div>
  )
}
