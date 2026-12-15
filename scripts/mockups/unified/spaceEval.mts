// Space-efficiency evaluator for mockups/unified-production.html (#518).
// Measures the rendered DOM as an exclusive U/J/W/X area ledger, writes
// per-state JSON/CSV, classification masks, waste masks, and operation-cost
// metrics. Requires playwright + Chrome and
// `python3 -m http.server 8473 -d mockups` running beforehand.
// Run: bun scripts/mockups/unified/spaceEval.mts [--layouts current,space]
//      bun scripts/mockups/unified/spaceEval.mts --self-test
//      bun scripts/mockups/unified/spaceEval.mts --neg-test

import { chromium } from "playwright";
import { execSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { measureSpace } from "./spaceMeasure.mjs";

const ROOT = new URL("../../../", import.meta.url).pathname;
const BASE = process.env.SPACE_EVAL_BASE || "http://localhost:8473";
const OUT = process.env.SPACE_EVAL_OUT
  ? `${ROOT}${process.env.SPACE_EVAL_OUT}`
  : `${ROOT}docs/verification/2026-12-13-unified-production-space`;
mkdirSync(OUT, { recursive: true });
mkdirSync(`${OUT}/states`, { recursive: true });
mkdirSync(`${OUT}/ops`, { recursive: true });
mkdirSync(`${OUT}/masks`, { recursive: true });

const arg = (name: string, fallback: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : fallback;
};
const LAYOUTS = arg("layouts", "current,space").split(",").map((s) => s.trim()).filter(Boolean);
const ONLY = arg("only", "");
const VIEWPORTS = [
  { width: 3840, height: 2160, tag: "4k", dpr: 1 },
  { width: 2560, height: 1440, tag: "qhd", dpr: 1 },
  { width: 1920, height: 1080, tag: "fhd", dpr: 1 },
];

type Cls = "U" | "J" | "W" | "X";
type NodeKind = "leaf" | "pane";
type ResidualMode = "grid" | "wrap" | "chrome" | "auto";
interface Meta {
  cls: Cls;
  category?: string;
  purpose: string;
  task: string;
  target: string;
  function: string;
  minimumBasis: string;
  counterfactual: string;
  evidence: string;
}
interface SpaceNode {
  kind: NodeKind;
  sel: string;
  id: string;
  meta?: Meta;
  children?: SpaceNode[];
  residual?: { mode: ResidualMode; cls?: Cls; category?: string; purpose: string; minimumBasis: string; counterfactual: string };
}

const TASK = "representative production state";
const TARGET = "unified-production surface";
const EVIDENCE = "rendered DOM geometry + state ledger";
const meta = (cls: Cls, purpose: string, over: Partial<Meta> = {}): Meta => ({
  cls,
  purpose,
  task: TASK,
  target: TARGET,
  function: "support production judgement or direct manipulation",
  minimumBasis: "declared functional surface",
  counterfactual: "retain the capability while reducing recoverable area",
  evidence: EVIDENCE,
  ...over,
});
const leaf = (sel: string, cls: Cls, purpose: string, over: Partial<Meta> = {}, id = sel): SpaceNode =>
  ({ kind: "leaf", sel, id, meta: meta(cls, purpose, over) });
const pane = (sel: string, id: string, children: SpaceNode[], residual: SpaceNode["residual"], over: Partial<Meta> = {}): SpaceNode =>
  ({ kind: "pane", sel, id, children, residual, meta: meta("J", `container for ${id}`, over) });
const grid = (purpose = "layout gutter / border / necessary separation"): NonNullable<SpaceNode["residual"]> =>
  ({ mode: "grid", cls: "J", purpose, minimumBasis: "grid separation and hit-target clearance", counterfactual: "keep separation required by adjacent controls" });
const wrapResidual = (): NonNullable<SpaceNode["residual"]> =>
  ({ mode: "wrap", cls: "W", category: "blank", purpose: "viewer matte bands around the fixed-aspect frame", minimumBasis: "only the frame and its overlay controls are required", counterfactual: "move monitor chrome into the bands, resize the pane, or reallocate the recovered area" });
const chromeResidual = (): NonNullable<SpaceNode["residual"]> =>
  ({ mode: "chrome", cls: "W", category: "oversized-chrome", purpose: "chrome band beyond the compact control strip", minimumBasis: "one compact command/status strip is sufficient", counterfactual: "compact the bar or merge redundant readouts without dropping state" });
const autoResidual = (purpose = "container remainder"): NonNullable<SpaceNode["residual"]> =>
  ({ mode: "auto", purpose, minimumBasis: "scroll padding and trailing void are not production content", counterfactual: "reallocate trailing void to a working surface or remove it" });

const viewerLeaf = (id: string): SpaceNode => leaf(".upviewer", "U", "fixed-aspect production preview with overlay readouts", {
  minimumBasis: "preview must preserve deliverable aspect and expose state/clip/time overlays",
  counterfactual: "keep the same projection in a smaller or better-used monitor surface",
}, `${id}.viewer`);
const viewerPane = (id: string, extra: SpaceNode[] = []): SpaceNode => pane(".upviewer-wrap", `${id}.viewer-wrap`, [
  viewerLeaf(id),
  ...extra,
], wrapResidual());
const programChrome = (): SpaceNode[] => [
  leaf(".filmstrip", "J", "master-clock filmstrip context", { id: "edit.program.film" }),
  leaf(".vtrans", "U", "program transport and sequence readout", { id: "edit.program.transport" }),
];

const buildTree = (space: boolean): SpaceNode => pane(".upapp", "app", [
  pane(":scope > .topbar", "chrome.topbar", [
    leaf(":scope > .projname", "U", "project identity and scene context", { id: "chrome.project" }),
    leaf(":scope > .scene-tabs", "U", "in-app scene navigation", { id: "chrome.scenes" }),
    leaf(":scope > .spacer", "J", "separates the navigation cluster from the transport/timecode cluster", {
      id: "chrome.spacer",
      minimumBasis: "flex separation between left-aligned navigation and right-aligned transport groups",
      counterfactual: "merge the clusters or distribute readouts into the gap",
    }),
    leaf(":scope > .seg", "U", "variable mode switch", { id: "chrome.mode" }),
    leaf(":scope > .transport", "U", "shared transport controls", { id: "chrome.transport" }),
    leaf(":scope > .tc", "U", "shared timecode readout", { id: "chrome.tc" }),
  ], chromeResidual()),
  pane(":scope > #scene", "scene", [
    pane(".main-edit", "edit", [
      pane(".area-program", "edit.program", [
        leaf(".s-head", "J", "surface title and projection metadata", { id: "edit.program.head" }),
        space ? viewerPane("edit.program", programChrome()) : viewerPane("edit.program"),
        ...(space ? [] : programChrome()),
      ], grid()),
      pane(".area-compcol", "edit.compcol", [
        leaf(".s-head", "J", "comp target and local-time metadata", { id: "edit.compcol.head" }),
        pane(".comp-split", "edit.comp.split", [
          pane(".comp-view", "edit.comp.view", [viewerPane("edit.comp")], grid()),
          pane(".comp-curve", "edit.comp.curve", [
            leaf(".ktl", "U", "comp keyframe strip for direct key editing", { id: "edit.comp.keystrip" }),
            pane(".crow", "edit.comp.crow", [
              leaf(".curvebox", "U", "value/speed curve precision surface", { id: "edit.comp.curvebox" }),
              leaf(".kf4k", "U", "4K keyframe list for precise key selection", { id: "edit.comp.kflist" }),
            ], grid()),
          ], grid()),
        ], grid()),
      ], grid()),
      pane(".area-insp", "edit.insp", [
        pane(".panel", "edit.insp.panel", [
          leaf(".panel-head", "J", "inspector target header", { id: "edit.insp.head" }),
          pane(".panel-body", "edit.insp.body", [
            leaf(".section", "U", "inspector property sections and layer stack", { id: "edit.insp.sections" }),
          ], autoResidual("inspector scroll remainder")),
        ], grid()),
      ], grid()),
      pane(".area-timeline", "edit.timeline", [
        pane(".uptl", "edit.timeline.uptl", [
          leaf(".uptl-ruler", "U", "sequence ruler seek surface", { id: "edit.timeline.ruler" }),
          pane(".uptl-body", "edit.timeline.body", [
            leaf(".uptl-heads", "U", "track headers and lane controls", { id: "edit.timeline.heads" }),
            leaf(".uptl-rows", "U", "clip/lane editing surface", { id: "edit.timeline.rows" }),
          ], grid()),
          leaf(".uptl-foot", "J", "timeline status and zoom controls", { id: "edit.timeline.foot" }),
        ], grid()),
      ], grid()),
    ], grid()),
    pane(".main-mix", "mix", [
      pane(".area-route", "mix.route", [
        leaf(".s-head", "J", "signal chain title and selection context", { id: "mix.route.head" }),
        pane(".rgraph", "mix.route.graph", [
          pane(".rserial", "mix.route.serial", [leaf(".rnode", "U", "serial insert/routing node", { id: "mix.route.node" })], grid("routing wire space")),
          pane(".rbranch", "mix.route.branch", [leaf(".rnode", "U", "send/return branch node", { id: "mix.route.branchnode" })], grid("routing wire space")),
          leaf(".rlegend", "J", "routing topology legend", { id: "mix.route.legend" }),
        ], grid("wire routing and topology whitespace")),
      ], grid()),
      pane(".area-auto", "mix.auto", [
        leaf(".s-head", "J", "automation scope and lane-source controls", { id: "mix.auto.head" }),
        leaf(".filmstrip", "J", "master-clock filmstrip context", { id: "mix.auto.film" }),
        leaf(".awave", "J", "music waveform context on the shared clock", { id: "mix.auto.wave" }),
        leaf(".autoruler", "U", "automation seek ruler", { id: "mix.auto.ruler" }),
        pane(".alwrap", "mix.auto.wrap", [
          leaf(".autolanes", "U", "automation lane editing surface", { id: "mix.auto.lanes" }),
          leaf(".ovzone", "J", "sequence overview context under automation", { id: "mix.auto.overview" }),
        ], grid()),
        leaf(".uptl-foot", "J", "automation status and beat-grid control", { id: "mix.auto.foot" }),
      ], grid()),
      pane(".area-dev", "mix.dev", [
        leaf(".s-head", "J", "selected device header", { id: "mix.dev.head" }),
        leaf(".eqwrap", "U", "EQ response plot", { id: "mix.dev.eqplot" }),
        leaf(".cmpwrap", "U", "compressor transfer plot and GR meter", { id: "mix.dev.cmpplot" }),
        pane(".scroll", "mix.dev.scroll", [
          pane(".s-body", "mix.dev.params", [
            leaf(".prop", "U", "device parameter row", { id: "mix.dev.param" }),
          ], grid("parameter row distribution")),
        ], autoResidual("device scroll remainder")),
        leaf(".dauto-sec", "U", "device automation readout", { id: "mix.dev.autoread" }),
      ], grid()),
      pane(".area-mixer", "mix.mixer", [
        pane(".mixer", "mix.mixer.mixer", [
          leaf(".mhead", "J", "mixer strip legend", { id: "mix.mixer.head" }),
          pane(".chanrow2", "mix.mixer.row", [
            leaf(".chans", "U", "channel strips with faders/meters/pan", { id: "mix.mixer.channels" }),
            pane(".m-side", "mix.mixer.side", [
              pane(".rmon", "mix.mixer.monitor", [viewerPane("mix.mixer")], grid()),
              leaf(".mout", "U", "master out meter and monitor controls", { id: "mix.mixer.master" }),
            ], grid()),
          ], grid()),
        ], grid()),
      ], grid()),
    ], grid()),
    pane(".main-vars", "vars", [
      pane(".area-vars", "vars.editor", [
        leaf(".s-head", "J", "variable collection header and dirty state", { id: "vars.head" }),
        pane(".scroll", "vars.scroll", [
          leaf(":scope > .sec-title", "J", "variable editor section label", { id: "vars.section" }),
          leaf(":scope > .vrow", "U", "variable value/binding row", { id: "vars.value" }),
          leaf(":scope > .bindrow", "U", "binding and instance-override row", { id: "vars.binding" }),
          leaf(":scope > .onscreen", "J", "instances live at the shared clock", { id: "vars.onscreen" }),
          leaf(":scope > div:last-of-type", "J", "editor scope note", { id: "vars.note" }),
        ], autoResidual("variable editor scroll remainder")),
      ], grid()),
      pane(".area-outs", "vars.outs", [
        pane(".outcell", "vars.outcell", [
          leaf(".s-head", "J", "output sequence header and overlay toggle", { id: "vars.out.head" }),
          viewerPane("vars.out"),
          leaf(".outmeta", "J", "output local clock and clip metadata", { id: "vars.out.meta" }),
          leaf(".ovzone", "J", "per-output sequence overview", { id: "vars.out.overview" }),
          leaf(".outidle", "J", "out-of-range output badge", { id: "vars.out.idle" }),
        ], grid()),
      ], grid()),
      pane(".area-seek", "vars.seek", [
        leaf(".ticks", "U", "shared master seek ruler", { id: "vars.seek.ruler" }),
        leaf(".seeknote", "J", "shared-clock/timebase note", { id: "vars.seek.note" }),
      ], grid()),
    ], grid()),
  ], grid()),
  pane(":scope > .status", "chrome.status", [
    leaf(":scope > span", "U", "shared selection/view/trims state readout", { id: "chrome.status" }),
  ], chromeResidual()),
], grid());
export const TREE: SpaceNode = buildTree(false);
export const TREE_SPACE: SpaceNode = buildTree(true);
/* The measurement function is serialized into the page. It partitions each
   pane into leaf zones plus residual rectangles; no DOM area is counted twice. */
const MEASURE_SOURCE = measureSpace.toString();
// Playwright serializes function arguments, so pass the source and config as
// data and eval the source inside the page. This keeps large TREE configs
// intact (embedding them in the evaluate string corrupts the payload).
const measureInPage = (page: any, cfg: unknown) =>
  page.evaluate(([src, c]: [string, unknown]) => {
    // eslint-disable-next-line no-eval
    const fn = eval(`(${src})`) as (config: unknown) => unknown;
    return fn(c);
  }, [MEASURE_SOURCE, cfg] as [string, unknown]);


const STATES = [
  { id: "edit-initial", scene: "edit", query: "" },
  { id: "edit-selected", scene: "edit", query: "", actions: "editSelected" },
  { id: "edit-precision", scene: "edit", query: "t=40&sel=clip", actions: "editPrecision" },
  { id: "edit-pinned", scene: "edit", query: "t=20" },
  { id: "mix-initial", scene: "mix", query: "" },
  { id: "mix-device", scene: "mix", query: "", actions: "mixDevice" },
  { id: "mix-fader", scene: "mix", query: "", actions: "mixFader" },
  { id: "vars-initial", scene: "vars", query: "" },
  { id: "vars-edited", scene: "vars", query: "", actions: "varsEdited" },
  { id: "vars-located", scene: "vars", query: "", actions: "varsLocated" },
] as const;

async function applyStateAction(page: any, action?: string) {
  if (!action) return;
  const seekRuler = async (selector: string, frac: number) => {
    const box = await page.locator(selector).boundingBox();
    if (box) await page.mouse.click(box.x + box.width * frac, box.y + box.height / 2);
    await page.waitForTimeout(160);
  };
  if (action === "editSelected") {
    await page.click('.clip[data-clip="n-lt2"]'); await page.waitForTimeout(140);
    await page.click('.lrow[data-node="lt-ext"]'); await page.waitForTimeout(140);
    await seekRuler(".uptl-ruler .ticks", 40 / 90);
  } else if (action === "editPrecision") {
    await page.click('.lrow[data-node="rig"]'); await page.waitForTimeout(140);
    await page.click('[data-act="curvemode"][data-m="speed"]'); await page.waitForTimeout(140);
    await page.click('[data-act="tlzoom"][data-z="4"]'); await page.waitForTimeout(160);
    await page.evaluate(() => { const r = document.querySelector(".uptl-rows .tlsync") as HTMLElement | null; if (r) r.scrollLeft = (r.scrollWidth - r.clientWidth) * 0.45; });
    await page.waitForTimeout(160);
  } else if (action === "mixDevice") {
    await page.click('.rnode:has-text("Compressor")'); await page.waitForTimeout(160);
  } else if (action === "mixFader") {
    const fader = page.locator('.fader[data-fader="a1"]');
    const bb = await fader.boundingBox();
    if (bb) await page.mouse.click(bb.x + bb.width / 2, bb.y + bb.height * 0.3);
    await page.waitForTimeout(160);
    await seekRuler(".autoruler .ticks", 40 / 90);
  } else if (action === "varsEdited") {
    await page.fill('input[data-vkey="product_name"]', "NOVA ONE Ultra");
    await page.dispatchEvent('input[data-vkey="product_name"]', "change");
    await page.waitForTimeout(160);
    await page.click('#modeswitch button[data-m="en"]'); await page.waitForTimeout(160);
  } else if (action === "varsLocated") {
    await page.click('.vloc[data-act="varloc"][data-comp="LowerThird_Brand"]'); await page.waitForTimeout(220);
  }
}

// space-ledger.schema.json 相当の形を script 内で検証する(#518 S1)。
// 全 zone が排他的分類・用途根拠・幾何・証跡フィールドを持つことを要求し、
// 違反は state JSON の schemaViolations として残す(未分類を黙って通さない)。
const REQUIRED_ZONE_FIELDS = ["id", "sel", "kind", "x", "y", "w", "h", "area", "cls", "purpose", "task", "target", "function", "minimumBasis", "counterfactual", "evidence"] as const;
const validateLedger = (result: any): string[] => {
  const violations: string[] = [];
  for (const z of result.zones || []) {
    for (const f of REQUIRED_ZONE_FIELDS) if (z[f] === undefined || z[f] === null || z[f] === "") violations.push(`${z.id || "?"}:missing ${f}`);
    if (!["U", "J", "W", "X"].includes(z.cls)) violations.push(`${z.id}:bad cls ${z.cls}`);
    if (!(z.area > 0)) violations.push(`${z.id}:non-positive area`);
  }
  if (result.totals.ledgerErrorPct > 0.5) violations.push(`ledgerError ${result.totals.ledgerErrorPct}% exceeds 0.5% gate`);
  return violations;
};

async function measureState(browser: any, layout: string, vp: any, state: any) {
  const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.dpr || 1 });
  const errs: string[] = [];
  page.on("pageerror", (e: any) => errs.push(String(e)));
  page.on("console", (m: any) => { if (m.type() === "error") errs.push(m.text()); });
  const q = new URLSearchParams({ scene: state.scene, layout });
  for (const [k, v] of new URLSearchParams(state.query || "")) q.set(k, v);
  await page.goto(`${BASE}/unified-production.html?${q}`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(450);
  await applyStateAction(page, (state as any).actions);
  await page.waitForTimeout(220);
  const result = await measureInPage(page, { root: layout === "current" ? TREE : TREE_SPACE, task: state.id, target: state.scene });
  // simultaneous production targets: actionable elements whose center is
  // actually hit-testable (visible, unclipped, unoccluded). This is the
  // quantitative basis for the "4K adds operable capacity, not a scaled UI"
  // claim — a bigger viewport must expose more addressable targets on the
  // same fixture, not just larger pixels (#518 S2).
  const targets = await page.evaluate(() => {
    const sel = ".clip,.lrow,.rnode,.vrow,.bindrow,.vloc,.fader,.kkey,.kfl,.prop,.outcell,.ckdot,.audot";
    let visible = 0, total = 0;
    for (const el of document.querySelectorAll(sel)) {
      const r = el.getBoundingClientRect();
      if (r.width < 6 || r.height < 6) continue;
      total++;
      const cx = Math.min(Math.max(r.x + r.width / 2, 1), window.innerWidth - 1);
      const cy = Math.min(Math.max(r.y + r.height / 2, 1), window.innerHeight - 1);
      const stack = document.elementsFromPoint(cx, cy);
      if (stack.some((n) => n === el || el.contains(n))) visible++;
    }
    return { visible, total };
  });
  const schemaViolations = validateLedger(result);
  const file = `${state.id}-${vp.tag}-${layout}.json`;
  writeFileSync(`${OUT}/states/${file}`, JSON.stringify({ state: state.id, scene: state.scene, layout, viewport: vp, jsErrors: errs, schemaViolations, targets, ...result }, null, 2) + "\n");
  // classification mask: every ledger rect tinted by class; waste mask keeps
  // only W/X hot and dims the rest so recoverable area reads at a glance.
  const masks = await page.evaluate((zones: any[]) => {
    const colors: Record<string, string> = { U: "rgba(80,140,255,.34)", J: "rgba(80,220,140,.30)", W: "rgba(255,70,70,.48)", X: "rgba(255,190,60,.55)" };
    const waste = zones.filter((z) => z.cls === "W" || z.cls === "X");
    const svgFor = (list: any[], dimOthers: boolean) => {
      const rects = list.map((z) => `<rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" fill="${colors[z.cls] || "#fff"}" stroke="rgba(0,0,0,.25)" stroke-width="1"><title>${z.id} · ${z.cls} · ${Math.round(z.area)}px² · ${z.purpose}</title></rect>`).join("");
      const bg = dimOthers ? `<rect x="0" y="0" width="${innerWidth}" height="${innerHeight}" fill="rgba(255,255,255,.72)"/>` : "";
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${innerWidth}" height="${innerHeight}" viewBox="0 0 ${innerWidth} ${innerHeight}">${bg}${rects}</svg>`;
    };
    return { all: svgFor(zones, false), waste: svgFor(waste, true) };
  }, result.zones);
  await page.evaluate((svgs: any) => {
    const host = document.createElement("div");
    host.id = "space-eval-overlay";
    host.style.cssText = "position:fixed;inset:0;z-index:2147483647;pointer-events:none";
    host.innerHTML = svgs.all;
    document.body.appendChild(host);
  }, masks);
  await page.screenshot({ path: `${OUT}/masks/mask-${state.id}-${vp.tag}-${layout}.png` });
  await page.evaluate((svgs: any) => {
    const host = document.getElementById("space-eval-overlay");
    if (host) host.innerHTML = svgs.waste;
  }, masks);
  await page.screenshot({ path: `${OUT}/masks/waste-${state.id}-${vp.tag}-${layout}.png` });
  await page.evaluate(() => document.getElementById("space-eval-overlay")?.remove());
  await page.close();
  console.log(`${state.id}/${vp.tag}/${layout}: U=${Math.round(result.totals.U)} J=${Math.round(result.totals.J)} W=${Math.round(result.totals.W)} X=${Math.round(result.totals.X)} err=${result.totals.ledgerErrorPct.toFixed(3)}% js=${errs.length} schema=${schemaViolations.length}`);
  return result;
}

const OPS_SOURCE = `(() => {
  window.__ops = { pointerPath: 0, clicks: 0, keys: 0, drags: 0, scrolls: 0, scrollDelta: 0, sceneSwitches: 0, pointerDowns: 0, fitts: [], last: null, down: null, movedSinceDown: 0 };
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const pt = (e) => ({ x: e.clientX, y: e.clientY });
  const targetInfo = (el) => {
    if (!el || !el.getBoundingClientRect) return null;
    const r = el.getBoundingClientRect();
    return { we: Math.max(8, Math.min(r.width, r.height)), w: r.width, h: r.height, x: r.x + r.width / 2, y: r.y + r.height / 2, label: (el.tagName || '') + '.' + String(el.className || '').split(' ').slice(0, 2).join('.') };
  };
  document.addEventListener('pointermove', (e) => {
    const o = window.__ops, p = pt(e);
    if (o.last) o.pointerPath += dist(o.last, p);
    if (o.down) { o.movedSinceDown += dist(o.down.last || o.down.pt, p); o.down.last = p; }
    o.last = p;
  }, true);
  document.addEventListener('pointerdown', (e) => {
    const o = window.__ops, p = pt(e); o.pointerDowns++; o.down = { pt: p, last: p, t: e.timeStamp }; o.movedSinceDown = 0;
  }, true);
  document.addEventListener('pointerup', (e) => {
    const o = window.__ops;
    if (o.down && o.movedSinceDown > 8) o.drags++;
    o.down = null;
  }, true);
  document.addEventListener('click', (e) => {
    const o = window.__ops; o.clicks++;
    const t = targetInfo(e.target);
    const from = o.last || { x: e.clientX, y: e.clientY };
    if (t) o.fitts.push({ d: dist(from, t), we: t.we, label: t.label });
    if (e.target && e.target.closest && e.target.closest('.js-scene')) o.sceneSwitches++;
  }, true);
  document.addEventListener('keydown', () => { window.__ops.keys++; }, true);
  document.addEventListener('wheel', (e) => { window.__ops.scrolls++; window.__ops.scrollDelta += Math.abs(e.deltaY) + Math.abs(e.deltaX); }, { passive: true, capture: true });
})()`;

async function runOps(browser: any, layout: string, vp: any) {
  const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.dpr || 1 });
  const errs: string[] = [];
  page.on("pageerror", (e: any) => errs.push(String(e)));
  await page.addInitScript(OPS_SOURCE);
  const q = new URLSearchParams({ scene: "edit", layout });
  await page.goto(`${BASE}/unified-production.html?${q}`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(500);
  await page.evaluate(OPS_SOURCE);
  // edit task: curve mode on the default rig selection -> layer/clip select
  // -> timeline zoom -> seek (curve controls only exist for curve sources)
  await page.click('.lrow[data-node="rig"]'); await page.waitForTimeout(120);
  await page.click('[data-act="curvemode"][data-m="speed"]'); await page.waitForTimeout(120);
  await page.click('[data-act="curvemode"][data-m="value"]'); await page.waitForTimeout(120);
  await page.click('.clip[data-clip="n-lt2"]'); await page.waitForTimeout(120);
  await page.click('.lrow[data-node="lt-ext"]'); await page.waitForTimeout(120);
  await page.click('[data-act="tlzoom"][data-z="4"]'); await page.waitForTimeout(140);
  const ticks = await page.locator(".uptl-ruler .ticks").boundingBox();
  if (ticks) await page.mouse.click(ticks.x + ticks.width * (40 / 90), ticks.y + ticks.height / 2);
  await page.waitForTimeout(140);
  await page.click('[data-act="tlzoom"][data-z="1"]'); await page.waitForTimeout(120);
  // mix task: device select -> param edit -> fader -> automation seek
  await page.click('.js-scene[data-scene="mix"]'); await page.waitForTimeout(220);
  await page.click('.rnode:has-text("Compressor")'); await page.waitForTimeout(140);
  const thr = page.locator('.area-dev .prop', { hasText: 'Threshold' }).locator('.p-value');
  await thr.click(); await page.waitForTimeout(100);
  await page.locator('.area-dev .p-value input').fill('-18 dB');
  await page.locator('.area-dev .p-value input').press('Enter'); await page.waitForTimeout(160);
  const fader = page.locator('.fader[data-fader="a1"]'); const fb = await fader.boundingBox();
  if (fb) await page.mouse.click(fb.x + fb.width / 2, fb.y + fb.height * 0.3);
  await page.waitForTimeout(140);
  const aticks = await page.locator(".autoruler .ticks").boundingBox();
  if (aticks) await page.mouse.click(aticks.x + aticks.width * (40 / 90), aticks.y + aticks.height / 2);
  await page.waitForTimeout(140);
  // vars task: edit value -> EN mode -> locate binding -> annotate -> back
  await page.click('.js-scene[data-scene="vars"]'); await page.waitForTimeout(220);
  await page.fill('input[data-vkey="product_name"]', "NOVA ONE Ultra");
  await page.dispatchEvent('input[data-vkey="product_name"]', "change"); await page.waitForTimeout(140);
  await page.click('#modeswitch button[data-m="en"]'); await page.waitForTimeout(140);
  await page.click('.vloc[data-act="varloc"][data-comp="LowerThird_Brand"]'); await page.waitForTimeout(180);
  await page.click('[data-act="annotate"]'); await page.waitForTimeout(140);
  await page.click('.js-scene[data-scene="edit"]'); await page.waitForTimeout(180);
  const ops = await page.evaluate(() => (window as any).__ops);
  const proof = await page.evaluate(() => ({
    scene: document.querySelector("#scene .main-edit, #scene .main-mix, #scene .main-vars")?.className || null,
    selname: document.querySelector('[data-live="selname"]')?.textContent || null,
    devHead: document.querySelector(".area-dev .s-head")?.textContent || null,
    vtitle: document.querySelector(".outcell .vtitle")?.textContent || null,
  }));
  const fitts = (ops.fitts || []).map((f: any) => ({ ...f, id: Math.log2(1 + f.d / Math.max(1, f.we)) }));
  const summary = {
    layout, viewport: `${vp.width}x${vp.height}`, jsErrors: errs,
    pointerPath: Math.round(ops.pointerPath || 0),
    clicks: ops.clicks || 0, keys: ops.keys || 0, drags: ops.drags || 0,
    scrolls: ops.scrolls || 0, scrollDelta: Math.round(ops.scrollDelta || 0),
    sceneSwitches: ops.sceneSwitches || 0, pointerDowns: ops.pointerDowns || 0,
    fittsMeanId: fitts.length ? +(fitts.reduce((a: number, f: any) => a + f.id, 0) / fitts.length).toFixed(3) : null,
    fitts, proof,
  };
  writeFileSync(`${OUT}/ops/ops-${vp.tag}-${layout}.json`, JSON.stringify(summary, null, 2) + "\n");
  console.log(`ops ${vp.tag}/${layout}: path=${summary.pointerPath}px clicks=${summary.clicks} drags=${summary.drags} scrolls=${summary.scrolls} scenes=${summary.sceneSwitches}`);
  await page.close();
}

// Negative cases from the measurement contract (#518 S1): each synthetic
// DOM must be classified honestly — hidden DOM contributes nothing,
// blank space surfaces as W, overlapping zones break the ledger gate,
// undeclared surfaces fall into residual (never silently U), and regions
// without a purpose stay X.
async function negTest(browser: any) {
  const vp = { width: 800, height: 500 };
  const baseTree = (paneSel: string, children: SpaceNode[], residual?: SpaceNode["residual"]): SpaceNode =>
    ({ kind: "pane", sel: ":root", id: "root", children: [pane(paneSel, "p", children, residual || grid())], residual: grid() });
  const cases: { name: string; html: string; tree: SpaceNode; check: (r: any) => string | null }[] = [
    {
      name: "hidden-dom",
      html: `<div class="p" style="position:fixed;inset:0;display:flex"><div class="vis" style="width:200px;height:200px"></div><div class="hid" style="display:none;width:600px;height:400px"></div></div>`,
      tree: baseTree(".p", [leaf(".vis", "U", "visible control"), leaf(".hid", "U", "hidden element must not count")]),
      check: (r) => r.zones.some((z: any) => z.sel === ".hid" && z.area > 1) ? "hidden element counted" : null,
    },
    {
      name: "huge-blank",
      html: `<div class="p" style="position:fixed;inset:0;display:flex;align-items:center;justify-content:center"><div class="frame" style="width:100px;height:100px"></div></div>`,
      tree: baseTree(".p", [leaf(".frame", "U", "frame")], wrapResidual()),
      check: (r) => r.zones.some((z: any) => z.cls === "W" && z.category === "blank") ? null : "blank residual not classified W",
    },
    {
      name: "overlap",
      html: `<div class="p" style="position:fixed;inset:0"><div class="a" style="position:absolute;left:0;top:0;width:600px;height:400px"></div><div class="b" style="position:absolute;left:100px;top:100px;width:600px;height:400px"></div></div>`,
      tree: baseTree(".p", [leaf(".a", "U", "first"), leaf(".b", "U", "second overlaps first")]),
      check: (r) => r.totals.ledgerErrorPct > 0.5 ? null : `overlap not detected (err=${r.totals.ledgerErrorPct}%)`,
    },
    {
      name: "undeclared-surface",
      html: `<div class="p" style="position:fixed;inset:0;display:flex"><div class="declared" style="width:300px;height:500px"></div><div class="mystery" style="flex:1"></div></div>`,
      tree: baseTree(".p", [leaf(".declared", "U", "declared work surface")]),
      check: (r) => {
        const u = r.zones.filter((z: any) => z.cls === "U").reduce((a: number, z: any) => a + z.area, 0);
        return u <= 300 * 500 * 1.01 ? null : "undeclared area counted as U";
      },
    },
    {
      name: "unclassified-residual",
      html: `<div class="p" style="position:fixed;inset:0;display:flex"><div class="a" style="width:200px;height:200px"></div></div>`,
      tree: ({ kind: "pane", sel: ":root", id: "root", children: [pane(".p", "p", [leaf(".a", "U", "work")], undefined)], residual: grid() }) as SpaceNode,
      check: (r) => r.zones.some((z: any) => z.cls === "X") ? null : "residual without purpose not kept X",
    },
    {
      name: "clipped-occlusion",
      html: `<div class="p" style="position:fixed;inset:0;overflow:hidden"><div class="clip" style="width:1200px;height:800px"></div><div class="vis" style="position:absolute;left:0;top:0;width:100px;height:100px"></div></div>`,
      tree: baseTree(".p", [leaf(".clip", "U", "full-size but pane-clipped"), leaf(".vis", "U", "visible")]),
      check: (r) => {
        const z = r.zones.find((z: any) => z.sel === ".clip");
        return z && z.area <= 800 * 500 * 1.01 ? null : "clipped element over-counted";
      },
    },
  ];
  let failed = 0;
  for (const c of cases) {
    const page = await browser.newPage({ viewport: vp });
    await page.setContent(`<body style="margin:0">${c.html}</body>`);
    const result: any = await measureInPage(page, { root: c.tree, task: "neg-test", target: c.name });
    const problem = c.check(result);
    if (problem) { failed++; console.log(`neg-test ${c.name}: FAIL — ${problem}`); }
    else console.log(`neg-test ${c.name}: PASS (zones=${result.zones.length} W=${Math.round(result.totals.W)} X=${Math.round(result.totals.X)} err=${result.totals.ledgerErrorPct.toFixed(3)}%)`);
    await page.close();
  }
  if (failed) process.exit(1);
}

async function selfTest(browser: any) {
  const page = await browser.newPage();
  await page.setContent(`<div class="upapp" style="position:fixed;inset:0;display:grid;grid-template-rows:40px 1fr 30px"><header class="topbar" style="display:flex"><span class="projname">P</span><span class="spacer"></span><div class="tc">00:00</div></header><main id="scene"><div class="main-edit" style="display:grid;grid-template-columns:1fr 1fr 200px;grid-template-rows:1fr 1fr;height:100%"><section class="surface area-program" style="display:flex;flex-direction:column"><div class="s-head">H</div><div class="upviewer-wrap" style="flex:1;display:flex;align-items:center;justify-content:center;padding:20px"><div class="upviewer" style="width:200px;height:112px"></div></div><div class="vtrans">T</div></section><section class="surface area-compcol"><div class="s-head">C</div><div class="comp-view"><div class="upviewer-wrap"><div class="upviewer" style="width:200px;height:112px"></div></div></div></section><aside class="surface area-insp"><div class="panel" style="display:flex;flex-direction:column;height:100%"><div class="panel-head">I</div><div class="panel-body" style="flex:1;overflow:auto"><div class="section" style="height:80px">S</div></div></div></aside><section class="surface area-timeline"><div class="uptl" style="display:flex;flex-direction:column;height:100%"><div class="uptl-ruler">R</div><div class="uptl-body"><div class="uptl-heads">H</div><div class="uptl-rows">L</div></div><div class="uptl-foot">F</div></div></section></div></main><footer class="status" style="display:flex"><span>A</span><span>B</span></footer></div>`);
  await page.setViewportSize({ width: 800, height: 500 });
  let result: any;
  try {
    result = await measureInPage(page, { root: TREE, task: "self-test", target: "synthetic" });
  } catch (e) {
    console.log("self-test evaluate threw:", String(e).slice(0, 500));
    throw e;
  }
  const total = result.totals.sum, area = result.totals.A;
  const ok = Math.abs(total - area) / area < 0.005 && result.zones.some((z: any) => z.cls === "W") && result.zones.every((z: any) => z.area >= 0);
  console.log(`self-test zones=${result.zones.length} sum=${Math.round(total)} area=${area} ledgerError=${result.totals.ledgerErrorPct.toFixed(3)}% ok=${ok}`);
  await page.close();
  if (!ok) process.exit(1);
}

if (import.meta.main) {
const browser = await chromium.launch({ channel: "chrome" });
try {
  if (process.argv.includes("--self-test")) {
    await selfTest(browser);
  } else if (process.argv.includes("--neg-test")) {
    await negTest(browser);
  } else {
    const states = ONLY ? STATES.filter((s) => s.id === ONLY || s.id.startsWith(ONLY)) : STATES;
    for (const layout of LAYOUTS) {
      for (const vp of VIEWPORTS) {
        for (const state of states) await measureState(browser, layout, vp, state);
        await runOps(browser, layout, vp);
      }
    }
    const rows = [];
    for (const layout of LAYOUTS) for (const vp of VIEWPORTS) {
      const ops = JSON.parse(readFileSync(`${OUT}/ops/ops-${vp.tag}-${layout}.json`, "utf8"));
      rows.push({ layout, viewport: ops.viewport, pointerPath: ops.pointerPath, clicks: ops.clicks, keys: ops.keys, drags: ops.drags, scrolls: ops.scrolls, sceneSwitches: ops.sceneSwitches, fittsMeanId: ops.fittsMeanId });
    }
    writeFileSync(`${OUT}/ops-summary.csv`, "layout,viewport,pointer_path_px,clicks,keys,drags,scrolls,scene_switches,fitts_mean_id\n" + rows.map((r) => [r.layout, r.viewport, r.pointerPath, r.clicks, r.keys, r.drags, r.scrolls, r.sceneSwitches, r.fittsMeanId ?? ""].join(",")).join("\n") + "\n");
    const manifest = { generatedAt: new Date().toISOString(), headCommit: execSync("git rev-parse HEAD", { cwd: ROOT }).toString().trim(), artifactCommit: execSync("git log -1 --format=%H -- mockups/unified-production.html", { cwd: ROOT }).toString().trim(), branch: execSync("git rev-parse --abbrev-ref HEAD", { cwd: ROOT }).toString().trim(), base: BASE, layouts: LAYOUTS, viewports: VIEWPORTS, states: STATES.map((s) => s.id), out: OUT };
    writeFileSync(`${OUT}/manifest.json`, JSON.stringify(manifest, null, 2) + "\n");
  }
} finally {
  await browser.close();
}
}
