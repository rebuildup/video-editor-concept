import { token } from '../../styled-system/tokens'

// ---- film metrics: mirrored by --frame-* / --fps vars in panda.config.ts ----
export const FRAME_W = 34
export const FRAMES = 64
export const OVERLAY_FRAMES = 40
export const SOURCE_FRAMES = 24
export const AUDIO_FRAMES = 64
export const FPS = 24
export const TC_BASE_ABS = 1680 // program frame 0 = 00:01:10:00 (abs frames from 00:00:00:00)

export const SHOTS = ['shotA','shotB','shotC','shotD','shotE','shotF','shotG','shotH'] as const
export type Shot = (typeof SHOTS)[number]
export const shotVar = (s: Shot) => token.var(`gradients.${s}`)
export const shotOf = (frame: number): Shot => SHOTS[((frame % SHOTS.length) + SHOTS.length) % SHOTS.length]

// timecode: abs frames since 00:00:00:00, displayed as HH:MM:SS:FF
export const tcOf = (frame: number) => {
  const abs = TC_BASE_ABS + frame
  const ff = abs % FPS
  const totalSec = Math.floor(abs / FPS)
  const ss = totalSec % 60
  const mm = Math.floor(totalSec / 60) % 60
  const hh = Math.floor(totalSec / 3600)
  const p = (n: number, l = 2) => String(n).padStart(l, '0')
  return `${p(hh)}:${p(mm)}:${p(ss)}:${p(ff)}`
}

// accepts HH:MM:SS:FF / MM:SS:FF / SS:FF / bare frame count → program frame index
export const parseTc = (input: string): number | null => {
  const s = input.trim()
  if (!s) return null
  if (/^\d+$/.test(s)) return Math.max(0, Math.min(FRAMES - 1, parseInt(s, 10)))
  const parts = s.split(':').map(Number)
  if (parts.some(n => Number.isNaN(n))) return null
  let abs = 0
  if (parts.length === 4) abs = ((parts[0] * 60 + parts[1]) * 60 + parts[2]) * FPS + parts[3]
  else if (parts.length === 3) abs = (parts[0] * 60 + parts[1]) * FPS + parts[2]
  else if (parts.length === 2) abs = parts[0] * FPS + parts[1]
  else return null
  return Math.max(0, Math.min(FRAMES - 1, abs - TC_BASE_ABS))
}

// duration formatter: frames → MM:SS:FF
export const durOf = (frames: number) => {
  const s = Math.floor(frames / FPS), ff = frames % FPS
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(Math.floor(s / 60))}:${p(s % 60)}:${p(ff)}`
}

export interface Marks { in: number | null; out: number | null }

export const CANISTERS = [
  { id: 'A_CAM_01', feet: '412 ft', fps: '23.976', ft: 412 },
  { id: 'A_CAM_02', feet: '388 ft', fps: '23.976', ft: 388 },
  { id: 'DRONE_4K',  feet: '96 ft',  fps: '59.94', ft: 96 },
  { id: 'WILD_07',   feet: '205 ft', fps: '23.976', ft: 205 },
] as const
export type CanisterId = (typeof CANISTERS)[number]['id']

export const PASSES = [
  { id: 'DEV',   name: 'DEVELOP', desc: 'color · node pass' },
  { id: 'MIX',   name: 'MIX',     desc: 'audio · stems' },
  { id: 'OPTIC', name: 'OPTIC',   desc: 'effects · lens' },
  { id: 'PRINT', name: 'PRINT',   desc: 'titles · type' },
] as const
export type PassId = (typeof PASSES)[number]['id']

export const LAYERS = [
  { id: 'V2', label: 'V2' },
  { id: 'V1', label: 'V1' },
  { id: 'A1', label: 'A1' },
] as const
export type LayerId = (typeof LAYERS)[number]['id']

// splice / cartridge / title marks baked into the demo program
export const MAIN_SPLICES = [12, 27, 41, 55]
export const MAIN_CARTS = [28, 29, 30, 31, 32, 33]
export const OVERLAY_TITLES = [20, 21, 22, 23, 44, 45, 46, 47]
export const AUDIO_HOT = [30, 31, 32, 33, 34, 35, 36, 37, 38]
