#!/usr/bin/env bun
/**
 * MF-01〜05 contract proof for mockups/foundation/*.
 *
 * Loads app.html and asserts the parameter-foundation contracts from
 * docs/concept/modular-foundation/contracts.md against the real rendered
 * DOM and the channel registry — not just the module internals.
 *
 *   bun scripts/quality/foundation-contract.mts [--port 8471] [--root mockups]
 *
 * Requires a static server for --root (same convention as
 * geometry-check.mts).
 */
import { chromium } from "playwright";

const args = process.argv.slice(2);
const opt = (name: string, fallback: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const PORT = opt("port", "8471");
const BASE = `http://localhost:${PORT}`;

type Check = { id: string; ok: boolean; detail: string };
const checks: Check[] = [];
const check = (id: string, ok: boolean, detail = "") =>
  checks.push({ id, ok, detail });

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
page.setDefaultNavigationTimeout(120000);
const pageErrors: string[] = [];
page.on("pageerror", (e) => pageErrors.push(e.message));

const open = async (query = "") => {
  await page.goto(`${BASE}/app.html${encodeURI(query)}`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".app > *", { timeout: 60000 });
};

await open("");

/* ---------- MF-01: typed ParamDef schema + validation ---------- */
const mf01 = await page.evaluate(() => {
  const P = STRATA_PARAMS;
  const errs = (def: any, seen = new Set()) => P.validateParamDef(def, seen);
  const base = { id: "t.g.p", type: "number", default: 0, editable: true, animatable: true };
  return {
    valid: errs({ ...base }),
    unknownType: errs({ ...base, type: "bogus" }).length,
    dup: errs(base, new Set(["t.g.p"])).length,
    choiceEmpty: errs({ ...base, id: "t.g.c", type: "choice", choices: [] }).length,
    vecAxes: errs({ ...base, id: "t.g.v", type: "vector2", axes: [{ id: "x" }] }).length,
    rangeDefault: errs({ ...base, id: "t.g.r", range: { min: 0, max: 10 }, default: 99 }).length,
    unitless: errs({ ...base, id: "t.g.u", unit: null }).length,
    parseClamp: P.parseParamValue(
      { ...base, range: { min: 0, max: 100 } }, "150").value,
    parseReject: P.parseParamValue(base, "abc").ok,
    parseVecBad: P.parseParamValue(
      { ...base, id: "t.g.v2", type: "vector2",
        axes: [{ id: "x" }, { id: "y" }] }, "1").ok,
    registryErrors: STRATA_CHANNELS._errors.length,
    defCount: STRATA_CHANNELS._defs.size,
    channelCount: STRATA_CHANNELS._channels.size,
  };
});
check("MF-01.valid-def", mf01.valid.length === 0, mf01.valid.join(";"));
check("MF-01.rejects", mf01.unknownType > 0 && mf01.dup > 0 && mf01.choiceEmpty > 0 &&
  mf01.vecAxes > 0 && mf01.rangeDefault > 0, JSON.stringify(mf01));
check("MF-01.unitless-ok", mf01.unitless === 0);
check("MF-01.parse-clamp", mf01.parseClamp === 100, `got ${mf01.parseClamp}`);
check("MF-01.parse-reject", mf01.parseReject === false);
check("MF-01.parse-vec-count", mf01.parseVecBad === false);
check("MF-01.registry-clean", mf01.registryErrors === 0 && mf01.defCount > 0,
  `defs=${mf01.defCount} channels=${mf01.channelCount}`);

/* MF-01/B01: current fixtures are native typed defs — the registry
   holds structured defaults, derived vec axes and explicit ids, and
   identity survives rename/reorder. */
const mf01b = await page.evaluate(() => {
  const C = STRATA_CHANNELS;
  const pos = C._defs.get("text-title.transform.position");
  const parent = C._defs.get("text-title.transform.parent");
  const inst = C.getChannel("text-title", "position", "x").inst;
  /* negative: missing ids are rejected, never slugged from names */
  const bad = STRATA_MODEL.build([{ id: "neg-1", name: "Neg",
    groups: [{ name: "G", id: "g", props: [
      { name: "No Id Prop", def: { type: "number", default: 0 } },
      { name: "Ok Prop", id: "ok", def: { type: "bogus-type", default: 0 } },
    ]}]},
    { name: "No Id Layer", groups: [] }]);
  const badErrors = bad.errors.slice();
  /* rename/reorder: same ids, different labels/order → same def ids */
  const ren = STRATA_MODEL.build([{ id: "ren-1", name: "Renamed",
    groups: [{ name: "Transform Renamed", id: "transform", props: [
      { name: "Position Renamed", id: "position",
        def: { type: "vector2", unit: null, default: [1, 2] } },
      { name: "Anchor Renamed", id: "anchor",
        def: { type: "vector2", unit: null, default: [0, 0] } },
    ]}]}]);
  return {
    posType: pos?.type, posDefault: pos?.default, posAxes: pos?.axes?.map((a: any) => a.id),
    posInstValue: inst.value,
    parentType: parent?.type, parentDefault: parent?.default,
    badErrors,
    renErrors: ren.errors,
    renDefId: [...C._defs.keys()].find(k => k.startsWith("ren-1.") && k.endsWith(".position")),
    renLabel: C._defs.get("ren-1.transform.position")?.label,
  };
});
check("MF-01.native-def", mf01b.posType === "vector2" &&
  JSON.stringify(mf01b.posDefault) === "[960,540]" &&
  JSON.stringify(mf01b.posAxes) === '["x","y"]' &&
  JSON.stringify(mf01b.posInstValue) === "[960,540]",
  JSON.stringify({ t: mf01b.posType, d: mf01b.posDefault, a: mf01b.posAxes, v: mf01b.posInstValue }));
check("MF-01.parent-explicit", mf01b.parentType === "reference" &&
  mf01b.parentDefault === "None");
check("MF-01.missing-id-rejected",
  mf01b.badErrors.some((e: string) => e.includes("missing stable id")) &&
  mf01b.badErrors.some((e: string) => e.includes("unknown type")),
  mf01b.badErrors.join(" | "));
check("MF-01.rename-reorder-stable",
  mf01b.renErrors.length === 0 && mf01b.renDefId === "ren-1.transform.position" &&
  mf01b.renLabel === "Position Renamed",
  `${mf01b.renDefId} ${mf01b.renErrors.join("|")}`);

/* ---------- MF-02: stable identity, single evaluation path ---------- */
const mf02 = await page.evaluate(() => {
  const C = STRATA_CHANNELS;
  const instA = C.getChannel("text-title", "scale", "x").inst;
  const instB = C.getChannel("solid-warm-grade", "scale", "x").inst;
  const t = PLAYHEAD_T;
  return {
    distinctInstances: instA !== instB,
    animatedVsStatic: {
      title: C.evaluateChannel("text-title", "scale", "x", { t }).value,
      solid: C.evaluateChannel("solid-warm-grade", "scale", "x", { t }).value,
    },
    /* chanAt / evaluateChannel / inspector DOM must agree */
        chanAtScale: chanAt("text-title", "scale", "x", t),
    channelScale: C.evaluateChannel("text-title", "scale", "x",
      { t, graphTarget: graphChannelTarget, selIdx: graphSelIdx(), interp: graphInterp() }).value,
    domScale: [...document.querySelectorAll(
      '[data-param="text-title.transform.scale"] .pv-e[data-ax], ' +
      '[data-param="text-title.transform.scale"] .pv-vn[data-ax]')]
      .map(n => n.textContent).join(","),
    /* same display name, different owners → different def ids */
    sizeIds: ["adj-vignette", "text-title"].map(o =>
      [...C._defs.values()].filter(d => d.id.startsWith(`${o}.`) && d.id.endsWith(".size"))
        .map(d => d.id)),
    /* identity is id-based: label is display-only */
    defById: C._defs.get("text-title.transform.position")?.label,
  };
});
check("MF-02.distinct-instances", mf02.distinctInstances === true);
check("MF-02.curve-vs-static",
  mf02.animatedVsStatic.title !== mf02.animatedVsStatic.solid,
  JSON.stringify(mf02.animatedVsStatic));
check("MF-02.single-eval",
  Math.abs(mf02.chanAtScale - mf02.channelScale) < 0.001 &&
  mf02.domScale.split(",").every(s =>
    Math.abs(parseFloat(s) - Math.round(mf02.channelScale)) <= 1),
  `chanAt=${mf02.chanAtScale} ch=${mf02.channelScale} dom=${mf02.domScale}`);
check("MF-02.same-name-distinct-id",
  mf02.sizeIds[0]?.[0] !== mf02.sizeIds[1]?.[0] &&
  mf02.sizeIds.every(a => a.length === 1), JSON.stringify(mf02.sizeIds));
check("MF-02.label-not-id", mf02.defById === "Position");

/* ---------- MF-03: shared editor path (commit/validate/clamp) ---------- */
const mf03 = await page.evaluate(() => {
  const C = STRATA_CHANNELS;
  const rot = C.commitChannel("text-title", "rotation", null, "45");
  const bad = C.commitChannel("text-title", "rotation", null, "abc");
  const clamp = C.commitChannel("adj-grade", "exposure", null, "150");
  /* vec axis commit on a static vector (Anchor of Solid layer) */
  const vecAx = C.commitChannel("solid-warm-grade", "anchor", "x", "111");
  const vecAxSnap = {
    x: C.getChannel("solid-warm-grade", "anchor", "x").inst.value[0].value,
    y: C.getChannel("solid-warm-grade", "anchor", "y").inst.value[1].value,
  };
  const vecAll = C.commitChannel("solid-warm-grade", "anchor", null, "222, 333");
  return {
    rot: rot.ok && C.displayParam("text-title", "rotation", {}).text === "45°",
    badRejected: bad.ok === false,
    clamp: clamp.ok && clamp.value === 100,
    vecAx: vecAx.ok && vecAxSnap.x === 111 && vecAxSnap.y === 540,
    vecAll: vecAll.ok &&
      C.displayParam("solid-warm-grade", "anchor", {}).text === "222, 333",
  };
});
check("MF-03.scalar-commit", mf03.rot);
check("MF-03.reject-invalid", mf03.badRejected);
check("MF-03.clamp-range", mf03.clamp);
check("MF-03.vec-axis-commit", mf03.vecAx);
check("MF-03.vec-whole-commit", mf03.vecAll);

/* DOM-level commit: Enter on .pv-e writes through commitChannel */
await page.locator('[data-param="text-title.transform.rotation"] .pv-e')
  .evaluate((el: HTMLElement) => {
    el.textContent = "30";
    el.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  });
const domCommit = await page.evaluate(() =>
  STRATA_CHANNELS.displayParam("text-title", "rotation", {}).text);
check("MF-03.dom-commit", domCommit === "30°", domCommit);

/* scrub: pointer drag on a static vec axis commits once */
await open("?layer=Solid — Warm Grade");
const vn = page.locator(
  '[data-param="solid-warm-grade.transform.anchor"] .pv-e[data-ax="x"], ' +
  '[data-param="solid-warm-grade.transform.anchor"] .pv-vn[data-ax="x"]');
const box = await vn.boundingBox();
const before = await page.evaluate(() => {
  const v = STRATA_CHANNELS.getChannel("solid-warm-grade", "anchor", "x").inst.value[0];
  return typeof v === 'object' && v !== null ? v.value : v;
});
if (box) {
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 24, box.y + box.height / 2, { steps: 4 });
  await page.mouse.up();
}
const after = await page.evaluate(() => {
  const v = STRATA_CHANNELS.getChannel("solid-warm-grade", "anchor", "x").inst.value[0];
  return typeof v === 'object' && v !== null ? v.value : v;
});
check("MF-03.scrub-commit", Math.abs(after - before - 24) <= 1,
  `before=${before} after=${after}`);

/* ---------- MF-04: layoutMode + widths, anchors/clips ---------- */
/* measure numeric anchors (Range right edge of .pv-e/.pv-vn) per
   (grid, axis) bucket and horizontal clip — mirrors the geometry
   gate's prop-anchor/value-clip contract at contract-test level */
const measure = () => page.evaluate(() => {
  const rr = (n: Node) => {
    const r = document.createRange(); r.selectNodeContents(n);
    const b = r.getBoundingClientRect(); r.detach();
    return +b.right.toFixed(2);
  };
  const out: any[] = [];
  document.querySelectorAll(".pg-rows").forEach((grid, gi) => {
    const buckets = new Map<string, number[]>();
    grid.querySelectorAll(".prop").forEach((row) => {
      const label = row.querySelector(".p-label")?.textContent?.trim();
      /* numeric anchor contract applies to pv-num cells only — text/
         choice/color values have no numeric slot (same scope rule as
         the geometry gate) */
      row.querySelectorAll(".p-value.pv-num .pv-e, .p-value.pv-num .pv-vn")
        .forEach((el) => {
        const ax = (el as HTMLElement).dataset.ax ||
          (el as HTMLElement).closest(".pv-v")?.getAttribute("data-ax") || "s";
        const host = (el as HTMLElement).closest(".pv-v, .p-value") as HTMLElement;
        const hb = host?.getBoundingClientRect();
        const er = rr(el);
        const clip = (el as HTMLElement).scrollWidth - (el as HTMLElement).clientWidth;
        const over = hb ? er - hb.right : 0;
        out.push({ gi, ax, label, right: er, clip, over });
        const k = `${gi}|${ax}`;
        buckets.set(k, [...(buckets.get(k) || []), er]);
      });
    });
    const spreads = [...buckets.entries()].map(([k, v]) => ({
      k, spread: +(Math.max(...v) - Math.min(...v)).toFixed(2), n: v.length }));
    out.push({ spreads });
  });
  return out;
});

const layoutChecks: { mode: string; ecw: string; spreads: number; clips: number }[] = [];
for (const [mode, ecw] of [
  ["", ""], ["&layout=narrow", ""], ["&layout=dense", ""],
  ["", "&ecw=240"], ["&layout=narrow", "&ecw=240"], ["", "&ecw=520"],
] as const) {
  await open(`?layer=Text — Title${ecw}${mode}`);
  const m = await measure();
  const spreads = m.filter(x => x.spreads).flatMap(x => x.spreads)
    .filter(s => s.n >= 2).map(s => s.spread);
  const maxSpread = Math.max(0, ...spreads);
  const bad = m.filter(x => !x.spreads && (x.clip > 1 || x.over > 1));
  layoutChecks.push({ mode: mode || "full", ecw: ecw || "320", spreads: maxSpread, clips: bad.length });
  check(`MF-04.${mode ? mode.slice(8) : "full"}${ecw ? ecw.slice(5) : ""}-anchor`,
    maxSpread <= 1.0, `maxSpread=${maxSpread}`);
  check(`MF-04.${mode ? mode.slice(8) : "full"}${ecw ? ecw.slice(5) : ""}-clip`,
    bad.length === 0, `${bad.length} clipped cells`);
}

/* narrow must actually re-flow (label on own row), dense must tighten */
await open("?layer=Text — Title&layout=narrow");
const narrowFlow = await page.evaluate(() => {
  const row = document.querySelector('.prop:has([data-param="text-title.transform.position"])');
  const l = row?.querySelector(".p-label")?.getBoundingClientRect();
  const v = row?.querySelector(".pv-v .pv-e, .pv-v .pv-vn")?.getBoundingClientRect();
  return l && v ? v.top > l.bottom - 2 : null;
});
check("MF-04.narrow-reflow", narrowFlow === true);
await open("?layer=Text — Title");
const fullFlow = await page.evaluate(() => {
  const row = document.querySelector('.prop:has([data-param="text-title.transform.position"])');
  const l = row?.querySelector(".p-label")?.getBoundingClientRect();
  const v = row?.querySelector(".pv-v .pv-e, .pv-v .pv-vn")?.getBoundingClientRect();
  return l && v ? Math.abs(v.top - l.top) < 8 : null;
});
check("MF-04.full-inline", fullFlow === true);

/* ---------- MF-05: link/state semantics ---------- */
const mf05 = await page.evaluate(() => {
  const C = STRATA_CHANNELS;
  const ch = (o: string, p: string, a: string | null) => C.getChannel(o, p, a);
  /* linked commit writes every axis — one operation, all projections */
  C.commitChannel("solid-warm-grade", "scale", "x", "120");
  const linkedY = C.evaluateChannel("solid-warm-grade", "scale", "y", {}).value;
  const linkedX = C.evaluateChannel("solid-warm-grade", "scale", "x", {}).value;
  /* unlink → axes become independent */
  const inst = ch("solid-warm-grade", "scale", "x").inst;
  const saved = inst.state.linked;
  inst.state.linked = null;
  C.commitChannel("solid-warm-grade", "scale", "y", "80");
  const unlinked = {
    x: C.evaluateChannel("solid-warm-grade", "scale", "x", {}).value,
    y: C.evaluateChannel("solid-warm-grade", "scale", "y", {}).value,
  };
  inst.state.linked = saved;
  /* B03b: relinking is edit-sync only — evaluation must NOT change.
     y keeps its own committed value (80); the link only governs the
     next commit. */
  const relinkedY = C.evaluateChannel("solid-warm-grade", "scale", "y", {}).value;
  /* keyed vs animatable vs editable are distinct axes */
  const posDef = C._defs.get("text-title.transform.position");
  const parentDef = C._defs.get("text-title.transform.parent");
  const textDef = C._defs.get("text-title.source-text.text");
  const posInst = ch("text-title", "position", "x").inst;
  return {
    linkedX, linkedY,
    unlinked,
    relinkedY,
    posKeyed: posInst.state.keyed === true && posDef.animatable === true,
    parentNotKeyable: parentDef.keyable === false && parentDef.animatable === false,
    textEditableNotAnimatable: textDef.editable === true && textDef.animatable === false,
  };
});
check("MF-05.linked-commit", mf05.linkedX === 120 && mf05.linkedY === 120,
  `x=${mf05.linkedX} y=${mf05.linkedY}`);
check("MF-05.unlink-independent",
  mf05.unlinked.x === 120 && mf05.unlinked.y === 80, JSON.stringify(mf05.unlinked));
check("MF-05.relink-invariant", mf05.relinkedY === 80, `y=${mf05.relinkedY}`);
check("MF-05.state-axes",
  mf05.posKeyed && mf05.parentNotKeyable && mf05.textEditableNotAnimatable,
  JSON.stringify(mf05));

/* ---------- B02: strict schema + unified commit parser ---------- */
const b02 = await page.evaluate(() => {
  const P = STRATA_PARAMS, C = STRATA_CHANNELS;
  const num = { id: "t.n", type: "number", unit: "px", default: 0, editable: true };
  const vec = { id: "t.v", type: "vector2", unit: "%", default: [2, 3], editable: true,
    axes: [{ id: "x", unit: "%" }, { id: "y", unit: "%" }] };
  /* strict def validation: NaN / wrong-shaped defaults are rejected */
  const nanDef = P.validateParamDef({ id: "t.nan", type: "number", default: NaN }).length;
  const vecBadDef = P.validateParamDef({ id: "t.vb", type: "vector2",
    default: [1, "x"], axes: [{ id: "x" }, { id: "y" }] }).length;
  const boolBadDef = P.validateParamDef({ id: "t.b", type: "boolean", default: "yes" }).length;
  const missingDef = P.validateParamDef({ id: "t.m", type: "number" }).length;
  /* strict parse: malformed numerics / units / counts / choices reject */
  const malformed = ["12abc3", "1.2.3", "Infinity", "NaN", ""].map(t =>
    P.parseParamValue(num, t).ok);
  const unitOk = [P.parseParamValue(num, "12px").ok,
    P.parseParamValue(num, "12").ok, P.parseParamValue(num, "12em").ok];
  const vecParse = [P.parseParamValue(vec, "4").ok,
    P.parseParamValue(vec, "4px, 6").ok, P.parseParamValue(vec, "4, 6").ok,
    P.parseParamValue(vec, "4, x").ok];
  const choiceOk = P.parseParamValue({ id: "t.c", type: "choice",
    default: "a", choices: [{ id: "a", label: "A" }], editable: true }, "zzz").ok;
  /* commit guards: non-editable / read-only reject with state intact */
  STRATA_MODEL.build([{ id: "b02-1", name: "B02", groups: [
    { name: "G", id: "g", props: [
      { name: "RO", id: "ro", def: { type: "number", default: 5 } },
      { name: "RW", id: "rw", def: { type: "number", default: 5, editable: true } },
    ]}]}]);
  const roCommit = C.commitChannel("b02-1", "ro", null, "9");
  const roVal = C.getChannel("b02-1", "ro", null).inst.value;
  const rwCh = C.getChannel("b02-1", "rw", null);
  rwCh.inst.state.readonly = true;
  const rwCommit = C.commitChannel("b02-1", "rw", null, "9");
  rwCh.inst.state.readonly = false;
  const rwVal = rwCh.inst.value;
  const badAxis = C.commitChannel("b02-1", "rw", null, "12abc3");
  const badAxisVal = rwCh.inst.value;
  const badUnit = C.commitChannel("text-title", "scale", "x", "120px");
  /* ratio vs match on unequal vectors: (2,3) → commit x=4 gives (4,6)
     under ratio but (4,4) under match */
  STRATA_MODEL.build([{ id: "b02-r", name: "B02R", groups: [
    { name: "G", id: "g", props: [
      { name: "V", id: "v", def: { type: "vector2", unit: "%", default: [2, 3],
          editable: true, linkable: true }, inst: { value: [2, 3], link: "ratio" } },
      { name: "M", id: "m", def: { type: "vector2", unit: "%", default: [2, 3],
          editable: true, linkable: true }, inst: { value: [2, 3], link: "match" } },
    ]}]}]);
  C.commitChannel("b02-r", "v", "x", "4");
  C.commitChannel("b02-r", "m", "x", "4");
  const ratio = {
    x: C.evaluateChannel("b02-r", "v", "x", {}).value,
    y: C.evaluateChannel("b02-r", "v", "y", {}).value,
  };
  const match = {
    x: C.evaluateChannel("b02-r", "m", "x", {}).value,
    y: C.evaluateChannel("b02-r", "m", "y", {}).value,
  };
  return { nanDef, vecBadDef, boolBadDef, missingDef, malformed, unitOk,
    vecParse, choiceOk, roCommit, roVal, rwCommit, rwVal, badAxis,
    badAxisVal, badUnit, ratio, match };
});
check("B02.strict-def", b02.nanDef > 0 && b02.vecBadDef > 0 && b02.boolBadDef > 0 &&
  b02.missingDef > 0, JSON.stringify(b02));
check("B02.reject-malformed",
  b02.malformed.every(ok => ok === false) &&
  b02.unitOk[0] === true && b02.unitOk[1] === true && b02.unitOk[2] === false,
  JSON.stringify({ m: b02.malformed, u: b02.unitOk }));
check("B02.reject-bad-input",
  b02.vecParse[0] === false && b02.vecParse[1] === false &&
  b02.vecParse[2] === true && b02.vecParse[3] === false &&
  b02.choiceOk === false,
  JSON.stringify({ v: b02.vecParse, c: b02.choiceOk }));
check("B02.commit-guards",
  b02.roCommit.ok === false && b02.roVal === 5 &&
  b02.rwCommit.ok === false && b02.rwVal === 5 &&
  b02.badAxis.ok === false && b02.badAxisVal === 5 &&
  b02.badUnit.ok === false,
  JSON.stringify(b02));
check("B02.ratio-vs-match",
  b02.ratio.x === 4 && b02.ratio.y === 6 &&
  b02.match.x === 4 && b02.match.y === 4,
  JSON.stringify({ ratio: b02.ratio, match: b02.match }));

/* ---------- B03: unified NumberField + link control contract ---------- */
const b03 = await page.evaluate(() => {
  const C = STRATA_CHANNELS;
  /* editable vec cells compose the same .pv-e primitive as scalar */
  const scaleCells = [...document.querySelectorAll(
    '[data-param="text-title.transform.scale"] .pv-e[data-ax]')];
  /* linkable def always renders the slot; linked instance → .on */
  const linkBtn = document.querySelector(
    '[data-param="text-title.transform.scale"] .pv-link');
  /* non-editable choice/color/reference render the read-only form —
     build a gated fixture and inspect the rendered markup */
  STRATA_MODEL.build([{ id: "b03-gate", name: "B03G", groups: [
    { name: "G", id: "g", props: [
      { name: "C", id: "c", def: { type: "choice", default: "a" } },
      { name: "K", id: "k", def: { type: "color", default: "#fff" } },
      { name: "R", id: "r", def: { type: "reference", default: "None" } },
    ]}]}]);
  const gateEntry = C._groups.get("b03-gate.g");
  const gateHtml = gateEntry
    ? STRATA_ROWS.renderGroup("b03-gate", gateEntry, {}) : "";
  /* runtime toggle through the channel store */
  const inst = C.getChannel("text-title", "scale", "x").inst;
  const wasLinked = !!inst.state.linked;
  const off = C.setLinked("text-title", "scale", false);
  const midLinked = !!inst.state.linked;
  const on = C.setLinked("text-title", "scale", true);
  const relinked = !!inst.state.linked &&
    inst.state.linked.mode === (wasLinked ? inst.state.linkMode : 'match');
  /* non-linkable rejects */
  const noLink = C.setLinked("text-title", "position", true);
  return { scaleCells: scaleCells.length, axes: scaleCells.map(n => n.dataset.ax),
    linkBtn: !!linkBtn, linkOn: !!(linkBtn && linkBtn.classList.contains('on')),
    linkDisabled: !!(linkBtn && linkBtn.disabled),
    gateHtml,
    wasLinked, offOk: off.ok, midLinked, onOk: on.ok, relinked,
    noLinkOk: noLink.ok === false };
});
check("B03.unified-field",
  b03.scaleCells === 2 && b03.axes.join(",") === "x,y",
  JSON.stringify(b03.axes));
check("B03.link-slot",
  b03.linkBtn === true && b03.linkOn === true && b03.linkDisabled === false,
  JSON.stringify({ btn: b03.linkBtn, on: b03.linkOn }));
check("B03.link-toggle",
  b03.wasLinked === true && b03.offOk === true && b03.midLinked === false &&
  b03.onOk === true && b03.relinked === true && b03.noLinkOk === true,
  JSON.stringify(b03));
check("B03.editable-gated",
  !b03.gateHtml.includes("pv-choice editable") &&
  (b03.gateHtml.match(/pv-read/g) || []).length >= 2 &&
  b03.gateHtml.includes('pv-color"') && !b03.gateHtml.includes("eyedrop"),
  b03.gateHtml.slice(0, 200));

/* DOM-level link toggle: click writes instance state and re-reads */
await page.locator('[data-param="text-title.transform.scale"] .pv-link').click();
const linkUi = await page.evaluate(() => ({
  linked: !!STRATA_CHANNELS.getChannel("text-title", "scale", "x").inst.state.linked,
  cls: document.querySelector('[data-param="text-title.transform.scale"] .pv-link')?.className || '',
}));
check("B03.link-ui-toggle",
  linkUi.linked === false && !linkUi.cls.includes('on'),
  JSON.stringify(linkUi));
await page.locator('[data-param="text-title.transform.scale"] .pv-link').click();
const linkUiBack = await page.evaluate(() =>
  !!STRATA_CHANNELS.getChannel("text-title", "scale", "x").inst.state.linked);
check("B03.link-ui-relink", linkUiBack === true);

/* ---------- B03a: row-level link slot + role states ---------- */
const b03a = await page.evaluate(() => {
  const q = (s) => document.querySelector(s);
  const scale = q('[data-param="text-title.transform.scale"]');
  const pos = q('[data-param="text-title.transform.position"]');
  const link = scale?.querySelector('.pv-link');
  const lr = link?.getBoundingClientRect();
  const svg = link?.querySelector('svg');
  const sw = svg ? parseFloat(getComputedStyle(svg).width) : 0;
  /* a fresh linkable-vector def renders the same role markup —
     no per-feature CSS/class is involved */
  STRATA_MODEL.build([{ id: "b03a-feat", name: "B03AF", groups: [
    { name: "G", id: "g", props: [
      { name: "V", id: "v", def: { type: "vector2", editable: 1,
        linkable: 1, default: [1, 2] } },
      { name: "S", id: "s", def: { type: "number", editable: 1,
        default: 5, unit: "px" } },
      { name: "T", id: "t", def: { type: "text", editable: 1,
        default: "hi" } },
      { name: "C", id: "c", def: { type: "choice", editable: 1,
        default: "a", options: ["a", "b"] } },
    ]}]}]);
  const entry = STRATA_CHANNELS._groups.get("b03a-feat.g");
  const html = entry ? STRATA_ROWS.renderGroup("b03a-feat", entry, {}) : "";
  return {
    linkInAxis: !!scale?.querySelector('.pv-v .pv-link'),
    linkInSlot: !!scale?.querySelector('.pv-linkslot > .pv-link'),
    slotReserved: !!pos?.querySelector('.pv-linkslot'),
    posHasBtn: !!pos?.querySelector('.pv-link'),
    glyph: sw, hitW: lr?.width ?? 0, hitH: lr?.height ?? 0,
    html,
  };
});
check("B03a.link-outside-axis",
  b03a.linkInAxis === false && b03a.linkInSlot === true,
  JSON.stringify({ inAxis: b03a.linkInAxis, inSlot: b03a.linkInSlot }));
check("B03a.slot-reserved",
  b03a.slotReserved === true && b03a.posHasBtn === false,
  "non-linkable vector keeps the empty slot, no button");
check("B03a.real-size",
  b03a.glyph >= 10 && b03a.hitW >= 14 && b03a.hitH >= 14,
  `glyph=${b03a.glyph} hit=${b03a.hitW}x${b03a.hitH}`);
check("B03a.role-states",
  b03a.html.includes("pv-linkslot") && b03a.html.includes("pv-link") &&
  b03a.html.includes("pv-e") && b03a.html.includes("pv-choice editable") &&
  b03a.html.includes("pv-text") && !/b03a-feat|B03AF/.test(
    b03a.html.replace(/data-param="[^"]*"/g, "")),
  "fresh defs render role classes only");

/* ---------- B03b: link toggle never changes values/curves ----------
   Link is edit-sync only: evaluation reads each axis's own channel.
   Toggling on→off or off→on must leave evaluated values, displayed
   values, instance values and existing curves bit-identical. */
const jeq = (a: any, b: any) => JSON.stringify(a) === JSON.stringify(b);
const b03b = await page.evaluate(() => {
  const C = STRATA_CHANNELS, P = STRATA_PARAMS;
  const defOf = (o: string, p: string) =>
    [...C._defs.values()].find(d => d.id.startsWith(`${o}.`) && d.id.endsWith(`.${p}`));
  const axesOf = (o: string, p: string) => {
    const def = defOf(o, p);
    return def ? (P.isVec(def.type) ? def.axes.map(a => a.id) : [null]) : [];
  };
  /* full projection snapshot: evaluated values, formatter output,
     owned curves and stored instance value — everything a toggle
     must not touch (linked flag itself is expected to differ) */
  const snap = (o: string, p: string, env: any) => ({
    eval: axesOf(o, p).map(a => {
      const r = C.evaluateChannel(o, p, a, env);
      return r.ok ? +r.value.toFixed(6) : `ERR:${r.error}`;
    }),
    disp: (() => { const d = C.displayParam(o, p, env);
      return d.ok ? d.text : `ERR:${d.error}`; })(),
    parts: (() => { const d = C.displayParam(o, p, env);
      return d.ok ? d.parts.map(x => `${x.text}${x.unit}`).join("|") : ""; })(),
    curves: axesOf(o, p).map(a => JSON.stringify(C.curveOf(o, p, a))),
    value: JSON.stringify(C.getChannel(o, p, "x")?.inst.value),
  });
  const env = { t: PLAYHEAD_T };
  const out: any = {};

  /* A) real fixture: animated+linked Scale — uniform curves on both
     axes with unit %. This is the reviewed 110/110 → 110/100 case:
     unlinking must NOT drop y to a stale raw component. */
  out.title = {};
  out.title.before = snap("text-title", "scale", env);
  C.setLinked("text-title", "scale", false, env);
  out.title.off = snap("text-title", "scale", env);
  C.setLinked("text-title", "scale", true, env);
  out.title.on = snap("text-title", "scale", env);
  /* restore the reviewed state for the DOM-click check below */
  C.setLinked("text-title", "scale", true, env);

  /* B) built fixtures — non-equal static vec (match), unitless vec
     (off→on), ratio vec, divergent per-axis curves (animated) */
  STRATA_MODEL.build([{ id: "b03b-a", name: "B03BA", groups: [
    { name: "G", id: "g", props: [
      { name: "V", id: "v", def: { type: "vector2", unit: "%", default: [2, 3],
          editable: 1, linkable: 1 }, inst: { value: [2, 3], link: "match" } },
      { name: "W", id: "w", def: { type: "vector2", unit: null, default: [4, 8],
          editable: 1, linkable: 1 }, inst: { value: [4, 8] } },
      { name: "U", id: "u", def: { type: "vector2", unit: null, default: [1, 2],
          editable: 1, linkable: 1 }, inst: { value: [1, 2], link: "ratio" } },
    ]}]},
    { id: "b03b-b", name: "B03BB", groups: [
    { name: "G", id: "g", props: [
      { name: "V", id: "v", def: { type: "vector2", unit: "px", default: [0, 0],
          editable: 1, linkable: 1 }, inst: { value: [0, 0], link: "match" } },
    ]}]}],
    { curves: {
      /* divergent axis curves: x rises, y falls — a linked vector
         whose axes must keep their own evaluation */
      "b03b-b.v.x": { pts: [{t:0,v:0},{t:2,v:40}], def: "linear", unit: "px" },
      "b03b-b.v.y": { pts: [{t:0,v:50},{t:2,v:10}], def: "linear", unit: "px" },
    }});

  /* static non-equal match vec: on→off→on, values must not move */
  out.staticMatch = {};
  out.staticMatch.before = snap("b03b-a", "v", env);
  C.setLinked("b03b-a", "v", false, env);
  out.staticMatch.off = snap("b03b-a", "v", env);
  C.setLinked("b03b-a", "v", true, env);
  out.staticMatch.on = snap("b03b-a", "v", env);

  /* unitless unlinked vec: off→on→off */
  out.unitless = {};
  C.setLinked("b03b-a", "w", true, env);
  out.unitless.on = snap("b03b-a", "w", env);
  C.setLinked("b03b-a", "w", false, env);
  out.unitless.off = snap("b03b-a", "w", env);

  /* ratio vec: toggle, then verify the NEXT edit applies the
     declared ratio policy (evaluated proportions 1:2 → commit x=4
     yields y=8), and that unlinked single-axis edit touches nothing */
  out.ratio = {};
  out.ratio.before = snap("b03b-a", "u", env);
  C.setLinked("b03b-a", "u", false, env);
  out.ratio.off = snap("b03b-a", "u", env);
  C.setLinked("b03b-a", "u", true, env);
  out.ratio.on = snap("b03b-a", "u", env);
  C.commitChannel("b03b-a", "u", "x", "4");
  out.ratio.afterCommit = {
    x: C.evaluateChannel("b03b-a", "u", "x", env).value,
    y: C.evaluateChannel("b03b-a", "u", "y", env).value,
  };
  C.setLinked("b03b-a", "u", false, env);
  C.commitChannel("b03b-a", "u", "x", "6");
  out.ratio.unlinkedCommit = {
    x: C.evaluateChannel("b03b-a", "u", "x", env).value,
    y: C.evaluateChannel("b03b-a", "u", "y", env).value,
  };

  /* animated vec with divergent axis curves: toggle must preserve
     each axis's own curve AND evaluated value */
  out.divergent = {};
  out.divergent.before = snap("b03b-b", "v", { t: 1 });
  C.setLinked("b03b-b", "v", false, { t: 1 });
  out.divergent.off = snap("b03b-b", "v", { t: 1 });
  C.setLinked("b03b-b", "v", true, { t: 1 });
  out.divergent.on = snap("b03b-b", "v", { t: 1 });
  /* axes really do diverge — proves the fixture exercises the case */
  out.divergent.axesDiffer =
    out.divergent.before.eval[0] !== out.divergent.before.eval[1];

  /* next-edit on the static match vec: linked commit writes every
     axis; unlinked commit writes only its own */
  C.setLinked("b03b-a", "v", true, env);
  C.commitChannel("b03b-a", "v", "x", "10");
  out.matchCommit = {
    x: C.evaluateChannel("b03b-a", "v", "x", env).value,
    y: C.evaluateChannel("b03b-a", "v", "y", env).value,
  };
  C.setLinked("b03b-a", "v", false, env);
  C.commitChannel("b03b-a", "v", "y", "7");
  out.unlinkedCommit = {
    x: C.evaluateChannel("b03b-a", "v", "x", env).value,
    y: C.evaluateChannel("b03b-a", "v", "y", env).value,
  };
  return out;
});
check("B03b.toggle-invariant",
  jeq(b03b.title.before, b03b.title.off) && jeq(b03b.title.before, b03b.title.on) &&
  jeq(b03b.staticMatch.before, b03b.staticMatch.off) &&
  jeq(b03b.staticMatch.before, b03b.staticMatch.on) &&
  jeq(b03b.unitless.on, b03b.unitless.off) &&
  jeq(b03b.ratio.before, b03b.ratio.off) && jeq(b03b.ratio.before, b03b.ratio.on) &&
  jeq(b03b.divergent.before, b03b.divergent.off) &&
  jeq(b03b.divergent.before, b03b.divergent.on),
  JSON.stringify({ title: [b03b.title.before.eval, b03b.title.off.eval],
    static: b03b.staticMatch.before.eval, div: b03b.divergent.before.eval }));
/* the reviewed regression: unlink must not drop y to the stale raw
   component — evaluated y stays equal to its linked value */
check("B03b.no-value-drift",
  b03b.title.before.eval[1] === b03b.title.off.eval[1] &&
  b03b.title.off.eval[1] === b03b.title.on.eval[1] &&
  b03b.divergent.axesDiffer === true,
  JSON.stringify({ y: [b03b.title.before.eval[1], b03b.title.off.eval[1]],
    axesDiffer: b03b.divergent.axesDiffer }));
check("B03b.display-consistent",
  b03b.title.before.disp === b03b.title.off.disp &&
  b03b.title.before.parts === b03b.title.off.parts &&
  b03b.staticMatch.before.parts === b03b.staticMatch.off.parts,
  JSON.stringify({ disp: [b03b.title.before.disp, b03b.title.off.disp] }));
check("B03b.next-edit-policy",
  b03b.ratio.afterCommit.x === 4 && b03b.ratio.afterCommit.y === 8 &&
  b03b.ratio.unlinkedCommit.x === 6 && b03b.ratio.unlinkedCommit.y === 8 &&
  b03b.matchCommit.x === 10 && b03b.matchCommit.y === 10 &&
  b03b.unlinkedCommit.x === 10 && b03b.unlinkedCommit.y === 7,
  JSON.stringify({ ratio: b03b.ratio.afterCommit,
    unlinked: b03b.ratio.unlinkedCommit, match: b03b.matchCommit,
    single: b03b.unlinkedCommit }));

/* DOM-level proof: a real click on .pv-link changes only the toggle
   state — cell texts and evaluated values are identical before/after */
const domBefore = await page.evaluate(() => ({
  cells: [...document.querySelectorAll(
    '[data-param="text-title.transform.scale"] .pv-e[data-ax]')]
    .map(n => n.textContent).join(","),
  evalY: STRATA_CHANNELS.evaluateChannel("text-title", "scale", "y",
    { t: PLAYHEAD_T }).value,
  evalX: STRATA_CHANNELS.evaluateChannel("text-title", "scale", "x",
    { t: PLAYHEAD_T }).value,
}));
await page.locator('[data-param="text-title.transform.scale"] .pv-link').click();
const domOff = await page.evaluate(() => ({
  cells: [...document.querySelectorAll(
    '[data-param="text-title.transform.scale"] .pv-e[data-ax]')]
    .map(n => n.textContent).join(","),
  evalY: STRATA_CHANNELS.evaluateChannel("text-title", "scale", "y",
    { t: PLAYHEAD_T }).value,
  evalX: STRATA_CHANNELS.evaluateChannel("text-title", "scale", "x",
    { t: PLAYHEAD_T }).value,
  linked: !!STRATA_CHANNELS.getChannel("text-title", "scale", "x").inst.state.linked,
}));
await page.locator('[data-param="text-title.transform.scale"] .pv-link').click();
const domOn = await page.evaluate(() => ({
  cells: [...document.querySelectorAll(
    '[data-param="text-title.transform.scale"] .pv-e[data-ax]')]
    .map(n => n.textContent).join(","),
  evalY: STRATA_CHANNELS.evaluateChannel("text-title", "scale", "y",
    { t: PLAYHEAD_T }).value,
  linked: !!STRATA_CHANNELS.getChannel("text-title", "scale", "x").inst.state.linked,
}));
check("B03b.dom-click-invariant",
  domBefore.cells === domOff.cells && domBefore.cells === domOn.cells &&
  domBefore.evalX === domOff.evalX && domBefore.evalY === domOff.evalY &&
  domBefore.evalY === domOn.evalY &&
  domOff.linked === false && domOn.linked === true,
  JSON.stringify({ before: domBefore, off: domOff, on: domOn.cells }));

/* ---------- summary ---------- */
const failed = checks.filter(c => !c.ok);
for (const c of checks)
  console.log(`${c.ok ? "PASS" : "FAIL"} ${c.id}${c.detail ? ` — ${c.detail}` : ""}`);
console.log(`\n${checks.length - failed.length}/${checks.length} contract checks pass` +
  (pageErrors.length ? `\npage errors: ${pageErrors.join(" | ")}` : ""));
await browser.close();
if (failed.length || pageErrors.length) process.exit(1);
