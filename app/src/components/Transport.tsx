import { useState } from 'react'
import { css, cx } from '../../styled-system/css'
import { parseTc } from '../lib/film'
import { Play, Pause, Rewind, Square, FastForward, Scissors, Signpost, Flag } from 'lucide-react'
import { BenchButton } from './ui/button'
import { BenchIcon } from './ui/icon'
import { BenchInput } from './ui/input'

export interface TransportState { playing: boolean; dir: 1 | -1; speed: number; razor: boolean }
export type TransportAction =
  | { type: 'togglePlay' } | { type: 'j' } | { type: 'k' } | { type: 'l' }
  | { type: 'razor' } | { type: 'mark'; which: 'in' | 'out' } | { type: 'goto'; frame: number }

const band = css({
  gridArea: 'transport',
  display: 'flex', alignItems: 'center', gap: 'var(--spacing-4)',
  height: 'var(--grid-transport)',
  paddingInline: 'var(--grid-margin)',
  borderTopWidth: '1px', borderTopStyle: 'solid', borderTopColor: 'var(--colors-line-hairline)',
  borderBottomWidth: '1px', borderBottomStyle: 'solid', borderBottomColor: 'var(--colors-line-hairline)',
  background: 'var(--colors-bg-hover)',
})
const shuttle = css({
  width: 'var(--size-shuttle)', height: 'var(--size-shuttle)', borderRadius: 'var(--radii-full)',
  borderWidth: '1px', borderStyle: 'solid', borderColor: 'var(--colors-ink-700)',
  background: 'radial-gradient(circle at 38% 32%, #1d1d24, #0e0e12 70%)',
  position: 'relative', flexShrink: '0',
  boxShadow: '0 4px 14px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.06)',
})
const needle = css({
  position: 'absolute', left: '50%', top: '50%', width: '2px', height: '18px',
  background: 'linear-gradient(180deg, #f0f0f0, transparent)',
  transformOrigin: '50% 100%', transform: 'translate(-50%,-100%) rotate(-38deg)',
  borderRadius: 'var(--radii-xs)',
})
const needleOn = css({ animation: 'shuttleNeedle 1.2s linear infinite' })
const hub = css({
  position: 'absolute', left: '50%', top: '50%', width: '7px', height: '7px',
  margin: '-3.5px', borderRadius: 'var(--radii-full)', background: 'var(--colors-ink-800)',
})
const tbtns = css({ display: 'flex', gap: 'var(--spacing-2)', flexWrap: 'wrap', alignItems: 'center' })

export default function Transport({
  state, dispatch, onMark, onGoto,
}: {
  state: TransportState
  dispatch: (a: TransportAction) => void
  onMark: (which: 'in' | 'out') => void
  onGoto: (input: string) => void
}) {
  const [tcDraft, setTcDraft] = useState('')
  const submit = () => { if (tcDraft.trim()) { onGoto(tcDraft); setTcDraft('') } }
  const btn = (Icon: Parameters<typeof BenchIcon>[0]['icon'], action: TransportAction, active = false, title?: string) => (
    <BenchButton key={title} active={active} title={title} aria-label={title} onClick={() => dispatch(action)}>
      <BenchIcon icon={Icon} />
    </BenchButton>
  )
  return (
    <div className={band}>
      <div className={shuttle} aria-hidden>
        <div className={cx(needle, state.playing && needleOn)} />
        <div className={hub} />
      </div>
      <div className={tbtns}>
        {btn(state.playing ? Pause : Play, { type: 'togglePlay' }, state.playing, 'play')}
        {btn(Rewind, { type: 'j' }, false, 'shuttle back')}
        {btn(Square, { type: 'k' }, false, 'stop')}
        {btn(FastForward, { type: 'l' }, false, 'shuttle fwd')}
        <BenchButton title="mark in" aria-label="mark in" onClick={() => onMark('in')}><BenchIcon icon={Signpost} /></BenchButton>
        <BenchButton title="mark out" aria-label="mark out" onClick={() => onMark('out')}><BenchIcon icon={Flag} /></BenchButton>
        {btn(Scissors, { type: 'razor' }, state.razor, 'razor')}
      </div>
      <BenchInput
        value={tcDraft}
        onChange={(e) => setTcDraft(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') submit() }}
        placeholder="TC"
        aria-label="go to timecode"
      />
    </div>
  )
}
