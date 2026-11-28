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
import { FX_DEFAULT, type FxState } from './components/Inspector'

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
  gridTemplateRows: 'auto var(--grid-transport) minmax(0,1fr)',
  minHeight: '0', minWidth: '0',
})

export default function App() {
  const [seq, setSeq] = useState('SEQ_0142')
  const [canister, setCanister] = useState<CanisterId>('A_CAM_01')
  const [marks, setMarks] = useState<Marks>({ in: null, out: null })
  const [layer, setLayer] = useState<LayerId>('V1')
  const [pass, setPass] = useState<PassId | null>(null)
  const [appliedPass, setAppliedPass] = useState<PassId | null>(null)
  const [fx, setFx] = useState<FxState>(FX_DEFAULT)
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

  return (
    <div className={root}>
      <TopBar frame={frame} seq={seq} setSeq={setSeq} />
      <Bin canister={canister} setCanister={setCanister} />
      <div className={centerCol}>
        <Monitors frame={frame} canister={canister} marks={marks} fx={fx} />
        <Transport state={transport} dispatch={dispatch} onMark={setMark} onGoto={onGoto} />
        <Table
          ref={tableRef}
          marks={marks}
          layer={layer}
          onLayer={onLayer}
          appliedPass={appliedPass}
          canister={canister}
          gain={fx.gain}
          transport={transport}
          frame={frame}
          onFrame={onFrame}
        />
      </div>
      <Lab marks={marks} layer={layer} pass={pass} setPass={onPass} applied={appliedPass} fx={fx} setFx={setFx} />
      <StatusBar razor={transport.razor} playing={transport.playing} marks={marks} layer={layer} />
    </div>
  )
}
