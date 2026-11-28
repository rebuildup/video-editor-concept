import { css } from '../../styled-system/css'
import { BenchSlider } from './ui/slider'
import { BenchButton } from './ui/button'
import type { Clip, AnimProp, Key } from '../lib/model'

const insp = css({
  display: 'flex', flexDirection: 'column',
  padding: 'var(--spacing-2)', gap: 'var(--spacing-2)', overflow: 'auto',
  borderTopWidth: '1px', borderTopStyle: 'solid', borderTopColor: 'var(--colors-line-hairline)',
  minHeight: '0', flex: '1',
})
const head = css({
  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  height: 'var(--size-topbar-h)',
})
const title = css({
  fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-micro)',
  color: 'var(--colors-fg-muted)', letterSpacing: 'var(--letter-spacings-label)',
})
const clipTag = css({
  fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-micro)',
  color: 'var(--colors-fg-primary)', letterSpacing: 'var(--letter-spacings-label)',
})
const group = css({
  display: 'flex', flexDirection: 'column', gap: 'var(--spacing-2)',
})
const row = css({ display: 'grid', gridTemplateColumns: '1fr 44px 18px', alignItems: 'center', gap: 'var(--spacing-2)' })
const val = css({
  fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-micro)',
  color: 'var(--colors-fg-secondary)', textAlign: 'right', fontVariantNumeric: 'tabular-nums',
})
const keyBtn = css({
  width: '18px', height: '18px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  color: 'var(--colors-line-strong)', borderRadius: 'var(--radii-xs)',
  '&[data-on="true"]': { color: 'var(--colors-fg-primary)' },
})
const empty = css({
  flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
  fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-micro)',
  color: 'var(--colors-fg-muted)', letterSpacing: 'var(--letter-spacings-label)',
})

interface RowDef {
  prop: keyof Clip['fx']; label: string
  min: number; max: number; step: number; fmt?: (v: number) => string
  anim?: AnimProp // keyframable
}
const ROWS: RowDef[] = [
  { prop: 'contrast', label: 'contrast', min: 0, max: 2, step: 0.01 },
  { prop: 'bright',   label: 'bright',   min: 0, max: 2, step: 0.01 },
  { prop: 'sat',      label: 'sat',      min: 0, max: 2, step: 0.01 },
  { prop: 'blur',     label: 'blur',     min: 0, max: 8, step: 0.1, fmt: (v) => `${v.toFixed(1)}` },
  { prop: 'x',        label: 'pos x',    min: -40, max: 40, step: 1, anim: 'x' },
  { prop: 'y',        label: 'pos y',    min: -40, max: 40, step: 1, anim: 'y' },
  { prop: 'scale',    label: 'scale',    min: 0.5, max: 2, step: 0.01, fmt: (v) => v.toFixed(2), anim: 'scale' },
  { prop: 'opacity',  label: 'opacity',  min: 0, max: 1, step: 0.01, fmt: (v) => `${Math.round(v * 100)}`, anim: 'opacity' },
  { prop: 'gain',     label: 'gain',     min: 0, max: 1.6, step: 0.01, fmt: (v) => `${v.toFixed(2)}` },
]

export default function Inspector({ clip, frame, onFx, onKey }: {
  clip: Clip | null
  frame: number
  onFx: (patch: Partial<Clip['fx']>) => void
  onKey: (prop: AnimProp, v: number) => void
}) {
  const groups: [string, RowDef[]][] = [
    ['LOOK', ROWS.slice(0, 4)],
    ['FRAME', ROWS.slice(4, 8)],
    ['SOUND', ROWS.slice(8)],
  ]
  return (
    <div className={insp}>
      <div className={head}>
        <span className={title}>CLIP</span>
        {clip && <span className={clipTag}>{clip.src}·{clip.dst}–{clip.dst + clip.srcOut - clip.srcIn}</span>}
      </div>
      {!clip ? (
        <div className={empty}>NO CLIP</div>
      ) : (
        groups.map(([g, rows]) => (
          <div key={g} className={group}>
            <span className={title}>{g}</span>
            {rows.map((r) => {
              const v = clip.fx[r.prop]
              const keys = r.anim ? clip.keys[r.anim] : undefined
              const keyed = !!keys?.some((k) => k.f === frame)
              return (
                <div key={r.prop} className={row} title={r.label}>
                  <BenchSlider
                    min={r.min} max={r.max} step={r.step} value={v}
                    onValueChange={(nv) => onFx({ [r.prop]: nv })}
                    aria-label={r.label}
                  />
                  <span className={val}>{r.fmt ? r.fmt(v) : v.toFixed(2)}</span>
                  {r.anim ? (
                    <BenchButton
                      variant="chip" className={keyBtn}
                      data-on={keyed}
                      title={keyed ? 'key at frame' : 'add key'}
                      aria-label={`key ${r.label}`}
                      onClick={() => onKey(r.anim!, v)}
                    >
                      ◆
                    </BenchButton>
                  ) : <span />}
                </div>
              )
            })}
          </div>
        ))
      )}
    </div>
  )
}
