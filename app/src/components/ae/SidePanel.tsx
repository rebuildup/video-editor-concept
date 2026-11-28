import { css } from '../../../styled-system/css'
import { Tabs } from '@base-ui-components/react/tabs'
import { tab as tabStyle, tabsList } from '../ui/tabs'
import { COMP_W, COMP_H, FPS, COMP_DUR, chanValue, type AeLayer } from '../../lib/ae'
import { Play, Pause, SkipBack, SkipForward } from 'lucide-react'
import { BenchIcon } from '../ui/icon'
import { BenchButton } from '../ui/button'

const panel = css({
  gridArea: 'side', minHeight: 0, display: 'flex', flexDirection: 'column',
  background: 'var(--colors-bg-raised)',
  borderLeftWidth: '1px', borderLeftStyle: 'solid', borderLeftColor: 'var(--colors-line-default)',
})
const body = css({ flex: 1, overflow: 'auto', padding: 'var(--spacing-2)' })
const fxRow = css({
  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  padding: 'var(--spacing-2) var(--spacing-2)', borderRadius: 'var(--radii-xs)',
  fontFamily: 'var(--fonts-sans)', fontSize: 'var(--font-sizes-body)',
  color: 'var(--colors-fg-secondary)', cursor: 'default',
  '&:hover': { background: 'var(--colors-bg-hover)', color: 'var(--colors-fg-primary)' },
})
const fxVal = css({
  fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-micro)',
  color: 'var(--colors-fg-muted)', fontVariantNumeric: 'tabular-nums',
})
const infoRow = css({
  display: 'flex', justifyContent: 'space-between',
  fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-micro)',
  color: 'var(--colors-fg-muted)', padding: 'var(--spacing-1) var(--spacing-2)',
  '& b': { color: 'var(--colors-fg-primary)', fontWeight: 'var(--font-weights-medium)' },
})
const previewRow = css({
  display: 'flex', gap: 'var(--spacing-1)', padding: 'var(--spacing-2)',
  borderBottomWidth: '1px', borderBottomStyle: 'solid', borderBottomColor: 'var(--colors-line-hairline)',
})
const tcBig = css({
  fontFamily: 'var(--fonts-mono)', fontSize: 'var(--font-sizes-readout)',
  color: 'var(--colors-fg-primary)', fontVariantNumeric: 'tabular-nums',
  display: 'flex', alignItems: 'center', padding: 'var(--spacing-1) var(--spacing-2)',
})

const EFFECTS: { label: string; prop: 'blur' | 'bright'; v: number }[] = [
  { label: 'Gaussian Blur 2', prop: 'blur', v: 2 },
  { label: 'Gaussian Blur 8', prop: 'blur', v: 8 },
  { label: 'Brightness +0.3', prop: 'bright', v: 1.3 },
  { label: 'Brightness −0.3', prop: 'bright', v: 0.7 },
]

export default function SidePanel({ tab, setTab, layers, t, selId, playing, onPlay, onFx }: {
  tab: string; setTab: (t: string) => void
  layers: AeLayer[]; t: number; selId: string | null
  playing: boolean; onPlay: () => void
  onFx: (prop: 'blur' | 'bright', v: number) => void
}) {
  const sel = layers.find((l) => l.id === selId) ?? null
  const tc = `${String(Math.floor(t / FPS / 60)).padStart(2, '0')}:${String(Math.floor(t / FPS) % 60).padStart(2, '0')}:${String(t % FPS).padStart(2, '0')}`
  return (
    <aside className={panel}>
      <Tabs.Root value={tab} onValueChange={(v) => setTab(String(v))}>
        <Tabs.List className={tabsList} style={{ flexDirection: 'row', gap: 'var(--spacing-1)', padding: 'var(--spacing-1) var(--spacing-2)' }}>
          <Tabs.Tab value="effects" className={tabStyle(tab === 'effects')}>Effects</Tabs.Tab>
          <Tabs.Tab value="info" className={tabStyle(tab === 'info')}>Info</Tabs.Tab>
          <Tabs.Tab value="preview" className={tabStyle(tab === 'preview')}>Preview</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="effects" className={body}>
          {EFFECTS.map((e) => (
            <div key={e.label} className={fxRow} onClick={() => sel && onFx(e.prop, e.v)}>
              <span>{e.label}</span>
              <span className={fxVal}>{e.prop === 'blur' ? `${e.v}px` : `×${e.v.toFixed(1)}`}</span>
            </div>
          ))}
        </Tabs.Panel>
        <Tabs.Panel value="info" className={body}>
          <div className={infoRow}><span>COMP</span><b>MAIN</b></div>
          <div className={infoRow}><span>SIZE</span><b>{COMP_W}×{COMP_H}</b></div>
          <div className={infoRow}><span>FPS</span><b>{FPS}</b></div>
          <div className={infoRow}><span>DURATION</span><b>{(COMP_DUR / FPS).toFixed(1)}s</b></div>
          <div className={infoRow}><span>TIME</span><b>{tc}</b></div>
          <div className={infoRow}><span>LAYERS</span><b>{layers.length}</b></div>
          {sel && (<>
            <div className={infoRow} style={{ marginTop: 'var(--spacing-2)', borderTop: '1px solid var(--colors-line-hairline)', paddingTop: 'var(--spacing-2)' }}><span>LAYER</span><b>{sel.name}</b></div>
            <div className={infoRow}><span>POS</span><b>{chanValue(sel.transform.posX, t).toFixed(0)},{chanValue(sel.transform.posY, t).toFixed(0)}</b></div>
            <div className={infoRow}><span>SCALE</span><b>{chanValue(sel.transform.scale, t).toFixed(0)}%</b></div>
            <div className={infoRow}><span>OPACITY</span><b>{chanValue(sel.transform.opacity, t).toFixed(0)}%</b></div>
          </>)}
        </Tabs.Panel>
        <Tabs.Panel value="preview" className={body}>
          <div className={previewRow}>
            <BenchButton variant="chip" title="jump to start" onClick={() => {}}>
              <BenchIcon icon={SkipBack} />
            </BenchButton>
            <BenchButton variant="chip" title={playing ? 'pause' : 'play'} onClick={onPlay}>
              <BenchIcon icon={playing ? Pause : Play} />
            </BenchButton>
            <BenchButton variant="chip" title="jump to end" onClick={() => {}}>
              <BenchIcon icon={SkipForward} />
            </BenchButton>
          </div>
          <div className={tcBig}>{tc}</div>
        </Tabs.Panel>
      </Tabs.Root>
    </aside>
  )
}
