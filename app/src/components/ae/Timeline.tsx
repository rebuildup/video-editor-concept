import { css } from '../../../styled-system/css'
import { COMP_DUR, FPS, chanValue, type AeLayer, type PropChannel } from '../../lib/ae'
import { Eye, EyeOff } from 'lucide-react'
import { BenchIcon } from '../ui/icon'
import { BenchButton } from '../ui/button'

const PXF = 4 // px per frame
const LANE_W = COMP_DUR * PXF
const LABEL_W = 148

const tl = css({
  gridArea: 'timeline', minHeight: 0, display: 'flex', flexDirection: 'column',
  background: 'var(--colors-bg-raised)',
  borderTopWidth: '1px', borderTopStyle: 'solid', borderTopColor: 'var(--colors-line-default)',
  position: 'relative', overflow: 'hidden',
})
const scroll = css({ flex: 1, overflow: 'auto', position: 'relative', scrollbarWidth: 'thin' })
const inner = css({ width: LABEL_W + LANE_W, minWidth: '100%', position: 'relative' })
const ruler = css({
  height: 'var(--size-ruler-h)', position: 'sticky', top: 0, zIndex: '2',
  background: 'var(--colors-bg-raised)', borderBottomWidth: '1px', borderBottomStyle: 'solid',
  borderBottomColor: 'var(--colors-line-default)', cursor: 'ew-resize',
})
const tick = css({
  position: 'absolute', top: 0, height: '100%', borderLeftWidth: '1px', borderLeftStyle: 'solid',
  borderLeftColor: 'var(--colors-line-hairline)',
  fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-ruler)', color: 'var(--colors-fg-muted)',
  paddingLeft: 'var(--spacing-1)', paddingTop: 'var(--spacing-px)', pointerEvents: 'none',
})
const cti = css({
  position: 'absolute', top: 0, bottom: 0, width: '1px',
  background: 'var(--colors-fg-primary)', boxShadow: '0 0 8px rgba(255,255,255,0.5)',
  pointerEvents: 'none', zIndex: '3',
  '&::before': { content: '""', position: 'absolute', top: 0, left: '-4px', borderLeft: '4px solid transparent', borderRight: '4px solid transparent', borderTop: '6px solid var(--colors-fg-primary)' },
})
const layerRow = css({
  height: 'var(--size-shuttle)', display: 'flex', alignItems: 'stretch',
  borderBottomWidth: '1px', borderBottomStyle: 'solid', borderBottomColor: 'var(--colors-line-hairline)',
  cursor: 'default', userSelect: 'none',
  '&[data-sel="true"]': { background: 'var(--colors-bg-active)' },
})
const propRow = css({
  height: '22px', display: 'flex', alignItems: 'center',
  borderBottomWidth: '1px', borderBottomStyle: 'solid', borderBottomColor: 'rgba(255,255,255,0.04)',
  fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-micro)', color: 'var(--colors-fg-secondary)',
})
const label = css({
  width: LABEL_W, flexShrink: 0, paddingLeft: 'var(--spacing-5)', paddingRight: 'var(--spacing-2)',
  display: 'flex', alignItems: 'center', gap: 'var(--spacing-1)', overflow: 'hidden',
  whiteSpace: 'nowrap', textOverflow: 'ellipsis',
})
const val = css({ width: '52px', flexShrink: 0, textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: 'var(--colors-fg-muted)' })
const lane = css({ position: 'relative', flex: 1, height: '100%', cursor: 'copy' })
const bar = css({
  position: 'absolute', top: '30%', height: '40%', borderRadius: 'var(--radii-xs)',
  background: 'var(--colors-bg-fill)',
  borderWidth: '1px', borderStyle: 'solid', borderColor: 'var(--colors-line-default)',
  '&[data-sel="true"]': { borderColor: 'var(--colors-line-key)', background: 'rgba(255,255,255,0.14)' },
})
const key = css({
  position: 'absolute', top: '50%', width: '7px', height: '7px',
  transform: 'translate(-50%,-50%) rotate(45deg)',
  background: 'var(--colors-fg-primary)', cursor: 'pointer',
  boxShadow: '0 0 4px rgba(255,255,255,0.5)',
})

interface PropDef {
  key: string; label: string
  chan: (l: AeLayer) => PropChannel
  fmt?: (v: number) => string
}
const PROPS: PropDef[] = [
  { key: 'posX', label: 'Position X', chan: (l) => l.transform.posX, fmt: (v) => v.toFixed(0) },
  { key: 'posY', label: 'Position Y', chan: (l) => l.transform.posY, fmt: (v) => v.toFixed(0) },
  { key: 'scale', label: 'Scale', chan: (l) => l.transform.scale, fmt: (v) => `${v.toFixed(0)}%` },
  { key: 'rot',   label: 'Rotation', chan: (l) => l.transform.rotation, fmt: (v) => `${v.toFixed(1)}°` },
  { key: 'op',    label: 'Opacity', chan: (l) => l.transform.opacity, fmt: (v) => `${v.toFixed(0)}%` },
  { key: 'anchorX', label: 'Anchor X', chan: (l) => l.transform.anchorX, fmt: (v) => v.toFixed(0) },
  { key: 'anchorY', label: 'Anchor Y', chan: (l) => l.transform.anchorY, fmt: (v) => v.toFixed(0) },
  { key: 'blur',  label: 'Blur', chan: (l) => l.fx.blur, fmt: (v) => v.toFixed(1) },
  { key: 'bright', label: 'Brightness', chan: (l) => l.fx.bright, fmt: (v) => v.toFixed(2) },
]
const GROUPS: [string, string[]][] = [
  ['Transform', ['posX', 'posY', 'scale', 'rot', 'op', 'anchorX', 'anchorY']],
  ['Effects', ['blur', 'bright']],
]

// frame time under clientX within a lane-like element (lane starts after LABEL_W)
const frameAtClientX = (clientX: number, elRectLeft: number) =>
  Math.max(0, Math.min(COMP_DUR - 1, Math.round((clientX - elRectLeft) / PXF)))

export default function Timeline({ layers, t, setT, selId, setSelId, onKeyAt, onRemoveKey, onToggleEnabled }: {
  layers: AeLayer[]; t: number; setT: (t: number) => void
  selId: string | null; setSelId: (id: string) => void
  onKeyAt: (layerId: string, propKey: string, t: number) => void
  onRemoveKey: (layerId: string, propKey: string, t: number) => void
  onToggleEnabled: (layerId: string) => void
}) {
  const ordered = [...layers].reverse() // topmost first, like AE

  const scrub = (e: React.MouseEvent) => {
    const el = e.currentTarget as HTMLElement
    const move = (ev: MouseEvent) => {
      const r = el.getBoundingClientRect()
      setT(frameAtClientX(ev.clientX, r.left + LABEL_W))
    }
    move(e.nativeEvent)
    const up = () => { window.removeEventListener('mousemove', up) }
    window.addEventListener('mousemove', (ev) => move(ev))
    window.addEventListener('mouseup', up, { once: true })
  }

  return (
    <div className={tl}>
      <div className={scroll}>
        <div className={inner}>
          <div className={ruler} onMouseDown={scrub}>
            {Array.from({ length: COMP_DUR / FPS + 1 }, (_, s) => (
              <div key={s} className={tick} style={{ left: LABEL_W + s * FPS * PXF }}>
                {`${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`}
              </div>
            ))}
          </div>
          {ordered.map((l) => {
            const isSel = l.id === selId
            return (
              <div key={l.id}>
                <div className={layerRow} data-sel={isSel} onClick={() => setSelId(l.id)}>
                  <div className={label}>
                    <BenchButton variant="chip"
                      className={css({ padding: '2px', color: 'var(--colors-fg-muted)', flexShrink: 0 })}
                      title={l.enabled ? 'enabled' : 'disabled'}
                      onClick={(e) => { e.stopPropagation(); onToggleEnabled(l.id) }}>
                      <BenchIcon icon={l.enabled ? Eye : EyeOff} />
                    </BenchButton>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{l.name}</span>
                  </div>
                  <div className={lane}>
                    <div className={bar} data-sel={isSel}
                      style={{ left: l.start * PXF, width: (l.end - l.start) * PXF }} />
                  </div>
                </div>
                {isSel && GROUPS.map(([g, keys]) => (
                  <div key={g}>
                    <div className={propRow} style={{ color: 'var(--colors-fg-muted)' }}>
                      <div className={label} style={{ paddingLeft: 'var(--spacing-6)' }}>{g}</div>
                      <div className={val} /><div className={lane} />
                    </div>
                    {keys.map((pk) => {
                      const def = PROPS.find((d) => d.key === pk)!
                      const chan = def.chan(l)
                      const v = chanValue(chan, t)
                      return (
                        <div key={pk} className={propRow}>
                          <div className={label} style={{ paddingLeft: 'var(--spacing-6)' }}>{def.label}</div>
                          <div className={val}>{def.fmt ? def.fmt(v) : v.toFixed(2)}</div>
                          <div className={lane}
                            onClick={(e) => {
                              const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
                              const tt = frameAtClientX(e.clientX, r.left)
                              onKeyAt(l.id, pk, tt)
                            }}>
                            {chan.keys.map((k) => (
                              <div key={k.t} className={key}
                                style={{ left: k.t * PXF + 2 }}
                                title={`${k.t}f`}
                                onClick={(e) => { e.stopPropagation(); onRemoveKey(l.id, pk, k.t) }} />
                            ))}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ))}
              </div>
            )
          })}
          <div className={cti} style={{ left: LABEL_W + t * PXF }} />
        </div>
      </div>
    </div>
  )
}
