// Model B: single object graph + capability roles + typed reference edges
// + view projections (meaning-model.md 案B). Every production object is a
// node with a stable id, optional time extent and parameters; relations
// are typed edges; edit/comp/signal/value surfaces are projections.
import {
  VFPS, AFPS, SEQ, CUT_916, TRACKS, CLIPS, COMPS, OUTER_COMP,
  OUTER_INST, BRAND, BINDINGS, INSTANCE_OVERRIDES, AUDIO_CHAIN, VIEWS,
  CHANNELS,
} from "./fixture.mts";

export interface BNode {
  id: string;
  roles: string[];                 // capability roles, not a class
  kind: string;                    // asset|sequence|comp|instance|track|layer|null|device|return|variable|collection|master|channel
  extent?: {                       // timeline-bearing nodes only
    parentId: string;              // container node (sequence track or comp)
    start: number;                 // frames in parent context
    dur: number;
    localIn: number;               // local frame shown at `start`
    speed: number;
    fps: number;
  };
  params: Record<string, unknown>;
  state: Record<string, unknown>;
}

export type BEdgeType =
  | "containment"   // comp def -> layer/instance ; sequence -> track ; track -> clip
  | "instanceOf"    // instance node -> comp definition
  | "parent"        // transform inheritance
  | "group"         // edit unit
  | "folder"        // asset organisation (no time/transform semantics)
  | "matte"         // luma/alpha matte reference
  | "bind"          // variable binding (scope: definition|instance)
  | "route"         // signal routing
  | "send"          // bus send
  | "automation";   // envelope target

export interface BEdge {
  type: BEdgeType;
  from: string;
  to: string;
  scope?: "definition" | "instance";
  meta?: Record<string, unknown>;
}

export interface ViewState { zoom: number; scroll: number }

export class ModelB {
  name = "B:single-graph";
  nodes = new Map<string, BNode>();
  edges: BEdge[] = [];
  // shared project state vs view-local state (F7 / UP-08)
  shared = { playhead: 0, selection: "" as string };
  views = new Map<string, ViewState>(VIEWS.map((v) => [v, { zoom: 1, scroll: 0 }]));
  // mechanism inventory for the comparison report
  bridgeRules: string[] = [];
  unsupported: string[] = [];

  node(id: string, roles: string[], kind: string, init: Partial<BNode> = {}): BNode {
    if (this.nodes.has(id)) throw new Error(`duplicate node ${id}`);
    const n: BNode = { id, roles, kind, params: {}, state: {}, ...init };
    this.nodes.set(id, n);
    return n;
  }
  edge(type: BEdgeType, from: string, to: string, meta?: BEdge["meta"], scope?: BEdge["scope"]) {
    this.edges.push({ type, from, to, meta, scope });
  }
  out(id: string, type?: BEdgeType) {
    return this.edges.filter((e) => e.from === id && (!type || e.type === type));
  }

  /* ---------- construction from fixture ---------- */

  build() {
    this.node(SEQ.id, ["container", "sequence"], "sequence", { state: { fps: SEQ.fps, frames: SEQ.frames } });
    this.node(CUT_916.id, ["container", "sequence"], "sequence", { state: { fps: CUT_916.fps, frames: CUT_916.frames } });
    for (const t of TRACKS) {
      const kind = t.kind === "return" ? "return" : t.kind === "audio" || t.kind === "bus" ? "track" : "track";
      this.node(t.id, ["order", "track", t.kind], kind, { state: { kind: t.kind, order: t.order } });
      this.edge("containment", SEQ.id, t.id);
    }
    for (const c of CLIPS) {
      const isNest = c.kind === "nest";
      this.node(c.id, isNest ? ["clip", "instance"] : ["clip"], isNest ? "instance" : "clip", {
        extent: {
          parentId: c.track, start: c.seqStart, dur: c.seqDur,
          localIn: c.sourceIn, speed: c.speed ?? 1, fps: VFPS,
        },
        state: { media: c.id },
      });
      this.edge("containment", c.track, c.id);
      if (isNest && c.compId) this.edge("instanceOf", c.id, c.compId);
    }
    for (const [cid, comp] of Object.entries(COMPS)) {
      this.node(cid, ["container", "comp"], "comp", { state: { fps: comp.fps, frames: comp.frames } });
      for (const l of comp.layers) {
        const roles = ["layer"];
        if (l.kind === "null") roles.push("rig");
        if (l.kind === "av") roles.push("audiovisual");
        this.node(l.id, roles, l.kind === "null" ? "null" : l.kind, { state: { compId: cid, paramIds: l.paramIds } });
        this.edge("containment", cid, l.id);
        if (l.parentId) this.edge("parent", l.id, l.parentId);
        if (l.matte) this.edge("matte", l.matte.sourceId, l.id, { mode: l.matte.mode });
      }
    }
    // outer comp + nested instance (F5 double nesting)
    this.node(OUTER_COMP.id, ["container", "comp"], "comp", { state: { fps: OUTER_COMP.fps, frames: OUTER_COMP.frames } });
    this.node(OUTER_INST.id, ["clip", "instance"], "instance", {
      extent: { parentId: OUTER_COMP.id, start: OUTER_INST.seqStart, dur: OUTER_INST.seqDur, localIn: 0, speed: 1, fps: VFPS },
    });
    this.edge("containment", OUTER_COMP.id, OUTER_INST.id);
    this.edge("instanceOf", OUTER_INST.id, COMPS["comp:Hero_Title_12s"].id);

    // keyframable channels (F5)
    for (const ch of CHANNELS) {
      this.node(ch.id, ["channel"], "channel", {
        state: { compId: ch.comp, owner: ch.owner },
        params: { points: ch.keys.map((k) => ({ ...k })) },
      });
      this.edge("containment", ch.comp, ch.id);
    }

    // variables: collection node + mode state; bindings as edges
    this.node(BRAND.collection, ["value", "collection"], "collection", {
      state: { mode: "JP", modes: BRAND.modes },
    });
    for (const [paramId, b] of Object.entries(BINDINGS)) {
      for (const comp of Object.values(COMPS)) {
        for (const l of comp.layers) {
          if (l.paramIds.includes(paramId)) {
            this.edge("bind", BRAND.collection, l.id, { key: b.key, paramId }, "definition");
          }
        }
      }
    }
    // instance overrides as instance-scope bind edges carrying literal values
    for (const [key, val] of Object.entries(INSTANCE_OVERRIDES)) {
      const parts = key.split(":");
      const instId = parts.slice(0, 2).join(":");       // "inst:lt2"
      const paramId = parts.slice(2).join(":");        // "p:accent"
      this.edge("bind", BRAND.collection, instId, { paramId, override: val }, "instance");
    }

    // audio: clip insert devices, send to return, return devices, automation, master
    for (const d of ["fx:eq_3band", "fx:compressor", "fx:reverb"]) this.node(d, ["device"], "device");
    for (const d of AUDIO_CHAIN.devices) this.edge("route", AUDIO_CHAIN.clip, d);
    for (const d of AUDIO_CHAIN.returnDevices) this.edge("route", "tr:A4", d);
    for (const s of AUDIO_CHAIN.sends) this.edge("send", AUDIO_CHAIN.clip, s.target, { amount: s.amount });
    this.node("auto:A4vol", ["envelope"], "automation", {
      params: { target: AUDIO_CHAIN.automation.target, points: AUDIO_CHAIN.automation.points },
    });
    this.node("master:out", ["master"], "master");
    this.edge("route", "tr:A4", "master:out");
    this.edge("route", "clip:vo", "master:out");

    // asset folders (F4): organisational containment only
    this.node("folder:Comps", ["folder"], "folder");
    this.node("folder:Sequences", ["folder"], "folder");
    for (const cid of Object.keys(COMPS)) this.edge("folder", "folder:Comps", cid);
    this.edge("folder", "folder:Comps", OUTER_COMP.id);
    this.edge("folder", "folder:Sequences", SEQ.id);
    this.edge("folder", "folder:Sequences", CUT_916.id);
  }

  /* ---------- time mapping: ONE rule — extent chain ---------- */

  // Walk an instance path from a sequence frame down to a comp-local
  // frame. instPath entries are instance node ids ordered outermost-first;
  // each hop applies that instance's extent in its own parent context.
  seqToLocal(seqFrame: number, instPath: string[]): number | null {
    let f = seqFrame;
    for (const instId of instPath) {
      const n = this.nodes.get(instId);
      if (!n?.extent) return null;
      f = n.extent.localIn + (f - n.extent.start) / n.extent.speed;
    }
    return f;
  }
  localToSeq(localFrame: number, instPath: string[]): number | null {
    let f = localFrame;
    for (let i = instPath.length - 1; i >= 0; i--) {
      const n = this.nodes.get(instPath[i]);
      if (!n?.extent) return null;
      f = n.extent.start + (f - n.extent.localIn) * n.extent.speed;
    }
    return f;
  }

  /* ---------- views (projections of the same graph) ---------- */

  editView(seqId: string) {
    return this.edges.filter((e) => e.type === "containment" && e.from === seqId)
      .map((e) => this.nodes.get(e.to)!)
      .filter((n) => n.roles.includes("track"))
      .map((t) => ({
        track: t.id,
        clips: this.edges.filter((e) => e.type === "containment" && e.from === t.id)
          .map((e) => this.nodes.get(e.to)!)
          .filter((n) => n.roles.includes("clip"))
          .map((c) => ({ id: c.id, start: c.extent!.start, dur: c.extent!.dur })),
      }));
  }
  compView(compId: string) {
    return this.edges.filter((e) => e.type === "containment" && e.from === compId)
      .map((e) => this.nodes.get(e.to)!);
  }
  signalView() {
    return [
      ...this.edges.filter((e) => ["route", "send"].includes(e.type)),
      ...[...this.nodes.values()].filter((n) => n.kind === "automation")
        .map((n) => ({ type: "automation" as const, from: String(n.params.target), to: n.id })),
    ];
  }
  varView() {
    return this.edges.filter((e) => e.type === "bind");
  }

  /* ---------- evaluation ---------- */

  evalParam(paramId: string, layerId: string, instanceId?: string, mode?: string): unknown {
    const m = mode ?? (this.nodes.get(BRAND.collection)!.state.mode as string);
    const vals = BRAND.modes[m] as Record<string, unknown>;
    if (instanceId) {
      const ov = this.edges.find((e) => e.type === "bind" && e.scope === "instance" &&
        e.from === BRAND.collection && e.to === instanceId && e.meta?.paramId === paramId);
      if (ov?.meta?.override) {
        const o = ov.meta.override as Record<string, unknown>;
        const key = BINDINGS[paramId]?.key ?? paramId;
        if (key in o) return o[key];
      }
    }
    const b = BINDINGS[paramId];
    if (!b) return this.nodes.get(layerId)?.params[paramId];
    const v = vals[b.key];
    if (v === undefined) return { invalid: `unresolved:${paramId}` };  // F3 negative: explicit invalid
    return v;
  }
  evalText(layerId: string, instanceId?: string, mode?: string): unknown {
    const layer = this.nodes.get(layerId);
    const out: Record<string, unknown> = {};
    for (const pid of (layer?.state.paramIds as string[]) ?? []) {
      out[pid] = this.evalParam(pid, layerId, instanceId, mode);
    }
    return out;
  }
  evalEnvelope(points: { t: number; v: number }[], tSec: number): number {
    const pts = points.slice().sort((a, b) => a.t - b.t);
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
    const n = this.nodes.get(channelId);
    return this.evalEnvelope((n?.params.points as { t: number; v: number }[]) ?? [], compLocalSec);
  }
  evalAutomation(target: string, tSec: number): number {
    for (const n of this.nodes.values()) {
      if (n.kind === "automation" && n.params.target === target) {
        return this.evalEnvelope(n.params.points as { t: number; v: number }[], tSec);
      }
    }
    return 0;
  }
  signalPath(clipId: string): string[] {
    const path: string[] = [clipId];
    const trackEdge = this.edges.find((e) => e.type === "containment" && e.to === clipId);
    const trackId = trackEdge?.from ?? clipId;
    for (const e of this.out(trackId)) if (this.nodes.get(e.to)?.kind === "device") path.push(e.to);
    for (const e of this.out(clipId)) {
      if (e.type === "route" && this.nodes.get(e.to)?.kind === "device") path.push(e.to);
      if (e.type === "send") {
        path.push(`${e.to}(send)`);
        for (const r of this.out(e.to)) {
          const k = this.nodes.get(r.to)?.kind;
          if (k === "device" || k === "master") path.push(r.to);
        }
      }
    }
    for (const e of this.out(trackId)) if (this.nodes.get(e.to)?.kind === "master") path.push(e.to);
    return [...new Set(path)];
  }

  /* ---------- operations ---------- */

  trimHead(instanceId: string, frames: number) {
    const n = this.nodes.get(instanceId)!;
    n.extent!.start += frames;
    n.extent!.dur -= frames;
    n.extent!.localIn += frames * n.extent!.speed;
  }
  setMode(mode: string) {
    this.nodes.get(BRAND.collection)!.state.mode = mode;
  }
  override(instanceId: string, paramId: string, values: Record<string, unknown>) {
    const n = this.nodes.get(instanceId)!;
    n.state.overrides = { ...(n.state.overrides as object ?? {}), [paramId]: values };
  }
  parent(layerId: string, parentId: string) { this.edge("parent", layerId, parentId); }
  group(members: string[]) {
    const gid = `grp:${members.join("+")}`;
    this.node(gid, ["group"], "group");
    for (const m of members) this.edge("group", m, gid);
  }
  folderMove(nodeId: string, folderId: string) {
    // re-parent ONLY the folder edge; containment/parent/extent untouched
    this.edges = this.edges.filter((e) => !(e.type === "folder" && e.to === nodeId));
    this.edge("folder", folderId, nodeId);
  }
  nestRange(compId: string, parentContainer: string, trackId: string, seqStart: number, dur: number, layerIds: string[]) {
    const instId = `inst:nest_${compId.split(":")[1]}`;
    this.node(instId, ["clip", "instance"], "instance", {
      extent: { parentId: trackId, start: seqStart, dur, localIn: 0, speed: 1, fps: VFPS },
    });
    this.node(compId, ["container", "comp"], "comp", { state: { fps: VFPS, frames: dur } });
    this.edge("containment", trackId, instId);
    this.edge("instanceOf", instId, compId);
    for (const l of layerIds) {
      this.edges = this.edges.filter((e) => !(e.type === "containment" && e.to === l));
      this.edge("containment", compId, l);
    }
    return instId;
  }
  writeKey(nodeId: string, tSec: number, value: number) {
    const n = this.nodes.get(nodeId);
    if (!n) throw new Error(`no node ${nodeId}`);
    let pts = n.params.points as { t: number; v: number }[] | undefined;
    if (!pts) { pts = []; n.params.points = pts; }
    pts.push({ t: tSec, v: value });
  }
  toggleLink(channelId: string) {
    // B03b: sync toggle flips state.linked only — values/curves/time untouched
    const n = this.nodes.get(channelId) ?? this.node(channelId, ["channel"], "channel");
    n.state.linked = !n.state.linked;
  }
  channelValue(channelId: string): unknown {
    return this.nodes.get(channelId)?.params.v;   // evaluation ignores link state (B03b)
  }

  /* ---------- shared vs view-local state ---------- */

  setPlayhead(viewId: string, t: number) {
    this.shared.playhead = t;                     // project state, not per-view
    void viewId;
  }
  playhead() { return this.shared.playhead; }
  setSelection(id: string) { this.shared.selection = id; }
  selection() { return this.shared.selection; }
  setZoom(viewId: string, z: number) { this.views.get(viewId)!.zoom = z; }
  zoom(viewId: string) { return this.views.get(viewId)!.zoom; }

  /* ---------- audio timebase ---------- */

  // Audio-bearing clips expose their span in samples at AFPS — the same
  // contract model A keeps on the edit world. Audio-ness comes from the
  // containment parent track's role; frame quantisation is not applied.
  audioSpanSamples(clipId: string): { samples: number; fps: number } | null {
    const n = this.nodes.get(clipId);
    if (!n?.extent) return null;
    const parentEdge = this.edges.find((e) => e.type === "containment" && e.to === clipId);
    const track = parentEdge ? this.nodes.get(parentEdge.from) : undefined;
    if (!track || !track.roles.includes("audio")) return null;
    return { samples: Math.round((n.extent.dur / n.extent.fps) * AFPS), fps: AFPS };
  }

  /* ---------- test/introspection helpers ---------- */

  getNode(id: string) { return this.nodes.get(id); }
  addMatte(sourceId: string, targetId: string, mode = "luma") {
    this.edge("matte", sourceId, targetId, { mode });
  }
  addInstanceInComp(instId: string, parentCompId: string, targetCompId: string) {
    this.node(instId, ["clip", "instance"], "instance", {
      extent: { parentId: parentCompId, start: 0, dur: 96, localIn: 0, speed: 1, fps: VFPS },
    });
    this.edge("containment", parentCompId, instId);
    this.edge("instanceOf", instId, targetCompId);
  }
  addChannel(id: string, v: number, linked: boolean) {
    this.node(id, ["channel"], "channel", { params: { v }, state: { linked } });
  }

  /* ---------- validation (single enforcement point) ---------- */

  validate(): string[] {
    const errs: string[] = [];
    const ids = new Set(this.nodes.keys());
    for (const e of this.edges) {
      if (!ids.has(e.from) || !ids.has(e.to)) errs.push(`dangling edge ${e.type} ${e.from}->${e.to}`);
    }
    // cycle check over structural+reference edges (route/send excluded: feedback allowed)
    const cyclic = ["containment", "instanceOf", "parent", "group", "folder", "matte", "bind"];
    const adj = new Map<string, string[]>();
    for (const e of this.edges.filter((x) => cyclic.includes(x.type))) {
      const l = adj.get(e.from) ?? [];
      l.push(e.to);
      adj.set(e.from, l);
    }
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
    for (const id of ids) if (!color.get(id) && dfs(id)) { errs.push(`reference cycle reachable from ${id}`); break; }
    return errs;
  }
}
