import { useCallback, useEffect, useState } from 'react'
import { css } from '../styled-system/css'
import {
  COMP_DUR, FPS, defaultLayers, chanOf, chanValue, setKey, toggleKey, withChan,
  type AeLayer,
} from './lib/ae'
import MenuBar from './components/ae/MenuBar'
import ProjectPanel from './components/ae/ProjectPanel'
import CompViewer from './components/ae/CompViewer'
import Timeline from './components/ae/Timeline'
import SidePanel from './components/ae/SidePanel'

const root = css({
  position: 'absolute', inset: '0',
  display: 'grid',
  gridTemplateColumns: '260px minmax(0,1fr) 300px',
  gridTemplateRows: '30px minmax(0,1fr) minmax(300px, 44%)',
  gridTemplateAreas: '"menu menu menu" "proj comp side" "proj timeline side"',
  background: 'var(--colors-bg-app)',
  color: 'var(--colors-fg-primary)',
})

export default function App() {
  const [layers, setLayers] = useState<AeLayer[]>(defaultLayers)
  const [t, setT] = useState(37)
  const [playing, setPlaying] = useState(false)
  const [selId, setSelId] = useState<string | null>('L2')
  const [footageSel, setFootageSel] = useState<string | null>(null)
  const [sideTab, setSideTab] = useState('effects')

  // playback: advance CTI at comp fps, loop
  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setT((v) => (v + 1) % COMP_DUR), 1000 / FPS)
    return () => clearInterval(id)
  }, [playing])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') { e.preventDefault(); setPlaying((p) => !p) }
      if (e.code === 'ArrowLeft') setT((v) => Math.max(0, v - (e.shiftKey ? FPS : 1)))
      if (e.code === 'ArrowRight') setT((v) => Math.min(COMP_DUR - 1, v + (e.shiftKey ? FPS : 1)))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const patchLayer = useCallback((id: string, fn: (l: AeLayer) => AeLayer) => {
    setLayers((ls) => ls.map((l) => (l.id === id ? fn(l) : l)))
  }, [])

  // click on keyframe lane at time tt: set key with current value (or update existing)
  const onKeyAt = useCallback((layerId: string, propKey: string, tt: number) => {
    patchLayer(layerId, (l) => {
      const chan = chanOf(l, propKey)
      const v = chanValue(chan, tt)
      return withChan(l, propKey, setKey(chan, tt, Math.round(v * 100) / 100))
    })
  }, [patchLayer])

  const onRemoveKey = useCallback((layerId: string, propKey: string, tt: number) => {
    patchLayer(layerId, (l) => withChan(l, propKey, toggleKey(chanOf(l, propKey), tt, 0)))
  }, [patchLayer])

  const onToggleEnabled = useCallback((id: string) => {
    patchLayer(id, (l) => ({ ...l, enabled: !l.enabled }))
  }, [patchLayer])

  const onFx = useCallback((prop: 'blur' | 'bright', v: number) => {
    if (!selId) return
    patchLayer(selId, (l) => withChan(l, prop, { v, keys: [] }))
  }, [selId, patchLayer])

  return (
    <div className={root}>
      <MenuBar />
      <ProjectPanel sel={footageSel} onSel={setFootageSel} />
      <CompViewer layers={layers} t={t} compName="MAIN" />
      <Timeline
        layers={layers} t={t} setT={setT}
        selId={selId} setSelId={setSelId}
        onKeyAt={onKeyAt} onRemoveKey={onRemoveKey}
        onToggleEnabled={onToggleEnabled}
      />
      <SidePanel
        tab={sideTab} setTab={setSideTab}
        layers={layers} t={t} selId={selId}
        playing={playing} onPlay={() => setPlaying((p) => !p)}
        onFx={onFx}
      />
    </div>
  )
}
