// F1-F7 meaning-contract comparison (issue #459).
// Runs the SAME expectations against model A (two worlds + bridges) and
// model B (single graph + roles + typed edges + projections), then emits a
// machine-readable result for the comparison doc / ADR record.
//
// A check verdict is "pass" when the model satisfies the contract, "fail"
// when it violates it, "unsupported" when the model has no mechanism for it.
//
// Harness vs gate: by default this is a COMPARISON instrument — it always
// exits 0 and records findings for both candidate models. Set
// UNIFIED_CONTRACT_GATE=1 to run it as a regression GATE: non-zero exit on
// any failed verdict. Post-adoption (案B) the gate runs model B only; the
// two-model comparison stays a harness for future model revisions.
import { ModelA } from "./modelA.mts";
import { ModelB } from "./modelB.mts";
import {
  VFPS, AFPS, OUTER_COMP, OUTER_INST, BRAND, AUDIO_CHAIN, AUDIO_TRANSIENT,
} from "./fixture.mts";

interface Verdict { ok: boolean; detail: string }
interface CheckResult { id: string; a: Verdict; b: Verdict }

// Uniform surface both models expose (structurally identical where it matters)
type M = ModelA | ModelB;

const fresh = (): [ModelA, ModelB] => {
  const a = new ModelA(); a.build();
  const b = new ModelB(); b.build();
  return [a, b];
};

const eq = (got: unknown, want: unknown) => JSON.stringify(got) === JSON.stringify(want);
const near = (got: number, want: number, eps = 1e-6) => Math.abs(got - want) < eps;

function run(model: M, fn: (m: M) => Verdict): Verdict {
  try { return fn(model); } catch (e) { return { ok: false, detail: `error: ${(e as Error).message}` }; }
}

/* ================= F1: nest time mapping ================= */

function f1Baseline(m: M): Verdict {
  const got = m.seqToLocal(900, ["inst:hero"]);
  return { ok: got === 84, detail: `seq 900 -> hero local ${got} (want 84)` };
}
function f1TrimStable(m: M): Verdict {
  const before = m.seqToLocal(900, ["inst:hero"]);
  m.trimHead("inst:hero", 4);
  const after = m.seqToLocal(900, ["inst:hero"]);
  const back = m.localToSeq(before!, ["inst:hero"]);
  const ok = before === 84 && after === 84 && back === 900;
  return { ok, detail: `before=${before} after=${after} roundtrip=${back}` };
}
function f1DoubleNest(m: M): Verdict {
  // Master 1540 -> Outer local 340 -> (hero@240) Hero local 100
  const got = m.seqToLocal(1540, ["inst:outer", OUTER_INST.id]);
  const back = m.localToSeq(100, ["inst:outer", OUTER_INST.id]);
  const ok = got === 100 && back === 1540;
  return { ok, detail: `seq 1540 -> hero-in-outer local ${got}, roundtrip ${back}` };
}

/* ================= F2: matte + reference integrity ================= */

// matte reference lookup in each model's own representation:
// A stores it on the target node's matte field; B stores a typed edge.
const matteLink = (m: M, src: string, dst: string): boolean => {
  if (m instanceof ModelB) {
    return m.edges.some((e) => e.type === "matte" && e.from === src && e.to === dst);
  }
  const n = m.getNode(dst) as { matte?: { sourceId: string } } | undefined;
  return n?.matte?.sourceId === src;
};

function f2CrossCompMatte(m: M): Verdict {
  // shape_wipe lives in Hero comp; lt_name lives in LowerThird comp.
  // A cross-comp matte is a legitimate explicit reference — verify it is
  // actually recorded in the model's representation and that validate()
  // stays fully clean, not merely cycle-free.
  m.addMatte("lyr:shape_wipe", "lyr:lt_name");
  const recorded = matteLink(m, "lyr:shape_wipe", "lyr:lt_name");
  const errs = m.validate();
  const ok = recorded && errs.length === 0;
  return { ok, detail: `recorded=${recorded} validate=${errs.length ? errs.join(";") : "clean"}` };
}
function f2MatteDanglingRejected(m: M): Verdict {
  // negative: a matte whose source does not exist must be rejected by
  // validate() — silently accepting dangling references is a violation
  m.addMatte("lyr:ghost_source", "lyr:lt_name");
  const errs = m.validate();
  return { ok: errs.length > 0, detail: errs.length ? errs[0] : "validate() accepted a dangling matte source" };
}
function f2CycleDetected(m: M): Verdict {
  // Put an Outer instance inside Hero => Hero -> inst -> Outer -> hero-in-outer -> Hero
  m.addInstanceInComp("inst:cycle_x", "comp:Hero_Title_12s", OUTER_COMP.id);
  const errs = m.validate();
  const hit = errs.some((e) => e.includes("cycle"));
  return { ok: hit, detail: hit ? errs.find((e) => e.includes("cycle"))! : `validate() missed cycle: ${errs.join(";") || "clean"}` };
}

/* ================= F3: variables / bindings / overrides ================= */

function f3ModeEval(m: M): Verdict {
  const jp = m.evalParam("p:product_name", "lyr:text_product") as string;
  m.setMode("EN");
  const en = m.evalParam("p:product_name", "lyr:text_product") as string;
  const ok = jp === "NOVA ONE" && en === "NOVA ONE Pro";
  return { ok, detail: `JP=${jp} EN=${en}` };
}
function f3InstanceOverride(m: M): Verdict {
  const lt2 = m.evalParam("p:accent", "lyr:lt_rule", "inst:lt2") as string;
  const lt1 = m.evalParam("p:accent", "lyr:lt_rule", "inst:lt1") as string;
  // lt2 override wins over mode value; lt1 falls back to mode value
  const ok = lt2 === "#FFFFFF" && lt1 === (BRAND.modes.JP as Record<string, string>).accent;
  return { ok, detail: `lt2=${lt2} lt1=${lt1} (mode accent=${(BRAND.modes.JP as Record<string, string>).accent})` };
}
function f3UnresolvedInvalid(m: M): Verdict {
  const v = m.evalParam("p:broken_ref", "lyr:text_product");
  const ok = typeof v === "object" && v !== null && "invalid" in (v as object);
  return { ok, detail: `p:broken_ref -> ${JSON.stringify(v)}` };
}
function f3TextEvalFull(m: M): Verdict {
  const out = m.evalText("lyr:text_tagline") as Record<string, unknown>;
  const ok = out["p:tagline"] === "音が、形になる。" && out["p:accent"] === "#E8FF47";
  return { ok, detail: JSON.stringify(out) };
}

/* ================= F4: containment operations ================= */

function f4Parent(m: M): Verdict {
  m.parent("lyr:shape_wipe", "lyr:null_rig");
  const n = m.getNode("lyr:shape_wipe") as { parentId?: string } | undefined;
  // model A exposes parentId; model B exposes a parent edge — check either
  const bEdge = (m as ModelB).edges?.some((e) => e.type === "parent" && e.from === "lyr:shape_wipe" && e.to === "lyr:null_rig");
  const ok = n?.parentId === "lyr:null_rig" || bEdge === true;
  return { ok, detail: `parentId=${n?.parentId} edge=${bEdge}` };
}
function f4Group(m: M): Verdict {
  m.group(["lyr:text_product", "lyr:text_tagline"]);
  const g = m.getNode("grp:lyr:text_product+lyr:text_tagline");
  const ok = !!g;
  return { ok, detail: g ? "group node created" : "no group node" };
}
function f4FolderMoveKeepsSemantics(m: M): Verdict {
  const before = m.seqToLocal(900, ["inst:hero"]);
  const parentBefore = (m.getNode("lyr:shape_wipe") as { parentId?: string })?.parentId;
  m.folderMove("comp:EndCard_4s", "folder:Sequences");
  const after = m.seqToLocal(900, ["inst:hero"]);
  const parentAfter = (m.getNode("lyr:shape_wipe") as { parentId?: string })?.parentId;
  // folder move must not touch extent/parent semantics
  const ok = before === after && parentBefore === parentAfter;
  return { ok, detail: `time ${before}->${after} parent ${parentBefore}->${parentAfter}` };
}
function f4FolderNoParentEdge(m: M): Verdict {
  m.folderMove("comp:EndCard_4s", "folder:Sequences");
  const n = m.getNode("comp:EndCard_4s") as { parentId?: string } | undefined;
  const bEdge = (m as ModelB).edges?.some((e) => e.type === "parent" && e.to === "comp:EndCard_4s");
  const ok = !n?.parentId && !bEdge;
  return { ok, detail: `comp parentId=${n?.parentId} parentEdge=${bEdge}` };
}
function f4NestPreservesIds(m: M): Verdict {
  m.setSelection("lyr:text_tagline");
  if (m instanceof ModelB) {
    m.nestRange("comp:Nested_X", "tr:V1", "tr:V1", 2400, 96, ["lyr:text_tagline"]);
  } else {
    m.nestRange("comp:Nested_X", ["lyr:text_tagline"], "clip:macro");
  }
  const stillThere = !!m.getNode("lyr:text_tagline");
  const selOk = m.selection() === "lyr:text_tagline";
  return { ok: stillThere && selOk, detail: `layer preserved=${stillThere} selection=${m.selection()}` };
}

/* ================= F5: time systems ================= */

function f5NestedMapping(m: M): Verdict {
  const got = m.seqToLocal(1540, ["inst:outer", OUTER_INST.id]);
  const back = m.localToSeq(100, ["inst:outer", OUTER_INST.id]);
  return { ok: got === 100 && back === 1540, detail: `->${got} roundtrip ${back}` };
}
function f5ChannelEvalAcrossBoundary(m: M): Verdict {
  // chan:wipe_pos keys at comp-local 4.0s->0, 8.0s->100.
  // Hero local frame 100 = 4.1667s -> envelope ~4.167
  const localFrame = m.seqToLocal(1540, ["inst:outer", OUTER_INST.id]);
  const localSec = localFrame! / VFPS;
  const v = m.evalChannel("chan:wipe_pos", localSec);
  const want = 100 * (localSec - 4.0) / 4.0;
  return { ok: near(v, want, 0.01), detail: `localSec=${localSec.toFixed(4)} value=${v.toFixed(3)} want~${want.toFixed(3)}` };
}
function f5SubframeAudio(m: M): Verdict {
  // transient at sample 25000 = 0.520833s sits BETWEEN frames 12 and 13.
  // Contract: audio time must stay in samples; frame quantisation loses it.
  // The model must expose the clip's audio span in samples and the
  // transient must land strictly inside it while its frame position
  // stays fractional — exercising the model, not just fixture constants.
  const span = m.audioSpanSamples("clip:music");
  const onSampleGrid = Math.abs(AUDIO_TRANSIENT.sec * AFPS - AUDIO_TRANSIENT.sample) < 1e-6;
  const seqFrame = AUDIO_TRANSIENT.sec * VFPS;
  const subframe = Math.abs(seqFrame - Math.round(seqFrame)) > 1e-9;
  const inside = !!span && span.fps === AFPS
    && AUDIO_TRANSIENT.sample >= 0 && AUDIO_TRANSIENT.sample < span.samples;
  const ok = onSampleGrid && subframe && inside;
  return {
    ok,
    detail: `sample=${AUDIO_TRANSIENT.sample} span=${span ? `${span.samples}@${span.fps}` : "none"} seqFrame=${seqFrame.toFixed(4)} subframe=${subframe}`,
  };
}

/* ================= F6: signal routing ================= */

function f6SignalOrder(m: M): Verdict {
  const path = m.signalPath("clip:music");
  const want = ["clip:music", "fx:eq_3band", "fx:compressor", "tr:A4(send)", "fx:reverb", "master:out"];
  const ok = eq(path, want);
  return { ok, detail: `path=${JSON.stringify(path)}` };
}
function f6AutomationEval(m: M): Verdict {
  const v = m.evalAutomation(AUDIO_CHAIN.automation.target, 0.75);
  return { ok: near(v, -3), detail: `A4 vol @0.75s = ${v} (want -3)` };
}
function f6AutomationNoClipLeak(m: M): Verdict {
  // negative: automation written on the RETURN must not move the clip
  const v = m.evalAutomation("clip:music", 0.75);
  return { ok: v === 0, detail: `clip:music automation @0.75s = ${v}` };
}

/* ================= F7: shared vs view-local state ================= */

function f7PlayheadShared(m: M): Verdict {
  m.setPlayhead("view:timeline", 38.5);
  const got = m.playhead();
  return { ok: got === 38.5, detail: `playhead=${got}` };
}
function f7ZoomViewLocal(m: M): Verdict {
  m.setZoom("view:timeline", 2);
  const tl = m.zoom("view:timeline");
  const cp = m.zoom("view:comp");
  return { ok: tl === 2 && cp === 1, detail: `timeline=${tl} comp=${cp}` };
}
function f7SelectionShared(m: M): Verdict {
  m.setSelection("inst:lt2");
  const sel = m.selection();
  // selection must resolve to the same object across views (B-id invariant)
  const resolves = !!m.getNode("inst:lt2");
  return { ok: sel === "inst:lt2" && resolves, detail: `selection=${sel} resolves=${resolves}` };
}

/* ================= B03b regression: sync toggle vs evaluation ================= */

function b03bSyncEvalSplit(m: M): Verdict {
  m.addChannel("chan:test_sync", 110, true);
  const before = m.channelValue("chan:test_sync");
  m.toggleLink("chan:test_sync");
  const mid = m.channelValue("chan:test_sync");
  m.toggleLink("chan:test_sync");
  const after = m.channelValue("chan:test_sync");
  const ok = before === 110 && mid === 110 && after === 110;
  return { ok, detail: `values ${before}/${mid}/${after} — link state must not feed evaluation` };
}

/* ================= runner ================= */

const CHECKS: [string, (m: M) => Verdict][] = [
  ["F1a nest baseline", f1Baseline],
  ["F1b trim keeps parent mapping", f1TrimStable],
  ["F1c double-nest roundtrip", f1DoubleNest],
  ["F2a cross-comp matte", f2CrossCompMatte],
  ["F2a2 dangling matte rejected", f2MatteDanglingRejected],
  ["F2b reference cycle detected", f2CycleDetected],
  ["F3a mode switch re-evaluates", f3ModeEval],
  ["F3b instance override wins", f3InstanceOverride],
  ["F3c unresolved binding -> invalid", f3UnresolvedInvalid],
  ["F3d full text param eval", f3TextEvalFull],
  ["F4a parent edge", f4Parent],
  ["F4b group op", f4Group],
  ["F4c folder move keeps semantics", f4FolderMoveKeepsSemantics],
  ["F4d folder is not parent", f4FolderNoParentEdge],
  ["F4e nest preserves ids+selection", f4NestPreservesIds],
  ["F5a nested instance mapping", f5NestedMapping],
  ["F5b channel eval across boundary", f5ChannelEvalAcrossBoundary],
  ["F5c subframe audio survives", f5SubframeAudio],
  ["F6a signal path order", f6SignalOrder],
  ["F6b return automation eval", f6AutomationEval],
  ["F6c no clip automation leak", f6AutomationNoClipLeak],
  ["F7a shared playhead", f7PlayheadShared],
  ["F7b zoom stays view-local", f7ZoomViewLocal],
  ["F7c selection resolves shared id", f7SelectionShared],
  ["B03b sync toggle != eval dependency", b03bSyncEvalSplit],
];

const results: CheckResult[] = [];
for (const [id, fn] of CHECKS) {
  const [a, b] = fresh();
  results.push({ id, a: run(a, fn), b: run(b, fn) });
}

// mechanism inventory for the report
const [ma, mb] = fresh();
const metrics = {
  worlds: { a: ma.worlds, b: 1 },
  bridgeRules: { a: ma.bridgeRules.length, b: mb.bridgeRules.length },
  edgeTypesUsed: {
    a: "edit-track fields + comp-node fields + override map + collection (2 schemas)",
    b: [...new Set(mb.edges.map((e) => e.type))].sort(),
  },
  validateSites: { a: 1, b: 1 }, // each model validates its own graph; A must cover the union
};

const fails = results.filter((r) => !r.a.ok || !r.b.ok);
console.log(`F1-F7 contract comparison: ${results.length} checks`);
for (const r of results) {
  const mark = (v: Verdict) => (v.ok ? "PASS" : "FAIL");
  console.log(`  ${r.id.padEnd(38)} A:${mark(r.a)}  B:${mark(r.b)}`);
  if (!r.a.ok) console.log(`      A: ${r.a.detail}`);
  if (!r.b.ok) console.log(`      B: ${r.b.detail}`);
}
console.log(`metrics: ${JSON.stringify(metrics)}`);
console.log(fails.length ? `${fails.length} check(s) failed — recorded as findings` : "all checks passed on both models");
if (process.env.UNIFIED_CONTRACT_GATE === "1" && fails.length) process.exit(1);

const out = { generated: new Date().toISOString(), metrics, results };
await Bun.write(
  new URL("../../../docs/verification/2026-12-11-unified-model/contract-results.json", import.meta.url),
  JSON.stringify(out, null, 2) + "\n",
);
