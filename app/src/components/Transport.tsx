import { useState } from 'react'
import { css, cx } from '../../styled-system/css'
import { tv } from '../lib/tv'
import { parseTc } from '../lib/film'
import { BenchButton } from './ui/button'
import { BenchInput } from './ui/input'

export interface TransportState { playing: boolean; dir: 1 | -1; speed: number; razor: boolean }
export type TransportAction =
  | { type: 'togglePlay' } | { type: 'j' } | { type: 'k' } | { type: 'l' }
  | { type: 'razor' } | { type: 'mark'; which: 'in' | 'out' } | { type: 'goto'; frame: number }

const band = css({
  gridArea: 'transport',
  display: 'flex', alignItems: 'center', gap: tv('spacing.4'),
  height: 'var(--grid-transport)',
  paddingInline: 'var(--grid-margin)',
  borderTopWidth: '1px', borderTopStyle: 'solid', borderTopColor: tv('colors.line.hairline'),
  borderBottomWidth: '1px', borderBottomStyle: 'solid', borderBottomColor: tv('colors.line.hairline'),
  background: tv('colors.bg.hover'),
})
const shuttle = css({
  width: 'var(--size-shuttle)', height: 'var(--size-shuttle)', borderRadius: tv('radii.full'),
  borderWidth: '1px', borderStyle: 'solid', borderColor: tv('colors.ink.700'),
  background: 'radial-gradient(circle at 38% 32%, #1d1d24, #0e0e12 70%)',
  position: 'relative', flexShrink: '0',
  boxShadow: '0 4px 14px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.06)',
})
const needle = css({
  position: 'absolute', left: '50%', top: '50%', width: '2px', height: '18px',
  background: 'linear-gradient(180deg, #f0f0f0, transparent)',
  transformOrigin: '50% 100%', transform: 'translate(-50%,-100%) rotate(-38deg)',
  borderRadius: tv('radii.xs'),
})
const needleOn = css({ animation: 'shuttleNeedle 1.2s linear infinite' })
const hub = css({
  position: 'absolute', left: '50%', top: '50%', width: '7px', height: '7px',
  margin: '-3.5px', borderRadius: tv('radii.full'), background: tv('colors.ink.800'),
})
const tbtns = css({ display: 'flex', gap: tv('spacing.2'), flexWrap: 'wrap' })
const hint = css({
  marginLeft: 'auto', fontFamily: tv('fonts.mono'), fontSize: tv('fontSizes.micro'),
  color: tv('colors.fg.muted'), letterSpacing: tv('letterSpacings.tight'), whiteSpace: 'nowrap',
  '& b': { color: tv('colors.fg.secondary'), fontWeight: tv('fontWeights.medium') },
})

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
  const btn = (label: string, action: TransportAction, active = false, title?: string) => (
    <BenchButton key={label} active={active} title={title} onClick={() => dispatch(action)}>
      {label}
    </BenchButton>
  )
  return (
    <div className={band}>
      <div className={shuttle} aria-hidden>
        <div className={cx(needle, state.playing && needleOn)} />
        <div className={hub} />
      </div>
      <div className={tbtns}>
        {btn(state.playing ? '❚❚ HOLD' : '▶ PLAY', { type: 'togglePlay' }, state.playing, 'space')}
        {btn('J ◀◀', { type: 'j' })}
        {btn('K ◼', { type: 'k' })}
        {btn('L ▶▶', { type: 'l' })}
        <BenchButton onClick={() => onMark('in')}>I IN</BenchButton>
        <BenchButton onClick={() => onMark('out')}>O OUT</BenchButton>
        {btn('RAZOR', { type: 'razor' }, state.razor)}
      </div>
      <BenchInput
        value={tcDraft}
        onChange={(e) => setTcDraft(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') submit() }}
        placeholder="GO TO TC"
        aria-label="go to timecode"
      />
      <div className={hint}><b>scroll</b> shuttle · <b>space</b> play · <b>JKL</b> · <b>I/O</b> mark · <b>razor</b>+click</div>
    </div>
  )
}
