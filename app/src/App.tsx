import { useCallback, useRef, useState } from 'react'
import { css } from '../styled-system/css'
import { parseTc, type Marks, type LayerId, type CanisterId, type PassId } from './lib/film'
import TopBar from './components/TopBar'
import Bin from './components/Bin'
import Monitors from './components/Monitors'
import Transport, { type TransportState, type TransportAction } from './components/Transport'
import Table, { type TableHandle } from './components/Table'
import Lab from './components/Lab'
import StatusBar from './components/StatusBar'
import { SEQ_V1, uid, splitClip, clipAt, type Clip, type AnimProp } from './lib/model'

const root = css({
  position: 'absolute', inset: '0',
  display: 'grid',
  gridTemplateColumns: 'var(--grid-rail-left) minmax(0,1fr) var(--grid-rail-right)',
  gridTemplateRows: 'var(--grid-topbar) minmax(0,1fr) var(--grid-statusbar)',
  gridTemplateAreas: '"top top top" "bin center lab" "status status status"',
  background: 'var(--colors-bg-app)',
  color: 'var(--colors-fg-primary)',
})
const centerCol = css({
  gridArea: 'center',
  display: 'grid',
  gridTemplateAreas: '"view" "transport" "table"',
  gridTemplateRows: 'minmax(0,1fr) var(--grid-transport) minmax(0,1fr)',
  minHeight: '0', minWidth: '0',
})

export default function App() {
  const [seq, setSeq] = useState('SEQ_0142')
  const [canister, setCanister] = useState<CanisterId>('A_CAM_01')
  const [marks, setMarks] = useState<Marks>({ in: null, out: null })
  const [layer, setLayer] = useState<LayerId>('V1')
  const [pass, setPass] = useState<PassId | null>(null)
  const [appliedPass, setAppliedPass] = useState<PassId | null>(null)
  const [clips, setClips] = useState<Clip[]>(SEQ_V1)
  const [selId, setSelId] = useState<string | null>('v1a')
  const [frame, setFrame] = useState(37)
  const [transport, setTransport] = useState<TransportState>({ playing: false, dir: 1, speed: 0, razor: false })
  const tableRef = useRef<TableHandle | null>(null)
  const frameRef = useRef(37)

  const onFrame = useCallback((i: number) => { frameRef.current = i; setFrame(i) }, [])

  const dispatch = useCallback((a: TransportAction) => {
    setTransport((t) => {
      switch (a.type) {
        case 'togglePlay':
          return t.playing ? { ...t, playing: false } : { ...t, playing: true, dir: 1, speed: t.speed || 1 }
        case 'j': return t.playing ? { ...t, dir: -1, speed: 2 } : { ...t, playing: true, dir: -1, speed: 2 }
        case 'k': return { ...t, playing: false }
        case 'l': return { ...t, playing: true, dir: 1, speed: 2 }
        case 'razor': return { ...t, razor: !t.razor }
        default: return t
      }
    })
  }, [])

  const setMark = useCallback((which: 'in' | 'out') => {
    const i = transport.playing ? (tableRef.current?.frameAtGate() ?? frameRef.current) : frameRef.current
    setMarks((m) => ({ ...m, [which]: i }))
  }, [transport.playing])

  const onGoto = useCallback((input: string) => {
    const i = parseTc(input)
    if (i != null) { tableRef.current?.scrollToFrame(i); onFrame(i) }
  }, [onFrame])

  const onLayer = useCallback((l: LayerId) => setLayer(l), [])
  const onPass = useCallback((p: PassId | null) => {
    setPass(p)
    if (p) setAppliedPass(p)
  }, [])

  // ---- clip editing ops ----
  const selClip = clips.find((c) => c.id === selId) ?? clipAt(clips, frame) ?? null

  const patchClip = useCallback((id: string, fn: (c: Clip) => Clip) => {
    setClips((cs) => cs.map((c) => (c.id === id ? fn(c) : c)))
  }, [])

  const onClipFx = useCallback((patch: Partial<Clip['fx']>) => {
    if (!selClip) return
    patchClip(selClip.id, (c) => ({ ...c, fx: { ...c.fx, ...patch } }))
  }, [selClip, patchClip])

  const onClipKey = useCallback((prop: AnimProp, v: number) => {
    if (!selClip) return
    patchClip(selClip.id, (c) => {
      const cur = (c.keys[prop] ?? []).filter((k) => k.f !== frame)
      return { ...c, keys: { ...c.keys, [prop]: [...cur, { f: frame, v }].sort((x, y) => x.f - y.f) } }
    })
  }, [selClip, patchClip, frame])

  const onRazorAt = useCallback((f: number) => {
    setClips((cs) => {
      const c = clipAt(cs, f)
      if (!c) return cs
      const parts = splitClip(c, f, uid)
      if (!parts) return cs
      const [before, after] = parts
      setSelId(after.id)
      return [...cs.filter((x) => x.id !== c.id), before, after].sort((x, y) => x.dst - y.dst)
    })
  }, [])

  return (
    <div className={root}>
      <TopBar frame={frame} seq={seq} setSeq={setSeq} />
      <Bin canister={canister} setCanister={setCanister} />
      <div className={centerCol}>
        <Monitors frame={frame} canister={canister} clips={clips} selId={selId} />
        <Transport state={transport} dispatch={dispatch} onMark={setMark} onGoto={onGoto} />
        <Table
          ref={tableRef}
          marks={marks}
          layer={layer}
          onLayer={onLayer}
          appliedPass={appliedPass}
          clips={clips}
          selId={selId}
          onSelectClip={setSelId}
          onRazorAt={onRazorAt}
          transport={transport}
          frame={frame}
          onFrame={onFrame}
        />
      </div>
      <Lab marks={marks} layer={layer} pass={pass} setPass={onPass} applied={appliedPass}
        clip={selClip} frame={frame} onFx={onClipFx} onKey={onClipKey} />
      <StatusBar razor={transport.razor} playing={transport.playing} marks={marks} layer={layer} />
    </div>
  )
}
