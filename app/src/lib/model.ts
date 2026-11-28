import { CANISTERS, SHOTS, shotVar, type CanisterId } from './film'

// gradient "footage" lookup: deterministic shot per (canister, source frame)
export function shotFor(src: CanisterId, sf: number): string {
  const ci = CANISTERS.findIndex((c) => c.id === src)
  return shotVar(SHOTS[(sf * 7 + ci * 3) % SHOTS.length] as never) as string
}

// ---- sequence model: the timeline is an ordered list of clips ----
// A clip = a window into a canister (source media) placed on the timeline.
// All editing operations (razor, select, fx, keys) act on clips, not globals.

export interface ClipFx {
  contrast: number; bright: number; sat: number; blur: number
  x: number; y: number; scale: number; opacity: number; gain: number
}
export const CLIP_FX_DEFAULT: ClipFx = {
  contrast: 1, bright: 1, sat: 1, blur: 0,
  x: 0, y: 0, scale: 1, opacity: 1, gain: 1,
}

export type AnimProp = 'x' | 'y' | 'scale' | 'opacity'
export interface Key { f: number; v: number } // f = absolute timeline frame

export interface Clip {
  id: string
  src: CanisterId
  srcIn: number    // source frame (inclusive)
  srcOut: number   // source frame (exclusive)
  dst: number      // timeline frame start
  fx: ClipFx
  keys: Partial<Record<AnimProp, Key[]>>
}

export const clipDur = (c: Clip) => c.srcOut - c.srcIn
export const clipEnd = (c: Clip) => c.dst + clipDur(c)

export function clipAt(clips: Clip[], f: number): Clip | undefined {
  return clips.find((c) => f >= c.dst && f < clipEnd(c))
}

// source frame shown when timeline frame f is under the gate
export function srcFrameAt(c: Clip, f: number): number {
  return c.srcIn + (f - c.dst)
}

// keyframe interpolation: surrounding keys lerp, ends clamp, none -> base
export function animValue(keys: Key[] | undefined, base: number, f: number): number {
  if (!keys || keys.length === 0) return base
  const ks = [...keys].sort((a, b) => a.f - b.f)
  if (f <= ks[0].f) return ks[0].v
  if (f >= ks[ks.length - 1].f) return ks[ks.length - 1].v
  for (let i = 0; i < ks.length - 1; i++) {
    const a = ks[i], b = ks[i + 1]
    if (f >= a.f && f <= b.f) {
      const t = (f - a.f) / (b.f - a.f)
      return a.v + (b.v - a.v) * t
    }
  }
  return base
}

// resolve effective animated props for a clip at timeline frame f
export function clipPose(c: Clip, f: number) {
  return {
    x: animValue(c.keys.x, c.fx.x, f),
    y: animValue(c.keys.y, c.fx.y, f),
    scale: animValue(c.keys.scale, c.fx.scale, f),
    opacity: animValue(c.keys.opacity, c.fx.opacity, f),
  }
}

// split clip at absolute timeline frame f -> [before, after] (null if outside)
export function splitClip(c: Clip, f: number, uid: () => string): [Clip, Clip] | null {
  if (f <= c.dst || f >= clipEnd(c)) return null
  const cutSrc = srcFrameAt(c, f)
  const before: Clip = { ...c, id: uid(), srcOut: cutSrc, keys: structuredClone(c.keys) }
  const after: Clip = {
    ...c, id: uid(), srcIn: cutSrc, dst: f,
    keys: Object.fromEntries(
      Object.entries(c.keys).map(([k, v]) => [k, (v as Key[]).filter((key) => key.f >= f)]),
    ) as Clip['keys'],
  }
  return [before, after]
}

let n = 0
export const uid = () => `c${++n}`

// initial sequence: an edit in progress — source windows cut from canisters
export const SEQ_V1: Clip[] = [
  { id: 'v1a', src: 'A_CAM_01', srcIn: 4,  srcOut: 52,  dst: 0,  fx: { ...CLIP_FX_DEFAULT }, keys: {} },
  { id: 'v1b', src: 'DRONE_4K',  srcIn: 8,  srcOut: 30,  dst: 48, fx: { ...CLIP_FX_DEFAULT }, keys: {} },
  { id: 'v1c', src: 'WILD_07',   srcIn: 12, srcOut: 44,  dst: 70, fx: { ...CLIP_FX_DEFAULT }, keys: {} },
  { id: 'v1d', src: 'A_CAM_02',  srcIn: 20, srcOut: 58,  dst: 102, fx: { ...CLIP_FX_DEFAULT }, keys: {} },
]
export const TL_FRAMES = 150
