// Model A (non-fragmented): shared identity/reference across TWO worlds —
// an edit world (sequences/tracks/clips/audio routing) and a comp world
// (comps/layers/params/variables/channels). Nest is the only sanctioned
// bridge; every cross-world meaning must be carried by an explicit bridge
// rule. The point of this implementation is to make the bridge inventory
// concrete: each rule below is a place where model B needs none.
import {
  VFPS, AFPS, SEQ, CUT_916, TRACKS, CLIPS, COMPS, OUTER_COMP,
  OUTER_INST, BRAND, BINDINGS, INSTANCE_OVERRIDES, AUDIO_CHAIN, VIEWS,
  CHANNELS,
} from "./fixture.mts";

/* ================= edit world ================= */

interface EClip {
  id: string; track: string; kind: "media" | "nest" | "adjustment";
  compId?: string; sourceIn: number; seqStart: number; seqDur: number; speed: number;
}
interface ETrack { id: string; kind: string; order: number; devices: string[]; sends: { target: string; amount: number }[] }

/* ================= comp world ================= */

interface CNode {
  id: string; kind: string;                    // comp|layer|null|shape|text|av|instance|collection|channel|group
  compId?: string;                             // containing comp (layers/channels/instances)
  parentId?: string;
  matte?: { sourceId: string; mode: string };
  paramIds: string[];
  instOf?: string;                             // comp definition id (instance layers)
  extent?: { start: number; dur: number; localIn: number; speed: number }; // parent-comp local placement
  params: Record<string, unknown>;
  state: Record<string, unknown>;
}

export class ModelA {
  name = "A:two-world+bridges";
  worlds = 2;

  // bridge rule inventory — each entry is a cross-world invariant that
  // must be maintained by convention + code, not by structure
  bridgeRules: string[] = [
    "B-time: clip.extent <-> nest instance local mapping (per boundary, per direction)",
    "B-id: shared node id resolves selection/params across worlds",
    "B-param: variable bindings + instance overrides reach comp-world params",
    "B-state: shared playhead/selection mirrored into both worlds",
    "B-audio: comp-world AV audio sample clock <-> edit-world track frames",
    "B-cycle: reference validation over the UNION of both worlds' edges",
  ];
  unsupported: string[] = [];

  edit = {
    sequences: new Map<string, { id: string; fps: number; frames: number }>(),
    tracks: new Map<string, ETrack>(),
    clips: new Map<string, EClip>(),
    folders: new Map<string, string[]>(),       // folderId -> member ids (edit-world project tree)
    automation: new Map<string, { t: number; v: number }[]>(),
    playhead: 0, selection: "",
  };
  comp = {
    comps: new Map<string, { id: string; fps: number; frames: number }>(),
    nodes: new Map<string, CNode>(),
    collections: new Map<string, { mode: string; modes: Record<string, Record<string, unknown>> }>(),
    overrides: new Map<string, Record<string, unknown>>(), // "<clipOrInstId>:<paramId>" -> values
    playhead: 0, selection: "",
  };
  views = new Map<string, { zoom: number; scroll: number }>(VIEWS.map((v) => [v, { zoom: 1, scroll: 0 }]));

  /* ---------- construction ---------- */

  build() {
    const { edit: E, comp: C } = this;
    E.sequences.set(SEQ.id, { id: SEQ.id, fps: SEQ.fps, frames: SEQ.frames });
    E.sequences.set(CUT_916.id, { id: CUT_916.id, fps: CUT_916.fps, frames: CUT_916.frames });
    for (const t of TRACKS) {
      E.tracks.set(t.id, {
        id: t.id, kind: t.kind, order: t.order,
        devices: t.id === "tr:A1" ? [...AUDIO_CHAIN.devices] : t.id === "tr:A4" ? [...AUDIO_CHAIN.returnDevices] : [],
        sends: t.id === "tr:A1" ? AUDIO_CHAIN.sends.map((s) => ({ ...s })) : [],
      });
    }
    for (const c of CLIPS) {
      E.clips.set(c.id, {
        id: c.id, track: c.track, kind: c.kind, compId: c.compId,
        sourceIn: c.sourceIn, seqStart: c.seqStart, seqDur: c.seqDur, speed: c.speed ?? 1,
      });
    }
    // folders in edit world reference comp-world defs by shared id (B-id)
    E.folders.set("folder:Comps", [COMPS["comp:Hero_Title_12s"].id, COMPS["comp:LowerThird_Brand"].id, COMPS["comp:EndCard_4s"].id, OUTER_COMP.id]);
    E.folders.set("folder:Sequences", [SEQ.id, CUT_916.id]);

    for (const [cid, comp] of Object.entries(COMPS)) {
      C.comps.set(cid, { id: cid, fps: comp.fps, frames: comp.frames });
      for (const l of comp.layers) {
        C.nodes.set(l.id, {
          id: l.id, kind: l.kind, compId: cid, parentId: l.parentId,
          matte: l.matte, paramIds: l.paramIds, params: {}, state: {},
        });
      }
    }
    C.comps.set(OUTER_COMP.id, { id: OUTER_COMP.id, fps: OUTER_COMP.fps, frames: OUTER_COMP.frames });
    // comp-world instance layer: hero nested inside Outer (F5 second boundary)
    C.nodes.set(OUTER_INST.id, {
      id: OUTER_INST.id, kind: "instance", compId: OUTER_COMP.id, instOf: OUTER_INST.compId,
      extent: { start: OUTER_INST.seqStart, dur: OUTER_INST.seqDur, localIn: 0, speed: 1 },
      paramIds: [], params: {}, state: {},
    });
    // keyframable channels live in comp world
    for (const ch of CHANNELS) {
      C.nodes.set(ch.id, {
        id: ch.id, kind: "channel", compId: ch.comp, paramIds: [],
        params: { points: ch.keys.map((k) => ({ ...k })) }, state: { owner: ch.owner },
      });
    }

    C.collections.set(BRAND.collection, { mode: "JP", modes: BRAND.modes as never });
    for (const [key, val] of Object.entries(INSTANCE_OVERRIDES)) {
      C.overrides.set(key, val);
    }
    E.automation.set(AUDIO_CHAIN.automation.target, AUDIO_CHAIN.automation.points);
  }

  /* ---------- B-time: per-boundary mapping, both directions ---------- */

  // instance path: ids are EITHER edit clip ids (Master nests) or comp-world
  // instance node ids (nests inside comps). Each hop converts in the
  // parent context of that representation — B-time must be applied once
  // per boundary per direction.
  seqToLocal(seqFrame: number, instPath: string[]): number | null {
    let f = seqFrame;
    for (const instId of instPath) {
      const clip = this.edit.clips.get(instId);
      if (clip) { f = clip.sourceIn + (f - clip.seqStart) / clip.speed; continue; }
      const n = this.comp.nodes.get(instId);
      if (n?.extent) { f = n.extent.localIn + (f - n.extent.start) / n.extent.speed; continue; }
      return null;
    }
    return f;
  }
  localToSeq(localFrame: number, instPath: string[]): number | null {
    let f = localFrame;
    for (let i = instPath.length - 1; i >= 0; i--) {
      const instId = instPath[i];
      const clip = this.edit.clips.get(instId);
      if (clip) { f = clip.seqStart + (f - clip.sourceIn) * clip.speed; continue; }
      const n = this.comp.nodes.get(instId);
      if (n?.extent) { f = n.extent.start + (f - n.extent.localIn) * n.extent.speed; continue; }
      return null;
    }
    return f;
  }

  /* ---------- views ---------- */

  editView(seqId: string) {
    void seqId;
    return [...this.edit.tracks.values()].map((t) => ({
      track: t.id,
      clips: [...this.edit.clips.values()].filter((c) => c.track === t.id)
        .map((c) => ({ id: c.id, start: c.seqStart, dur: c.seqDur })),
    }));
  }
  compView(compId: string) {
    return [...this.comp.nodes.values()].filter((n) => n.compId === compId);
  }
  signalView() {
    // edit world owns routing natively (track devices/sends/returns)
    return [...this.edit.tracks.values()].flatMap((t) => [
      ...t.devices.map((d) => ({ from: t.id, to: d })),
      ...t.sends.map((s) => ({ from: t.id, to: s.target })),
    ]);
  }
  varView() {
    return [...this.comp.collections.entries()].map(([id, c]) => ({ id, mode: c.mode }));
  }

  /* ---------- evaluation ---------- */

  evalParam(paramId: string, layerId: string, instanceClipId?: string, mode?: string): unknown {
    const col = this.comp.collections.get(BRAND.collection)!;
    const m = mode ?? col.mode;
    const vals = col.modes[m] as Record<string, unknown>;
    const b = BINDINGS[paramId];
    if (instanceClipId) {
      const ov = this.comp.overrides.get(`${instanceClipId}:${paramId}`);
      if (ov) {
        const key = b?.key ?? paramId;
        if (key in ov) return ov[key];
      }
    }
    if (!b) return this.comp.nodes.get(layerId)?.params[paramId];
    const v = vals[b.key];
    if (v === undefined) return { invalid: `unresolved:${paramId}` };
    return v;
  }
  evalText(layerId: string, instanceClipId?: string, mode?: string): unknown {
    const n = this.comp.nodes.get(layerId);
    const out: Record<string, unknown> = {};
    for (const pid of n?.paramIds ?? []) out[pid] = this.evalParam(pid, layerId, instanceClipId, mode);
    return out;
  }
  evalEnvelope(points: { t: number; v: number }[], tSec: number): number {
    const pts = points.slice().sort((a, b) => a.t - b.t);
    if (!pts.length) return 0;
    if (tSec <= pts[0].t) return pts[0].v;
    for (let i = 1; i < pts.length; i++) {
      if (tSec <= pts[i].t) {
        const [a, b] = [pts[i - 1], pts[i]];
        return a.v + ((b.v - a.v) * (tSec - a.t)) / (b.t - a.t);
      }
    }
    return pts[pts.length - 1].v;
  }
  evalChannel(channelId: string, compLocalSec: number): number {
    const n = this.comp.nodes.get(channelId);
    return this.evalEnvelope((n?.params.points as { t: number; v: number }[]) ?? [], compLocalSec);
  }
  evalAutomation(target: string, tSec: number): number {
    const pts = this.edit.automation.get(target) ?? [];
    return this.evalEnvelope(pts, tSec);
  }
  signalPath(clipId: string): string[] {
    const clip = this.edit.clips.get(clipId)!;
    const track = this.edit.tracks.get(clip.track)!;
    const path = [clipId, ...track.devices];
    for (const s of track.sends) {
      path.push(`${s.target}(send)`);
      const rt = this.edit.tracks.get(s.target);
      if (rt) path.push(...rt.devices, "master:out");
    }
    if (track.devices.length || track.sends.length) path.push("master:out");
    return [...new Set(path)];
  }

  /* ---------- shared vs view-local state (B-state bridge) ---------- */

  setPlayhead(viewId: string, t: number) {
    this.edit.playhead = t; this.comp.playhead = t;   // mirrored into both worlds
    void viewId;
  }
  playhead() { return this.edit.playhead; }
  setSelection(id: string) {
    this.edit.selection = id; this.comp.selection = id; // B-id: one id space
  }
  selection() { return this.edit.selection; }
  setZoom(viewId: string, z: number) { this.views.get(viewId)!.zoom = z; }
  zoom(viewId: string) { return this.views.get(viewId)!.zoom; }

  /* ---------- operations ---------- */

  trimHead(clipId: string, frames: number) {
    const c = this.edit.clips.get(clipId)!;
    c.seqStart += frames; c.seqDur -= frames; c.sourceIn += frames * c.speed;
  }
  setMode(mode: string) { this.comp.collections.get(BRAND.collection)!.mode = mode; }
  override(clipId: string, paramId: string, values: Record<string, unknown>) {
    const cur = this.comp.overrides.get(`${clipId}:${paramId}`) ?? {};
    this.comp.overrides.set(`${clipId}:${paramId}`, { ...cur, ...values });
  }
  parent(layerId: string, parentId: string) {
    this.comp.nodes.get(layerId)!.parentId = parentId;
  }
  group(members: string[]) {
    const gid = `grp:${members.join("+")}`;
    this.comp.nodes.set(gid, { id: gid, kind: "group", paramIds: [], params: {}, state: { members } });
  }
  folderMove(nodeId: string, folderId: string) {
    for (const [fid, members] of this.edit.folders) {
      this.edit.folders.set(fid, members.filter((m) => m !== nodeId));
    }
    const f = this.edit.folders.get(folderId);
    if (f) f.push(nodeId);
  }
  nestRange(compId: string, layerIds: string[], clipId: string) {
    this.comp.comps.set(compId, { id: compId, fps: VFPS, frames: 288 });
    const clip = this.edit.clips.get(clipId)!;
    for (const l of layerIds) this.comp.nodes.get(l)!.compId = compId;
    clip.kind = "nest"; clip.compId = compId;
  }
  writeKey(nodeId: string, tSec: number, value: number) {
    const n = this.comp.nodes.get(nodeId);
    if (n) {
      let pts = n.params.points as { t: number; v: number }[] | undefined;
      if (!pts) { pts = []; n.params.points = pts; }
      pts.push({ t: tSec, v: value });
      return;
    }
    const pts = this.edit.automation.get(nodeId) ?? [];
    pts.push({ t: tSec, v: value });
    this.edit.automation.set(nodeId, pts);
  }
  toggleLink(channelId: string) {
    const n = this.comp.nodes.get(channelId);
    if (n) n.state.linked = !n.state.linked;         // B03b: state only
  }
  channelValue(channelId: string): unknown {
    return this.comp.nodes.get(channelId)?.params.v;   // evaluation ignores link state
  }

  /* ---------- audio timebase ---------- */

  // Audio clips keep a sample clock at AFPS — this is the surface the
  // B-audio bridge rule must preserve. Frame quantisation must never be
  // applied to the returned span. Returns null for non-audio clips.
  audioSpanSamples(clipId: string): { samples: number; fps: number } | null {
    const c = this.edit.clips.get(clipId);
    if (!c) return null;
    if (this.edit.tracks.get(c.track)?.kind !== "audio") return null;
    return { samples: Math.round((c.seqDur / VFPS) * AFPS), fps: AFPS };
  }

  /* ---------- test/introspection helpers ---------- */

  getNode(id: string) { return this.comp.nodes.get(id) ?? this.edit.clips.get(id); }
  addMatte(sourceId: string, targetId: string, mode = "luma") {
    this.comp.nodes.get(targetId)!.matte = { sourceId, mode };
  }
  addInstanceInComp(instId: string, parentCompId: string, targetCompId: string) {
    this.comp.nodes.set(instId, {
      id: instId, kind: "instance", compId: parentCompId, instOf: targetCompId,
      extent: { start: 0, dur: 96, localIn: 0, speed: 1 },
      paramIds: [], params: {}, state: {},
    });
  }
  addChannel(id: string, v: number, linked: boolean) {
    this.comp.nodes.set(id, {
      id, kind: "channel", paramIds: [], params: { v }, state: { linked },
    });
  }

  /* ---------- validation: must cover BOTH worlds (B-cycle) ---------- */

  validate(): string[] {
    const errs: string[] = [];
    for (const c of this.edit.clips.values()) {
      if (c.kind === "nest" && c.compId && !this.comp.comps.has(c.compId)) {
        errs.push(`edit clip ${c.id} references missing comp ${c.compId}`);
      }
    }
    for (const n of this.comp.nodes.values()) {
      if (n.instOf && !this.comp.comps.has(n.instOf)) errs.push(`instance ${n.id} -> missing comp ${n.instOf}`);
      if (n.parentId && !this.comp.nodes.has(n.parentId)) errs.push(`parent ${n.id} -> missing ${n.parentId}`);
      if (n.matte && !this.comp.nodes.has(n.matte.sourceId)) errs.push(`matte ${n.id} -> missing ${n.matte.sourceId}`);
    }
    // cycle check over comp-world containment+instance+parent+matte edges
    // PLUS edit-world clip->comp instanceOf edges (B-cycle union)
    const adj = new Map<string, string[]>();
    const link = (a: string, b: string) => {
      const l = adj.get(a) ?? [];
      l.push(b);
      adj.set(a, l);
    };
    for (const n of this.comp.nodes.values()) {
      if (n.compId && n.kind !== "channel") link(n.compId, n.id);   // containment
      if (n.instOf) link(n.id, n.instOf);                            // instanceOf
      if (n.parentId) link(n.id, n.parentId);
      if (n.matte) link(n.matte.sourceId, n.id);
    }
    for (const c of this.edit.clips.values()) if (c.compId) link(c.id, c.compId);
    const color = new Map<string, number>();
    const dfs = (u: string): boolean => {
      color.set(u, 1);
      for (const v of adj.get(u) ?? []) {
        if (color.get(v) === 1) return true;
        if (!color.get(v) && dfs(v)) return true;
      }
      color.set(u, 2);
      return false;
    };
    for (const id of [...this.comp.nodes.keys(), ...this.edit.clips.keys()]) {
      if (!color.get(id) && dfs(id)) { errs.push(`cross-world reference cycle reachable from ${id}`); break; }
    }
    return errs;
  }
}
