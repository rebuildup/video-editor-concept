import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import { Tabs } from '@base-ui-components/react/tabs'
import { tabsList, tab } from './ui/tabs'
import { css, cx } from '../../styled-system/css'
import {
  FRAME_W, FRAMES, OVERLAY_FRAMES, SOURCE_FRAMES, AUDIO_FRAMES, FPS,
  SHOTS, shotVar, tcOf, LAYERS, MAIN_SPLICES, MAIN_CARTS, OVERLAY_TITLES, AUDIO_HOT,
  type Marks, type LayerId, type CanisterId,
} from '../lib/film'

export interface TableHandle {
  scrollToFrame: (i: number) => void
  frameAtGate: () => number
}

interface Props {
  marks: Marks
  layer: LayerId
  onLayer: (l: LayerId) => void
  appliedPass: string | null
  canister: CanisterId
  transport: { playing: boolean; dir: 1 | -1; speed: number; razor: boolean }
  frame: number
  onFrame: (i: number) => void
}

const wrap = css({ gridArea: 'table', position: 'relative', minHeight: '0', minWidth: '0', padding: 'var(--grid-margin)' })
const table = css({
  position: 'absolute', inset: 'var(--size-frame-pad)', borderRadius: 'var(--radii-sm)',
  background: `radial-gradient(120% 100% at 50% 0%, var(--colors-ink-850), var(--colors-ink-900) 45%, var(--colors-ink-925) 100%)`,
  borderWidth: '1px', borderStyle: 'solid', borderColor: 'var(--colors-ink-800)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05), 0 24px 60px rgba(0,0,0,0.55)',
  '&::before': {
    content: '""', position: 'absolute', inset: '0', borderRadius: 'var(--radii-sm)', pointerEvents: 'none',
    backgroundImage: 'repeating-linear-gradient(90deg, transparent 0 119px, rgba(255,255,255,0.025) 119px 120px), repeating-linear-gradient(0deg, transparent 0 59px, rgba(255,255,255,0.02) 59px 60px)',
  },
})
const inner = css({ position: 'relative', height: '100%', display: 'flex', paddingTop: 'var(--spacing-5)', paddingRight: 'var(--spacing-2)' })
const gutter = css({
  width: 'var(--size-gutter)', flexShrink: '0', position: 'relative',
})
const glabelPos = css({
  position: 'absolute', left: '2px', transform: 'translateY(-50%)',
  writingMode: 'vertical-rl',
})
const scrollArea = css({
  flex: '1', minWidth: '0', position: 'relative',
  overflowX: 'auto', overflowY: 'hidden', scrollbarWidth: 'none',
  display: 'flex', alignItems: 'center',
  '&::-webkit-scrollbar': { display: 'none' },
})
const filmCol = css({ width: 'max-content', minWidth: '100%', flex: 'none' })
const ruler = css({
  height: 'var(--size-ruler-h)', flexShrink: '0', position: 'relative',
  marginInline: 'var(--spacing-2)', borderBottomWidth: '1px', borderBottomStyle: 'solid',
  borderBottomColor: 'var(--colors-line-hairline)',
  fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-ruler)', color: 'var(--colors-fg-muted)',
})
const tick = (major: boolean) => css({
  position: 'absolute', top: '0', bottom: '0', borderLeftWidth: '1px', borderLeftStyle: 'solid',
  borderLeftColor: major ? 'var(--colors-line-default)' : 'rgba(255,255,255,0.09)',
  color: major ? 'var(--colors-fg-secondary)' : 'var(--colors-fg-muted)',
  paddingLeft: 'var(--spacing-1)', paddingTop: 'var(--spacing-px)',
  '&::before': major ? { content: '""', position: 'absolute', left: '-1px', top: '12px', width: '7px', height: '7px', background: 'var(--colors-fg-primary)', transform: 'rotate(45deg)', opacity: '.8' } : undefined,
})
const zone = css({
  position: 'absolute', top: 'var(--spacing-4)', height: 'var(--spacing-3)', borderRadius: 'var(--radii-xs)',
  fontSize: 'var(--font-sizes-nano)', lineHeight: 'var(--spacing-3)', paddingInline: 'var(--spacing-2)',
  letterSpacing: 'var(--letter-spacings-label)', background: 'var(--colors-bg-fill)', color: 'var(--colors-fg-muted)',
})
const markIn = css({ position: 'absolute', top: '0', bottom: '0', width: '2px', background: 'var(--colors-fg-primary)', boxShadow: '0 0 8px rgba(255,255,255,0.6)', '&::before': { content: '""', position: 'absolute', top: '-2px', left: '-4px', width: '9px', height: '9px', background: 'var(--colors-fg-primary)', transform: 'rotate(45deg)' }, '&::after': { content: '"IN"', position: 'absolute', top: '-13px', left: '-6px', fontSize: 'var(--font-sizes-nano)', color: 'var(--colors-fg-primary)' } })
const markOut = css({ position: 'absolute', top: '0', bottom: '0', width: '2px', background: 'var(--colors-fg-primary)', boxShadow: '0 0 8px rgba(255,255,255,0.6)', '&::before': { content: '""', position: 'absolute', top: '-2px', left: '-4px', width: '9px', height: '9px', background: 'var(--colors-fg-primary)', transform: 'rotate(45deg)' }, '&::after': { content: '"OUT"', position: 'absolute', top: '-13px', left: '-9px', fontSize: 'var(--font-sizes-nano)', color: 'var(--colors-fg-primary)' } })
const rangeHl = css({ position: 'absolute', top: '0', bottom: '0', background: 'rgba(255,255,255,0.07)', borderLeftWidth: '1px', borderLeftStyle: 'solid', borderLeftColor: 'rgba(255,255,255,0.5)', borderRightWidth: '1px', borderRightStyle: 'solid', borderRightColor: 'rgba(255,255,255,0.5)', pointerEvents: 'none' })
const stack = css({ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-3)', marginTop: 'var(--spacing-5)', paddingBottom: 'var(--spacing-2)' })
const strip = css({
  position: 'relative', background: 'var(--colors-bg-raised)',
  borderRadius: 'var(--radii-xs)',
  boxShadow: '0 3px 10px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.03)',
  borderWidth: '1px', borderStyle: 'solid', borderColor: 'var(--colors-line-faint)',
})
const stripDim = css({ opacity: '.45' })
const perf = css({
  position: 'absolute', left: '0', right: '0', height: '7px',
  backgroundImage: 'radial-gradient(circle, #1c1c22 2.6px, transparent 3px)',
  backgroundSize: '14px 7px', backgroundRepeat: 'repeat-x', backgroundPosition: '4px center',
})
const perfTop = css({ top: '3px' })
const perfBottom = css({ bottom: '3px' })
const frames = css({
  display: 'flex', position: 'relative',
  margin: 'var(--spacing-2)', borderTopWidth: '1px', borderTopStyle: 'solid', borderTopColor: 'rgba(255,255,255,0.04)',
  borderBottomWidth: '1px', borderBottomStyle: 'solid', borderBottomColor: 'rgba(255,255,255,0.04)',
  cursor: 'crosshair',
})
const hMain = css({ height: 'var(--frame-h-main)' })
const hOverlay = css({ height: 'var(--frame-h-overlay)', marginTop: 'var(--spacing-2)', marginBottom: 'var(--spacing-2)' })
const hAudio = css({ height: 'var(--frame-h-audio)', marginTop: 'var(--spacing-2)', marginBottom: 'var(--spacing-2)' })
const frameCell = css({
  width: 'var(--frame-w)', height: '100%', flexShrink: '0',
  borderRightWidth: '1px', borderRightStyle: 'solid', borderRightColor: 'rgba(0,0,0,0.55)',
  position: 'relative',
})
const frameSel = css({ outlineWidth: '1px', outlineStyle: 'solid', outlineColor: 'var(--colors-fg-primary)', outlineOffset: '-1px' })
const figure = (dark: boolean) => css({
  position: 'absolute', left: '50%', bottom: '0', transform: 'translateX(-50%)',
  width: '12px', height: '60%',
  background: dark
    ? 'radial-gradient(ellipse at 50% 18%, rgba(0,0,0,0.4), transparent 70%)'
    : 'radial-gradient(ellipse at 50% 18%, rgba(255,255,255,0.28), rgba(255,255,255,0.05) 70%, transparent)',
  borderRadius: '50% 50% 0 0 / 60% 60% 0 0',
})
const cart = css({
  backgroundImage: 'linear-gradient(180deg, rgba(255,255,255,0.10), rgba(255,255,255,0.03))',
  boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.4)',
  '&::after': { content: '""', position: 'absolute', left: '0', right: '0', top: '0', height: '3px', backgroundImage: 'repeating-linear-gradient(90deg, rgba(255,255,255,0.55) 0 3px, transparent 3px 6px)' },
})
const splice = css({
  '&::after': { content: '""', position: 'absolute', top: '0', bottom: '0', right: '-1px', width: '2px', background: 'var(--colors-fg-primary)', opacity: '.9', boxShadow: '0 0 6px rgba(255,255,255,0.6)' },
  '&::before': { content: '""', position: 'absolute', top: '2px', bottom: '2px', right: '-4px', width: '0', height: '0', borderTop: '4px solid transparent', borderBottom: '4px solid transparent', borderLeft: '4px solid ' + 'var(--colors-fg-primary)' },
})
const gmark = (below: boolean) => css({
  position: 'absolute', top: below ? 'auto' : '-6px', bottom: below ? '-6px' : 'auto',
  width: '2px', height: '8px', background: 'var(--colors-fg-primary)',
  transform: 'rotate(20deg)', boxShadow: '0 0 6px rgba(255,255,255,0.7)', pointerEvents: 'none',
})
const stamp = css({
  position: 'absolute', top: '2px',
  fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-stamp)', letterSpacing: 'var(--letter-spacings-label)',
  color: 'rgba(255,255,255,0.85)', background: 'rgba(5,5,7,0.85)',
  padding: `var(--spacing-px) var(--spacing-1)`, borderRadius: 'var(--radii-xs)',
  borderWidth: '1px', borderStyle: 'solid', borderColor: 'rgba(255,255,255,0.35)',
  pointerEvents: 'none', whiteSpace: 'nowrap',
})
const overlayFrame = css({
  background: 'linear-gradient(180deg, rgba(255,255,255,0.16), rgba(255,255,255,0.05))',
})
const titleMark = css({
  '&::after': { content: '"TITLE"', position: 'absolute', inset: '0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-stamp)', letterSpacing: 'var(--letter-spacings-caps)', color: 'rgba(255,255,255,0.75)' },
})
const audioFrame = css({
  background: 'transparent', borderRightWidth: '1px', borderRightStyle: 'solid',
  borderRightColor: 'var(--colors-line-faint)', display: 'flex', alignItems: 'center', justifyContent: 'center',
})
const wave = (hot: boolean) => css({
  width: 'var(--size-wave-w)', height: 'var(--size-wave-h)', position: 'relative',
  background: hot
    ? 'repeating-linear-gradient(90deg, #f5f5f6 0 1.5px, transparent 1.5px 4px)'
    : 'repeating-linear-gradient(90deg, rgba(236,236,238,0.5) 0 1.5px, transparent 1.5px 4px)',
  WebkitMaskImage: 'linear-gradient(180deg, transparent 0, #000 22%, #000 78%, transparent 100%)',
  maskImage: 'linear-gradient(180deg, transparent 0, #000 22%, #000 78%, transparent 100%)',
  opacity: hot ? '1' : '.75',
})
const srcStrip = css({
  position: 'absolute', left: '-150px', top: '30%', width: '360px',
  transform: 'rotate(-2.4deg)', boxShadow: '0 10px 26px rgba(0,0,0,0.6)',
  zIndex: 'var(--z-filmpop)', pointerEvents: 'none',
})
const markLabel = css({ position: 'absolute', top: '-20px', fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-nano)', color: 'var(--colors-fg-primary)', letterSpacing: 'var(--letter-spacings-label)', whiteSpace: 'nowrap' })
const tail = css({
  position: 'absolute', left: '-222px', top: '360px', width: '292px', height: '11px',
  background: 'linear-gradient(90deg,#0b0b0e,#101014)',
  borderWidth: '1px', borderTopStyle: 'solid', borderBottomStyle: 'solid', borderLeftStyle: 'solid',
  borderColor: 'var(--colors-line-faint)', borderRightStyle: 'none',
  transform: 'rotate(-5deg)', transformOrigin: 'right center', zIndex: 'var(--z-film)',
  borderRadius: '2px 0 0 2px',
  '&::before': { content: '""', position: 'absolute', inset: '0', backgroundImage: 'radial-gradient(circle, #1c1c22 1.8px, transparent 2.4px)', backgroundSize: '12px 11px', backgroundRepeat: 'repeat-x', backgroundPosition: '3px center', opacity: '.8' },
})
const stripTag = css({
  position: 'absolute', left: '-56px', top: '50%', transform: 'translateY(-50%) rotate(180deg)',
  writingMode: 'vertical-rl', fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-micro)',
  letterSpacing: 'var(--letter-spacings-edge)', color: 'var(--colors-fg-muted)',
  textTransform: 'uppercase', whiteSpace: 'nowrap',
})
const playhead = css({
  position: 'absolute', top: 'var(--spacing-2)', bottom: 'var(--spacing-2)', left: 'var(--grid-gate-x)', width: '1px',
  background: `linear-gradient(180deg, transparent, var(--colors-fg-primary) 12%, var(--colors-fg-primary) 88%, transparent)`,
  boxShadow: '0 0 10px rgba(255,255,255,0.55)', zIndex: 'var(--z-gate)', pointerEvents: 'none',
  '&::before': { content: '""', position: 'absolute', top: '-2px', left: '-4px', width: '9px', height: '9px', background: 'var(--colors-fg-primary)', transform: 'rotate(45deg)', boxShadow: '0 0 8px rgba(255,255,255,0.8)' },
})

function Frames({
  n, render, onClick, innerRef, dim,
}: {
  n: number; render: (i: number) => React.ReactNode; onClick?: (e: React.MouseEvent) => void
  innerRef?: React.Ref<HTMLDivElement>; dim?: boolean
}) {
  return (
    <div className={frames} onClick={onClick} ref={innerRef}>
      {Array.from({ length: n }, (_, i) => render(i))}
    </div>
  )
}

export default forwardRef<TableHandle, Props>(function Table(props, ref) {
  const { marks, layer, onLayer, appliedPass, canister, transport, frame, onFrame } = props
  const { playing, dir, speed, razor } = transport
  const [splices, setSplices] = useState<Set<number>>(new Set(MAIN_SPLICES))
  const saRef = useRef<HTMLDivElement>(null)
  const fmRef = useRef<HTMLDivElement>(null)
  const phRef = useRef<HTMLDivElement>(null)
  const gutRef = useRef<HTMLDivElement>(null)
  const lastFrame = useRef(-1)
  const [tabTops, setTabTops] = useState<number[]>([0, 0, 0])

  const gateX = useCallback(() => {
    const sa = saRef.current!, ph = phRef.current!
    return ph.getBoundingClientRect().left - sa.getBoundingClientRect().left
  }, [])
  const frameContentX = (i: number) => 8 + i * FRAME_W + FRAME_W / 2
  const scrollToFrame = useCallback((i: number) => {
    const sa = saRef.current; if (!sa) return
    sa.scrollLeft = Math.max(0, frameContentX(i) - gateX())
  }, [gateX])
  const frameAtGate = useCallback(() => {
    const sa = saRef.current; if (!sa) return 0
    const cx = sa.scrollLeft + gateX()
    const i = Math.round((cx - 8 - FRAME_W / 2) / FRAME_W)
    return Math.max(0, Math.min(FRAMES - 1, i))
  }, [gateX])

  useImperativeHandle(ref, () => ({ scrollToFrame, frameAtGate }), [scrollToFrame, frameAtGate])

  // shuttle: scroll = transport; play = rAF shuttle
  useEffect(() => {
    const sa = saRef.current; if (!sa) return
    const onScroll = () => {
      const i = frameAtGate()
      if (i !== lastFrame.current) { lastFrame.current = i; onFrame(i) }
    }
    sa.addEventListener('scroll', onScroll, { passive: true })
    return () => sa.removeEventListener('scroll', onScroll)
  }, [frameAtGate, onFrame])

  useEffect(() => {
    const sa = saRef.current; if (!sa || !playing) return
    let raf = 0, last = performance.now()
    const tick = (t: number) => {
      const dt = (t - last) / 1000; last = t
      sa.scrollLeft += dir * speed * dt * FRAME_W * FPS
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing, dir, speed])

  // initial gate position + gutter label alignment
  useLayoutEffect(() => {
    scrollToFrame(37); lastFrame.current = 37; onFrame(37)
    const measure = () => {
      const gut = gutRef.current; if (!gut) return
      const gr = gut.getBoundingClientRect()
      const tops = LAYERS.map((_, idx) => {
        const el = gut.parentElement!.querySelectorAll('.strip-el')[idx]
        if (!el) return 0
        const r = el.getBoundingClientRect()
        return r.top + r.height / 2 - gr.top
      })
      setTabTops(tops)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(gutRef.current!.parentElement!)
    return () => ro.disconnect()
  }, [scrollToFrame, onFrame])

  const onFramesClick = (e: React.MouseEvent) => {
    const r = fmRef.current!.getBoundingClientRect()
    const i = Math.max(0, Math.min(FRAMES - 1, Math.floor((e.clientX - r.left) / FRAME_W)))
    if (razor) {
      setSplices((prev) => { const n = new Set(prev); n.has(i) ? n.delete(i) : n.add(i); return n })
      return
    }
    scrollToFrame(i); lastFrame.current = i; onFrame(i)
  }

  // ruler ticks/zones
  const ticks: React.ReactNode[] = []
  for (let s = 0; s <= FRAMES; s += 4) {
    const major = s % 16 === 0
    ticks.push(
      <div key={s} className={tick(major)} style={{ left: s * FRAME_W }}>
        {tcOf(s)}
      </div>,
    )
  }
  const zones: [number, number, string][] = [[0, 12, 'SCENE 1'], [12, 27, 'SCENE 2'], [27, 41, 'SCENE 3'], [41, 55, 'SCENE 4'], [55, 64, 'SCENE 5']]

  const selFrame = frame
  const { in: a, out: b } = marks
  const stampLo = a != null && b != null ? Math.min(a, b) : selFrame
  const stampHi = a != null && b != null ? Math.max(a, b) : selFrame

  return (
    <section className={wrap}>
      <div className={table}>
        <div className={inner}>
          <Tabs.Root value={layer} onValueChange={(v) => onLayer(v as LayerId)}>
            <Tabs.List ref={gutRef} className={cx(tabsList, gutter)}>
              {LAYERS.map((l, i) => (
                <Tabs.Tab
                  key={l.id}
                  value={l.id}
                  className={cx(tab(layer === l.id), glabelPos)}
                  style={{ top: tabTops[i] }}
                >
                  {l.label}
                </Tabs.Tab>
              ))}
            </Tabs.List>
          </Tabs.Root>
          <div className={scrollArea} ref={saRef}>
            <div className={filmCol}>
              <div className={ruler} style={{ width: FRAMES * FRAME_W }}>
                {ticks}
                {zones.map(([x, y, label]) => (
                  <div key={label} className={zone} style={{ left: x * FRAME_W + 6, width: (y - x) * FRAME_W - 12 }}>{label}</div>
                ))}
                {a != null && <div className={markIn} style={{ left: a * FRAME_W }} />}
                {b != null && <div className={markOut} style={{ left: b * FRAME_W }} />}
                {a != null && b != null && (
                  <div className={rangeHl} style={{ left: Math.min(a, b) * FRAME_W, width: Math.abs(b - a) * FRAME_W }} />
                )}
              </div>
              <div className={stack}>
                <div className={cx(strip, layer !== 'V2' && stripDim, 'strip-el')}>
                  <div className={cx(perf, perfTop)} /><div className={cx(perf, perfBottom)} />
                  <Frames n={OVERLAY_FRAMES}
                    render={(i) => (
                      <div key={i} className={cx(frameCell, overlayFrame, OVERLAY_TITLES.includes(i) && titleMark)}
                        style={{ background: shotVar(SHOTS[(i + 3) % SHOTS.length]) }} />
                    )} />
                </div>
                <div className={cx(strip, layer !== 'V1' && stripDim, 'strip-el')}>
                  <div className={cx(perf, perfTop)} /><div className={cx(perf, perfBottom)} />
                  <div className={cx(frames, hMain)} ref={fmRef} onClick={onFramesClick}>
                    {Array.from({ length: FRAMES }, (_, i) => (
                      <div key={i}
                        className={cx(frameCell, splices.has(i) && splice, MAIN_CARTS.includes(i) && cart, i === selFrame && !playing && frameSel)}
                        style={{ background: shotVar(SHOTS[i % SHOTS.length]) }}>
                        {i % 3 !== 2 && <div className={figure(i % 4 === 0)} />}
                      </div>
                    ))}
                    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
                      {a != null && <div className={gmark(false)} style={{ left: a * FRAME_W + FRAME_W / 2 - 1 }} />}
                      {b != null && <div className={gmark(true)} style={{ left: b * FRAME_W + FRAME_W / 2 - 1 }} />}
                      {appliedPass && (
                        <div className={stamp} style={{ left: 8 + stampLo * FRAME_W + 4, width: Math.max(FRAME_W * 2, (stampHi - stampLo) * FRAME_W) }}>
                          {appliedPass} PASS
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className={cx(strip, layer !== 'A1' && stripDim, 'strip-el')}>
                  <div className={cx(perf, perfTop)} /><div className={cx(perf, perfBottom)} />
                  <div className={cx(frames, hAudio)}>
                    {Array.from({ length: AUDIO_FRAMES }, (_, i) => (
                      <div key={i} className={audioFrame}>
                        <div className={wave(AUDIO_HOT.includes(i))} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className={playhead} ref={phRef}><span className={css({ position: 'absolute', top: '-18px', left: '-14px', fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-micro)', color: 'var(--colors-fg-primary)' })}>{tcOf(selFrame)}</span></div>
      </div>
      <div className={tail} />
      <div className={srcStrip}>
        <div className={stripTag}>SOURCE · {props.canister}</div>
        <div className={cx(perf, perfTop)} /><div className={cx(perf, perfBottom)} />
        <Frames n={SOURCE_FRAMES}
          render={(i) => <div key={i} className={frameCell} style={{ background: shotVar(SHOTS[(i + 5) % SHOTS.length]) }} />} />
        <div className={markLabel} style={{ left: '62%' }}>OUT 00:04:31:12</div>
        <div className={markLabel} style={{ left: '88%' }}>IN 00:05:02:19</div>
      </div>
    </section>
  )
})
