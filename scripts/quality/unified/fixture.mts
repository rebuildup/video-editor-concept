// Shared NOVA Launch Film fixture for the F1-F7 meaning-model contract
// comparison (#459). Subset of docs/concept/unified-production/scenario.md:
// only the entities the contract fixtures touch. All times are frames at
// the owning context's fps unless noted; audio uses samples at 48 kHz.

export const VFPS = 24;          // video fps (Master + comps)
export const AFPS = 48000;       // audio sample rate
export const BPM = 120;          // music tempo -> 0.5 s/beat = 12 frames

export const vframe = (sec: number) => Math.round(sec * VFPS);
export const vsec = (f: number) => f / VFPS;
export const sample = (sec: number) => Math.round(sec * AFPS);

/* ---------- project skeleton ---------- */

export interface ClipDef {
  id: string;
  track: string;
  kind: "media" | "nest" | "adjustment";
  compId?: string;          // nest target
  sourceIn: number;         // source-local frame (media) or comp-local frame (nest)
  seqStart: number;         // parent sequence frame
  seqDur: number;           // frames on the parent timeline
  speed?: number;           // 1 = none
}

export interface TrackDef { id: string; kind: "video" | "audio" | "return" | "bus"; order: number }

export interface CompLayer {
  id: string;
  kind: "text" | "shape" | "null" | "av" | "adjustment";
  parentId?: string;        // transform parent
  matte?: { sourceId: string; mode: "alpha" | "alphaInv" | "luma" | "lumaInv" };
  paramIds: string[];       // bound/owned parameters (filled by models)
}

export const SEQ = {
  id: "seq:Master_90s",
  fps: VFPS,
  frames: 2160,             // 90 s
  w: 3840,
  h: 2160,
};

export const CUT_916 = {
  id: "seq:Cutdown_15s_916",
  fps: VFPS,
  frames: 360,              // 15 s
  w: 1080,
  h: 1920,
};

export const TRACKS: TrackDef[] = [
  { id: "tr:V1", kind: "video", order: 0 },
  { id: "tr:V2", kind: "video", order: 1 },
  { id: "tr:V3", kind: "video", order: 2 },
  { id: "tr:V4", kind: "video", order: 3 },
  { id: "tr:A1", kind: "audio", order: 4 },
  { id: "tr:A2", kind: "audio", order: 5 },
  { id: "tr:A3", kind: "audio", order: 6 },
  { id: "tr:A4", kind: "return", order: 7 },
];

// Master V1: camera clips. O2 nests seq frames 34s..46s (816..1104) into
// Hero_Title_12s, so V1 has a gap there in the final edit; we keep the
// pre-nest rough-cut clips for time-mapping fixtures.
export const CLIPS: ClipDef[] = [
  { id: "clip:hero3", track: "tr:V1", kind: "media", sourceIn: 0, seqStart: 0, seqDur: 816 },
  { id: "clip:crowd", track: "tr:V1", kind: "media", sourceIn: 240, seqStart: 1104, seqDur: 720 },
  { id: "clip:macro", track: "tr:V1", kind: "media", sourceIn: 48, seqStart: 1824, seqDur: 336 },
  // nest instances on V2/V3
  { id: "inst:hero", track: "tr:V2", kind: "nest", compId: "comp:Hero_Title_12s",
    sourceIn: 0, seqStart: 816, seqDur: 288, speed: 1 },
  { id: "inst:lt1", track: "tr:V3", kind: "nest", compId: "comp:LowerThird_Brand",
    sourceIn: 0, seqStart: 500, seqDur: 96, speed: 1 },
  { id: "inst:lt2", track: "tr:V3", kind: "nest", compId: "comp:LowerThird_Brand",
    sourceIn: 0, seqStart: 1500, seqDur: 96, speed: 1 },
  // F5: Outer_24s is itself nested on Master — hero-in-outer is a second boundary
  { id: "inst:outer", track: "tr:V2", kind: "nest", compId: "comp:Outer_24s",
    sourceIn: 0, seqStart: 1200, seqDur: 576, speed: 1 },
  // audio: music on A1 with device chain + send to A4 return; VO on A2
  { id: "clip:music", track: "tr:A1", kind: "media", sourceIn: 0, seqStart: 0, seqDur: 2160, speed: 1 },
  { id: "clip:vo", track: "tr:A2", kind: "media", sourceIn: 4800, seqStart: 700, seqDur: 240, speed: 1 },
];

export const COMPS: Record<string, { id: string; fps: number; frames: number; w: number; h: number; layers: CompLayer[] }> = {
  "comp:Hero_Title_12s": {
    id: "comp:Hero_Title_12s", fps: VFPS, frames: 288, w: 1920, h: 1080,
    layers: [
      { id: "lyr:text_product", kind: "text", parentId: "lyr:null_rig", paramIds: ["p:product_name"] },
      { id: "lyr:text_tagline", kind: "text", parentId: "lyr:null_rig", paramIds: ["p:tagline", "p:accent"] },
      { id: "lyr:shape_wipe", kind: "shape", paramIds: ["p:wipe_pos"] },
      { id: "lyr:cam_null", kind: "null", paramIds: ["p:cam_pos"] },
      { id: "lyr:null_rig", kind: "null", paramIds: ["p:rig_pos"] },
    ],
  },
  "comp:LowerThird_Brand": {
    id: "comp:LowerThird_Brand", fps: VFPS, frames: 96, w: 1920, h: 1080,
    layers: [
      { id: "lyr:lt_name", kind: "text", paramIds: ["p:product_name"] },
      { id: "lyr:lt_rule", kind: "shape", paramIds: ["p:accent"] },
    ],
  },
  "comp:EndCard_4s": {
    id: "comp:EndCard_4s", fps: VFPS, frames: 96, w: 1920, h: 1080,
    layers: [
      { id: "lyr:ec_tagline", kind: "text", paramIds: ["p:tagline"] },
      { id: "lyr:ec_logo", kind: "av", paramIds: [] },
    ],
  },
};

// F5: a nest inside a nest — Outer_Comp contains an instance of Hero.
export const OUTER_COMP = {
  id: "comp:Outer_24s",
  fps: VFPS,
  frames: 576,
  w: 1920,
  h: 1080,
};
export const OUTER_INST = {
  id: "inst:hero_in_outer",
  compId: "comp:Hero_Title_12s",
  seqStart: 240,               // outer-comp local frame where hero starts
  seqDur: 288,
  speed: 1,
};

// Brand variable collection (UP-05 / F3)
export const BRAND = {
  collection: "var:Brand",
  modes: {
    JP: { accent: "#E8FF47", product_name: "NOVA ONE", tagline: "音が、形になる。", endcard_dur: 4 },
    EN: { accent: "#FF5A1F", product_name: "NOVA ONE Pro", tagline: "Sound, made visible.", endcard_dur: 4 },
  } as Record<string, Record<string, string | number>>,
};

// Variable bindings: paramId -> {var, key, override?}
// inst-scoped overrides key on "<instId>:<paramId>"
export const BINDINGS: Record<string, { var: string; key: string; override?: Record<string, string | number> }> = {
  "p:product_name": { var: "var:Brand", key: "product_name" },
  "p:tagline": { var: "var:Brand", key: "tagline" },
  "p:accent": { var: "var:Brand", key: "accent" },
  // deliberately unresolved binding for the negative case (F3)
  "p:broken_ref": { var: "var:Brand", key: "does_not_exist" },
};

// Instance-level override: lt2 shows a different accent than the mode.
export const INSTANCE_OVERRIDES: Record<string, Record<string, string | number>> = {
  "inst:lt2:p:accent": { accent: "#FFFFFF" },
};

// F6: audio signal chain on clip:music (A1) -> devices -> send -> A4 return -> master
export const AUDIO_CHAIN = {
  clip: "clip:music",
  devices: ["fx:eq_3band", "fx:compressor"],   // on the clip/track insert
  sends: [{ target: "tr:A4", amount: 0.35 }],   // pre-fader send to return
  returnDevices: ["fx:reverb"],                // on the return track
  master: "master:out",
  // automation written on the RETURN volume — must not touch the clip
  automation: { target: "tr:A4:volume", points: [{ t: 0.5, v: -6 }, { t: 1.0, v: 0 }] },
};

// F5: keyframable channel inside Hero comp + audio transient at a
// non-frame-aligned sample (subframe must survive sample<->frame mapping)
export const CHANNELS = [
  { id: "chan:wipe_pos", owner: "lyr:shape_wipe", comp: "comp:Hero_Title_12s",
    keys: [{ t: 4.0, v: 0 }, { t: 8.0, v: 100 }] },   // comp-local seconds
];
export const AUDIO_TRANSIENT = { sample: 25000, sec: 25000 / AFPS }; // 0.520833s, between frames 12 and 13

// F7: shared vs view-local state
export const VIEWS = ["view:timeline", "view:comp", "view:mixer", "view:vars"] as const;
