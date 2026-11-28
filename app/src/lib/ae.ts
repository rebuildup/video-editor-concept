import { CANISTERS, type CanisterId } from './film'
import { shotFor } from './model'

// ---- After Effects paradigm: comp > layers > keyframable transform props ----

export const COMP_W = 960
export const COMP_H = 540
export const FPS = 24
export const COMP_DUR = 192 // frames = 8s

export interface PropChannel {
  v: number          // base value (used before first key / when unkeyed)
  keys: { t: number; v: number }[]  // keyframes, t = absolute comp frame
}

export interface Fx {
  blur: PropChannel     // px
  bright: PropChannel   // multiplier
}

export interface AeLayer {
  id: string
  name: string
  footage: CanisterId | 'SOLID' | 'TEXT'
  inPoint: number   // footage frame
  outPoint: number
  start: number     // comp frame where layer begins
  end: number       // comp frame where layer ends (start + out-in)
  enabled: boolean
  transform: Transform2
  fx: Fx
}

export interface FootageItem {
  id: AeLayer['footage']
  name: string
  frames: number
}

export const FOOTAGE: FootageItem[] = [
  ...CANISTERS.map((c) => ({ id: c.id as AeLayer['footage'], name: c.id, frames: 96 })),
  { id: 'SOLID', name: 'GRADE_SOLID', frames: 96 },
  { id: 'TEXT',  name: 'TITLE_BLOCK', frames: 96 },
]

const ch = (v: number, keys: { t: number; v: number }[] = []): PropChannel => ({ v, keys })

// position is stored as separate x/y channels
export interface Transform2 {
  anchorX: PropChannel; anchorY: PropChannel
  posX: PropChannel; posY: PropChannel
  scale: PropChannel; rotation: PropChannel; opacity: PropChannel
}

export function T(o: {
  anchor?: [number, number]; position?: [number, number]
  scale?: number; rotation?: number; opacity?: number
} = {}): Transform2 {
  return {
    anchorX: ch(o.anchor?.[0] ?? 0), anchorY: ch(o.anchor?.[1] ?? 0),
    posX:    ch(o.position?.[0] ?? 0), posY: ch(o.position?.[1] ?? 0),
    scale:   ch(o.scale ?? 100),
    rotation: ch(o.rotation ?? 0),
    opacity: ch(o.opacity ?? 100),
  }
}

export function defaultLayers(): AeLayer[] {
  return [
    {
      id: 'L1', name: 'BG_PLATE', footage: 'A_CAM_01', inPoint: 0, outPoint: 96,
      start: 0, end: 192, enabled: true, transform: T({ scale: 118 }),
      fx: { blur: ch(0), bright: ch(1) },
    },
    {
      id: 'L2', name: 'DRONE_PASS', footage: 'DRONE_4K', inPoint: 8, outPoint: 80,
      start: 24, end: 96, enabled: true,
      transform: T({ position: [0, -30], scale: 60, opacity: 100 }),
      fx: { blur: ch(0), bright: ch(1.1) },
    },
    {
      id: 'L3', name: 'WILD_CARD', footage: 'WILD_07', inPoint: 12, outPoint: 60,
      start: 72, end: 120, enabled: true,
      transform: T({ position: [120, 40], scale: 34, rotation: -4 }),
      fx: { blur: ch(0), bright: ch(0.9) },
    },
    {
      id: 'L4', name: 'TITLE_BLOCK', footage: 'TEXT', inPoint: 0, outPoint: 96,
      start: 96, end: 168, enabled: true,
      transform: T({ position: [-180, -160], scale: 100, opacity: 100 }),
      fx: { blur: ch(0), bright: ch(1) },
    },
    {
      id: 'L5', name: 'GRADE', footage: 'SOLID', inPoint: 0, outPoint: 96,
      start: 0, end: 192, enabled: true,
      transform: T({ scale: 400 }),
      fx: { blur: ch(2), bright: ch(0.85) },
    },
  ]
}

// keyframe interpolation: keys sorted, linear lerp, ends clamp, none -> base
export function chanValue(c: PropChannel, t: number): number {
  const ks = c.keys
  if (ks.length === 0) return c.v
  if (t <= ks[0].t) return ks[0].v
  const last = ks[ks.length - 1]
  if (t >= last.t) return last.v
  for (let i = 0; i < ks.length - 1; i++) {
    const a = ks[i], b = ks[i + 1]
    if (t >= a.t && t <= b.t) {
      const k = (t - a.t) / (b.t - a.t)
      return a.v + (b.v - a.v) * k
    }
  }
  return c.v
}

export function hasKeyAt(c: PropChannel, t: number): boolean {
  return c.keys.some((k) => k.t === t)
}

export function toggleKey(c: PropChannel, t: number, value: number): PropChannel {
  if (hasKeyAt(c, t)) return { ...c, keys: c.keys.filter((k) => k.t !== t) }
  return { ...c, keys: [...c.keys, { t, v: value }].sort((a, b) => a.t - b.t) }
}

export function setKey(c: PropChannel, t: number, value: number): PropChannel {
  const rest = c.keys.filter((k) => k.t !== t)
  return { ...c, keys: [...rest, { t, v: value }].sort((a, b) => a.t - b.t) }
}

// footage frame shown by a layer at comp time t
export function layerFootageFrame(l: AeLayer, t: number): number {
  return l.inPoint + Math.max(0, Math.min(l.end - l.start - 1, t - l.start))
}

export function layerVisible(l: AeLayer, t: number): boolean {
  return l.enabled && t >= l.start && t < l.end
}

// CSS transform for a layer at comp time t (origin = comp center)
export function layerStyle(l: AeLayer, t: number): React.CSSProperties {
  const tr = l.transform
  const px = chanValue(tr.posX, t) - chanValue(tr.anchorX, t)
  const py = chanValue(tr.posY, t) - chanValue(tr.anchorY, t)
  const sc = chanValue(tr.scale, t) / 100
  const rot = chanValue(tr.rotation, t)
  const op = chanValue(tr.opacity, t) / 100
  const blur = chanValue(l.fx.blur, t)
  const bright = chanValue(l.fx.bright, t)
  return {
    position: 'absolute', left: '50%', top: '50%',
    width: '100%', height: '100%',
    transform: `translate(calc(-50% + ${px}px), calc(-50% + ${py}px)) rotate(${rot}deg) scale(${sc})`,
    transformOrigin: '50% 50%',
    opacity: op,
    filter: `blur(${blur}px) brightness(${bright})`,
    willChange: 'transform, opacity',
  }
}

// channel lookup by timeline prop key (mirrors Timeline PROPS)
export function chanOf(l: AeLayer, key: string): PropChannel {
  switch (key) {
    case 'posX': return l.transform.posX
    case 'posY': return l.transform.posY
    case 'scale': return l.transform.scale
    case 'rot': return l.transform.rotation
    case 'op': return l.transform.opacity
    case 'anchorX': return l.transform.anchorX
    case 'anchorY': return l.transform.anchorY
    case 'blur': return l.fx.blur
    default: return l.fx.bright
  }
}
export function withChan(l: AeLayer, key: string, c: PropChannel): AeLayer {
  const t = { ...l.transform }
  const fx = { ...l.fx }
  switch (key) {
    case 'posX': t.posX = c; break
    case 'posY': t.posY = c; break
    case 'scale': t.scale = c; break
    case 'rot': t.rotation = c; break
    case 'op': t.opacity = c; break
    case 'anchorX': t.anchorX = c; break
    case 'anchorY': t.anchorY = c; break
    case 'blur': fx.blur = c; break
    default: fx.bright = c
  }
  return { ...l, transform: t, fx }
}

export function footageBg(footage: AeLayer['footage'], ff: number): string {
  if (footage === 'SOLID') return 'linear-gradient(160deg,#141416,#0a0a0c)'
  if (footage === 'TEXT') return 'transparent'
  return shotFor(footage, ff)
}
