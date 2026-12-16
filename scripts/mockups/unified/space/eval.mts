// Space-efficiency evaluator for mockups/unified-production.html (#518).
// Measures the rendered DOM as an exclusive U/J/W/X area ledger, writes
// per-state JSON/CSV, classification masks, waste masks, and operation-cost
// metrics. Requires playwright + Chrome and
// `python3 -m http.server 8473 -d mockups` running beforehand.
// Run: bun scripts/mockups/unified/spac./eval.mts [--layouts current,space]
//      bun scripts/mockups/unified/spac./eval.mts --self-test
//      bun scripts/mockups/unified/spac./eval.mts --neg-test

import { chromium } from "playwright";
import { execSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { measureSpace } from "./measure.mjs";

const ROOT = new URL("../../../../", import.meta.url).pathname;
export const BASE = process.env.SPACE_EVAL_BASE || "http://localhost:8473";
export const OUT = process.env.SPACE_EVAL_OUT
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
export const VIEWPORTS = [
  { width: 3840, height: 2160, tag: "4k", dpr: 1 },
  { width: 2560, height: 1440, tag: "qhd", dpr: 1 },
  { width: 1920, height: 1080, tag: "fhd", dpr: 1 },
].filter((v) => !arg("viewports", "") || arg("viewports", "").split(",").includes(v.tag));
// Baseline is the frozen pre-#518 artifact (mockups/unified-production.html
// @ 0bc16fd, parent of the first #518 commit). Candidate fixes must not
// rewrite it, so `current` measurements load this file, not ?layout=current
// on the evolving mockup. The frozen file predates ?dense=1, so the dense
// fixture state is candidate-only.
export const BASELINE_FILE = "unified-production.prev.html";
export const BASELINE_COMMIT = "0bc16fde64a6efc36661c8085f6553ac607b4caa";
export const pageUrl = (layout: string, params: URLSearchParams) => {
  if (layout === "current") {
    params.delete("layout");
    return `${BASE}/${BASELINE_FILE}?${params}`;
  }
  return `${BASE}/unified-production.html?${params}`;
};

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
  maxArea?: number;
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
  ({ mode: "wrap", cls: "W", category: "blank", purpose: "viewer matte bands around the fixed-aspect frame", minimumBasis: "only the frame and its overlay controls are required; a band is justified only when a shrink/reallocation experiment proves it irreducible", counterfactual: "move monitor chrome into the bands, resize the pane, or reallocate the recovered area" });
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
  leaf(".vopts", "U", "preview display options (safe area, guides, alpha, grid)", { id: "edit.program.vopts" }),
  leaf(".vtrans", "U", "program transport and sequence readout", { id: "edit.program.transport" }),
];

const compCurvePane = (): SpaceNode => pane(".comp-curve", "edit.comp.curve", [
  leaf(".ktl", "U", "comp keyframe strip for direct key editing", { id: "edit.comp.keystrip" }),
  leaf(".curvebox", "U", "value/speed curve precision surface", { id: "edit.comp.curvebox" }),
  leaf(".kf4k", "U", "4K keyframe list for precise key selection", { id: "edit.comp.kflist" }),
], grid());

const buildTree = (space: boolean, focus = false): SpaceNode => pane(".upapp", "app", [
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
          // focus docks the curve editor in its own .area-curve column;
          // every other layout stacks it under the comp viewer
          ...(focus ? [] : [compCurvePane()]),
        ], grid()),
      ], grid()),
      // focus only: dedicated curve column beside the comp viewer — the
      // leaf ids stay edit.comp.* so zones compare across layouts
      ...(focus ? [pane(".area-curve", "edit.curve", [
        leaf(".s-head", "J", "curve column header", { id: "edit.curve.head" }),
        compCurvePane(),
      ], grid())] : []),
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
          // near >=2560 folds the add-track affordance into the timeline
          // footer row inside .uptl-rows — a separate full-width strip was
          // ~100k px² of blank chrome at 4K.
          // Candidates dock zoom/clock controls inside the lane-head column
          // (.uptl-hfoot); the dedicated footer strip is baseline-only.
          ...(space ? [] : [leaf(".uptl-foot", "J", "timeline status and zoom controls", { id: "edit.timeline.foot" })]),
        ], grid()),
      ], grid()),
    ], grid()),
    pane(".main-mix", "mix", [
      pane(".area-route", "mix.route", [
        leaf(".s-head", "J", "signal chain title and selection context", { id: "mix.route.head" }),
        pane(".rgraph", "mix.route.graph", space ? [
          pane(".rchain", "mix.route.chain", [
            leaf(".rnode", "U", "signal-chain node card with device params", { id: "mix.route.node" }),
          ], grid("inter-node card spacing")),
          leaf(".rmatrix", "U", "chain-wide device parameter matrix with live values", { id: "mix.route.matrix" }),
          leaf(".rsignal", "U", "live insert-chain signal level and GR readout", { id: "mix.route.signal" }),
          leaf(".rlegend", "J", "routing topology legend", { id: "mix.route.legend" }),
        ] : [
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
          leaf(":scope > .usgrouplist > .uselane", "U", "variable usage lane on the master clock", { id: "vars.usage" }),
          leaf(":scope > .onscreen", "J", "instances live at the shared clock", { id: "vars.onscreen" }),
          leaf(":scope > div:last-of-type", "J", "editor scope note", { id: "vars.note" }),
        ], autoResidual("variable editor scroll remainder")),
      ], grid()),
      pane(".area-outs", "vars.outs", [
        // near >=2560 only: propagation detail column (bound-comp live art);
        // absent in other layouts/widths (visibility filter)
        leaf(".outs-extra", "U", "bound-comp propagation detail with live art", { id: "vars.outs.propagation" }),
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
  // reclaimable workspace strip (near >=2560): collapsed = 34px chrome,
  // auto/expanded = real per-scene working surface. display:none outside
  // near, so non-near measurements skip it via the visibility filter.
  pane(":scope > .wsdock", "chrome.wsdock", [
    leaf(":scope > .wd-strip", "J", "workspace collapse/expand strip and content summary", { id: "chrome.wsdock.strip" }),
    leaf(":scope > .wd-body", "U", "reclaimable workspace surface — per-scene working context", { id: "chrome.wsdock.body" }),
  ], grid()),
  pane(":scope > .status", "chrome.status", [
    leaf(":scope > span", "U", "shared selection/view/trims state readout", { id: "chrome.status" }),
  ], chromeResidual()),
], grid());
export const TREE: SpaceNode = buildTree(false);
export const TREE_SPACE: SpaceNode = buildTree(true);
export const TREE_FOCUS: SpaceNode = buildTree(true, true);
export const treeFor = (layout: string): SpaceNode =>
  layout === "current" ? TREE : layout === "focus" || layout === "near" ? TREE_FOCUS : TREE_SPACE;
/* The measurement function is serialized into the page. It partitions each
   pane into leaf zones plus residual rectangles; no DOM area is counted twice. */
const MEASURE_SOURCE = measureSpace.toString();
// Playwright serializes function arguments, so pass the source and config as
// data and eval the source inside the page. This keeps large TREE configs
// intact (embedding them in the evaluate string corrupts the payload).
export const measureInPage = (page: any, cfg: unknown) =>
  page.evaluate(([src, c]: [string, unknown]) => {
    // eslint-disable-next-line no-eval
    const fn = eval(`(${src})`) as (config: unknown) => unknown;
    return fn(c);
  }, [MEASURE_SOURCE, cfg] as [string, unknown]);


export const STATES = [
  { id: "edit-initial", scene: "edit", query: "" },
  { id: "edit-dense", scene: "edit", query: "dense=1" },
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

export async function applyStateAction(page: any, action?: string) {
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
const rectOfZone = (z: any) => ({ x: z.x, y: z.y, r: z.x + z.w, b: z.y + z.h });
// Exclusive-union validation (#518 SE-04): pairwise zone overlap must be
// ~zero — the ledger claims every pixel exactly once.
const overlapArea = (zones: any[]): number => {
  const rs = zones.map(rectOfZone);
  let total = 0;
  for (let i = 0; i < rs.length; i++) {
    for (let j = i + 1; j < rs.length; j++) {
      const a = rs[i], b = rs[j];
      const w = Math.min(a.r, b.r) - Math.max(a.x, b.x);
      const h = Math.min(a.b, b.b) - Math.max(a.y, b.y);
      if (w > 0.5 && h > 0.5) total += w * h;
    }
  }
  return total;
};
// Largest connected waste region: union-find over W/X zones whose rects
// touch (<=2px gap). Reports the biggest single recoverable blob, which is
// the number a redesign must actually eliminate.
const maxConnectedWaste = (zones: any[]) => {
  const waste = zones.map((z, i) => ({ z, i })).filter(({ z }) => z.cls === "W" || z.cls === "X");
  const parent = waste.map((_, i) => i);
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  const rects = waste.map(({ z }) => rectOfZone(z));
  for (let i = 0; i < waste.length; i++) {
    for (let j = i + 1; j < waste.length; j++) {
      const a = rects[i], b = rects[j];
      if (Math.min(a.r, b.r) + 2 >= Math.max(a.x, b.x) && Math.min(a.b, b.b) + 2 >= Math.max(a.y, b.y)) {
        const ri = find(i), rj = find(j);
        if (ri !== rj) parent[ri] = rj;
      }
    }
  }
  const comp = new Map<number, { area: number; count: number }>();
  waste.forEach(({ z }, i) => {
    const r = find(i);
    const c = comp.get(r) || { area: 0, count: 0 };
    c.area += z.area; c.count++;
    comp.set(r, c);
  });
  let best = { area: 0, count: 0 };
  for (const c of comp.values()) if (c.area > best.area) best = c;
  return { area: Math.round(best.area), zones: best.count };
};
const paneKeyOf = (id: string) => id.replace(/::.*$/, "").split("/").filter(Boolean).slice(0, -1).join("/");
const aggregatesOf = (zones: any[]) => {
  const byPane = new Map<string, { U: number; J: number; W: number; X: number }>();
  const byCategory = new Map<string, number>();
  for (const z of zones) {
    const p = paneKeyOf(z.id) || "(root)";
    const a = byPane.get(p) || { U: 0, J: 0, W: 0, X: 0 };
    a[z.cls] += z.area;
    byPane.set(p, a);
    if (z.cls === "W" || z.cls === "X") byCategory.set(z.category || "?", (byCategory.get(z.category || "?") || 0) + z.area);
  }
  const round = (m: Map<string, any>) => Object.fromEntries([...m.entries()].map(([k, v]) => [k, typeof v === "number" ? Math.round(v) : v]));
  return { byPane: round(byPane), wasteByCategory: round(byCategory) };
};
const validateLedger = (result: any): string[] => {
  const violations: string[] = [];
  const seen = new Set<string>();
  for (const z of result.zones || []) {
    for (const f of REQUIRED_ZONE_FIELDS) if (z[f] === undefined || z[f] === null || z[f] === "") violations.push(`${z.id || "?"}:missing ${f}`);
    if (!["U", "J", "W", "X", "R"].includes(z.cls)) violations.push(`${z.id}:bad cls ${z.cls}`);
    if (!(z.area > 0)) violations.push(`${z.id}:non-positive area`);
    if (seen.has(z.id)) violations.push(`${z.id}:duplicate zone id`);
    seen.add(z.id);
  }
  const ov = overlapArea(result.zones || []);
  if (ov > (result.totals.A || 1) * 0.001) violations.push(`zone overlap ${Math.round(ov)}px² exceeds 0.1% of viewport`);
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
  await page.goto(pageUrl(layout, q), { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(450);
  await applyStateAction(page, (state as any).actions);
  await page.waitForTimeout(220);
  const result = await measureInPage(page, { root: treeFor(layout), task: state.id, target: state.scene });
  // Simultaneous production targets (#518 SE-04): for each actionable
  // category, count elements that are large enough AND topmost-hit-testable
  // at their centre — stack[0] must be the element itself or its own
  // descendant, so occluded targets do not count. Horizontal scroll
  // containers additionally report their visible time/row window, which is
  // the quantity that actually grows with viewport capacity.
  const targets = await page.evaluate(() => {
    const cats: Record<string, string> = {
      clip: ".clip", layer: ".lrow", device: ".rnode", varrow: ".vrow",
      bind: ".bindrow", vloc: ".vloc", fader: ".fader", automationKey: ".audot",
      curveKey: ".ckdot,.kfl,.kkey", prop: ".prop", outcell: ".outcell",
    };
    const actionable = (el: Element) => {
      const r = el.getBoundingClientRect();
      if (r.width < 6 || r.height < 6) return false;
      const cx = Math.min(Math.max(r.x + r.width / 2, 1), window.innerWidth - 1);
      const cy = Math.min(Math.max(r.y + r.height / 2, 1), window.innerHeight - 1);
      const top = document.elementsFromPoint(cx, cy)[0];
      return !!top && (top === el || el.contains(top));
    };
    // Effective hit region: sample a 3x3 grid over the element's
    // viewport-clipped rect; the fraction of points where the element (or
    // its descendant) is topmost approximates the truly clickable area.
    // A single centre-point test misses edge occlusion and off-viewport
    // clipping — the failure mode that mislabeled leg#8 in the first audit.
    const hitFrac = (el: Element) => {
      const r = el.getBoundingClientRect();
      const x0 = Math.max(r.x, 0), y0 = Math.max(r.y, 0);
      const x1 = Math.min(r.x + r.width, window.innerWidth), y1 = Math.min(r.y + r.height, window.innerHeight);
      if (x1 - x0 < 6 || y1 - y0 < 6) return 0;
      let hit = 0, n = 0;
      for (const fy of [0.25, 0.5, 0.75]) for (const fx of [0.25, 0.5, 0.75]) {
        const px = x0 + (x1 - x0) * fx, py = y0 + (y1 - y0) * fy;
        const top = document.elementsFromPoint(px, py)[0];
        n++;
        if (top && (top === el || el.contains(top))) hit++;
      }
      return hit / n;
    };
    const byCategory: Record<string, { total: number; actionable: number; hitAreaPx: number }> = {};
    let total = 0, act = 0, hitArea = 0;
    for (const [name, sel] of Object.entries(cats)) {
      let t = 0, a = 0, h = 0;
      for (const el of document.querySelectorAll(sel)) {
        const r = el.getBoundingClientRect();
        if (r.width < 6 || r.height < 6) continue;
        t++; total++;
        const hf = hitFrac(el);
        const visArea = Math.max(0, Math.min(r.x + r.width, window.innerWidth) - Math.max(r.x, 0))
          * Math.max(0, Math.min(r.y + r.height, window.innerHeight) - Math.max(r.y, 0));
        h += visArea * hf; hitArea += visArea * hf;
        if (actionable(el)) { a++; act++; }
      }
      byCategory[name] = { total: t, actionable: a, hitAreaPx: Math.round(h) };
    }
    const windows: Record<string, number> = {};
    for (const sel of [".uptl-rows .tlsync", ".panel-body", ".area-vars .scroll", ".area-dev .scroll"]) {
      const el = document.querySelector(sel) as HTMLElement | null;
      if (el && el.scrollWidth > el.clientWidth + 4) windows[sel] = +(el.clientWidth / el.scrollWidth).toFixed(3);
    }
    return { total, actionable: act, occluded: total - act, hitAreaPx: Math.round(hitArea), byCategory, scrollWindows: windows };
  });
  const schemaViolations = validateLedger(result);
  const agg = aggregatesOf(result.zones || []);
  const connectedWaste = maxConnectedWaste(result.zones || []);
  const overlap = overlapArea(result.zones || []);
  const enriched = { ...result, aggregates: agg, maxConnectedWaste: connectedWaste, overlapArea: Math.round(overlap) };
  const file = `${state.id}-${vp.tag}-${layout}.json`;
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
  // SE-04 target x op x hit-region x result: after the ledger and masks are
  // captured, exercise a bounded sample of real production targets and
  // verify each operation's postcondition. Ops run post-measurement so
  // selection/value mutations cannot contaminate the ledger.
  const targetsOps = await measureTargetOps(page, state.scene);
  writeFileSync(`${OUT}/states/${file}`, JSON.stringify({ state: state.id, scene: state.scene, layout, viewport: vp, jsErrors: errs, schemaViolations, targets, targetsOps, ...enriched }, null, 2) + "\n");
  await page.close();
  console.log(`${state.id}/${vp.tag}/${layout}: U=${Math.round(result.totals.U)} J=${Math.round(result.totals.J)} W=${Math.round(result.totals.W)} X=${Math.round(result.totals.X)} err=${result.totals.ledgerErrorPct.toFixed(3)}% js=${errs.length} schema=${schemaViolations.length}`);
  return result;
}

// Ops instrumentation (#518 SE-03). Registered ONCE via addInitScript —
// never re-evaluated in-page, so every event is counted exactly once.
// Each completed operation appends an ordered record {kind,label,start,end}
// so leg distances are computed between consecutive operation anchors,
// not between a click's pointer position and its own target center.
const OPS_SOURCE = `(() => {
  if (window.__ops) return;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const pt = (e) => ({ x: e.clientX, y: e.clientY });
  const label = (el) => {
    if (!el || !el.closest) return 'none';
    const t = el.closest('[data-act],.clip,.lrow,.rnode,.vrow,.bindrow,.vloc,.fader,.audot,.ckdot,.trimh,.js-scene,.kfl,.outcell,.tick,.chan,.prop,.btn') || el;
    const d = t.dataset || {};
    const bits = [t.tagName, ...String(t.className || '').split(' ').filter(Boolean).slice(0, 2)];
    const attrs = ['act','m','v','z','clip','node','scene','fader','comp','vkey','d'].filter((k) => d[k] !== undefined).map((k) => k + '=' + d[k]);
    return bits.join('.') + (attrs.length ? '[' + attrs.join(',') + ']' : '');
  };
  // Visible-region target anchor: the centre of the element's intersection
  // with the viewport, with the *visible* size. Elements wider than the
  // window (zoomed rulers) have DOM centres far outside the screen — using
  // them as leg anchors invents pointer travel that never happened. Legs
  // are anchored on real event client coordinates; this centre is kept
  // separately as the targeting reference (Fitts D / We).
  const visRect = (el) => {
    if (!el || !el.getBoundingClientRect || el.isConnected === false) return null;
    const r = el.getBoundingClientRect();
    const x0 = Math.max(r.left, 0), x1 = Math.min(r.right, innerWidth);
    const y0 = Math.max(r.top, 0), y1 = Math.min(r.bottom, innerHeight);
    if (x1 - x0 < 1 || y1 - y0 < 1) return null;
    return { w: x1 - x0, h: y1 - y0, x: (x0 + x1) / 2, y: (y0 + y1) / 2 };
  };
  const o = window.__ops = { pointerPath: 0, pointerDowns: 0, clicks: 0, keys: 0, drags: 0, scrolls: 0, scrollDelta: 0, sceneSwitches: 0, ops: [], last: null, down: null, moved: 0, lastWheel: 0, wheelPending: null, suppressClick: false };
  document.addEventListener('pointermove', (e) => {
    const p = pt(e);
    if (o.last) o.pointerPath += dist(o.last, p);
    if (o.down) { o.moved += dist(o.down.last || o.down.pt, p); o.down.last = p; }
    o.last = p;
  }, true);
  document.addEventListener('pointerdown', (e) => {
    const p = pt(e); o.pointerDowns++;
    o.down = { pt: p, last: p, target: e.target }; o.moved = 0; o.suppressClick = false;
  }, true);
  document.addEventListener('pointerup', (e) => {
    const p = pt(e);
    if (o.down) {
      if (o.moved > 8) {
        o.drags++;
        o.suppressClick = true;
        o.ops.push({ kind: 'drag', label: label(o.down.target), start: o.down.pt, end: p, d: Math.round(dist(o.down.pt, p)) });
      }
      o.down = null;
    }
  }, true);
  document.addEventListener('click', (e) => {
    if (o.suppressClick) { o.suppressClick = false; return; }
    o.clicks++;
    // The app re-renders DOM synchronously inside click handlers; a target
    // captured after detach measures as a 0×0 rect at the origin, which
    // corrupts the next leg's anchor. Fall back to the pointer point.
    const el = e.target;
    const t = visRect(el);
    const op = { kind: 'click', label: label(e.target), start: pt(e), end: pt(e), tc: t ? { x: t.x, y: t.y } : null, tw: t ? t.w : null, th: t ? t.h : null };
    const sc = e.target && e.target.closest && e.target.closest('.js-scene');
    if (sc) { op.scene = sc.dataset.scene; o.sceneSwitches++; }
    o.ops.push(op);
  }, true);
  document.addEventListener('keydown', (e) => {
    o.keys++;
    const p = o.last || { x: 0, y: 0 };
    o.ops.push({ kind: 'key', label: 'key:' + (e.key || '?'), start: p, end: p });
  }, true);
  document.addEventListener('wheel', (e) => {
    const now = performance.now();
    o.scrolls++; o.scrollDelta += Math.abs(e.deltaY) + Math.abs(e.deltaX);
    if (now - o.lastWheel > 300) {
      if (o.wheelPending) o.ops.push(o.wheelPending);
      o.wheelPending = { kind: 'scroll', label: label(e.target), start: pt(e), end: pt(e), dy: 0 };
    }
    if (o.wheelPending) { o.wheelPending.dy += e.deltaY; o.wheelPending.end = pt(e); }
    o.lastWheel = now;
  }, { passive: true, capture: true });
  window.__opsFlush = () => { if (o.wheelPending) { o.ops.push(o.wheelPending); o.wheelPending = null; } };
})()`;

// Leg metrics derived from the ordered op records: distance between the
// previous operation's end anchor and this operation's start anchor, both
// real event client coordinates. op.tc (visible-region target centre) is
// reported separately — it is a targeting reference, not a leg endpoint.
const legMetrics = (ops: any[]) => {
  const legs: any[] = [];
  let prevEnd: any = null;
  for (let i = 0; i < ops.length; i++) {
    const op = ops[i];
    const d = prevEnd ? Math.round(Math.hypot(op.start.x - prevEnd.x, op.start.y - prevEnd.y)) : 0;
    legs.push({ i, kind: op.kind, label: op.label, scene: op.scene, legPx: d, opPx: op.d ?? null, target: op.tc ? { x: Math.round(op.tc.x), y: Math.round(op.tc.y) } : null });
    prevEnd = op.end || op.start;
  }
  return legs;
};
// Corrected Fitts ID (#518 SE-03): D is the approach distance from the
// previous operation's end anchor (real pointer position) to this click's
// visible target centre; We is half the smaller *visible* target side
// (bounded below by 8px). Only click ops with a resolved visible centre
// qualify.
const fittsMetrics = (ops: any[], legs: any[]) => {
  const out: any[] = [];
  for (let i = 0; i < ops.length; i++) {
    const op = ops[i];
    if (op.kind !== 'click' || op.tc == null || op.tw == null) continue;
    const prevEnd = i > 0 ? (ops[i - 1].end || ops[i - 1].start) : op.start;
    const D = Math.hypot(op.tc.x - prevEnd.x, op.tc.y - prevEnd.y);
    const we = Math.max(8, Math.min(op.tw, op.th) / 2);
    out.push({ i, label: op.label, d: Math.round(D), we: Math.round(we), id: +Math.log2(1 + D / we).toFixed(3) });
  }
  return out;
};

async function dragTo(page: any, fromSel: string, to: { x: number; y: number }, opts: { clickFirst?: boolean } = {}) {
  const box = await page.locator(fromSel).first().boundingBox();
  if (!box) return false;
  const sx = box.x + box.width / 2, sy = box.y + box.height / 2;
  await page.mouse.move(sx, sy);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(160);
  return true;
}
async function wheelOver(page: any, sel: string, dy: number) {
  const box = await page.locator(sel).first().boundingBox();
  if (!box) return;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.wheel(0, dy);
  await page.waitForTimeout(400); // exceed the 300ms scroll-burst window so consecutive gestures stay distinct ops
}
// Seek click that verifies the point actually lands on the seek surface:
// zoomed rulers extend past the viewport and sibling panes can overlap the
// edges, so a blind coordinate may dispatch to nothing (or to an overlay).
async function seekClick(page: any, rulerSel: string, frac?: number) {
  const box = await page.locator(`${rulerSel} .ticks`).first().boundingBox()
    || await page.locator(rulerSel).first().boundingBox();
  if (!box) return false;
  const vp = page.viewportSize() || { width: 1920, height: 1080 };
  const fracs = frac !== undefined ? [frac] : [0.44, 0.5, 0.3, 0.65, 0.2, 0.8, 0.12, 0.9];
  for (const f of fracs) {
    const cx = Math.min(Math.max(box.x + box.width * f, 8), vp.width - 8);
    const cy = Math.min(Math.max(box.y + box.height / 2, 8), vp.height - 8);
    const hit = await page.evaluate(([x, y, s]: number[]) => {
      const t = document.elementFromPoint(x, y) as HTMLElement | null;
      return !!t && !!t.closest(s);
    }, [cx, cy, rulerSel]);
    if (hit) { await page.mouse.click(cx, cy); await page.waitForTimeout(140); return true; }
  }
  return false;
}
// Deterministic seek for cross-layout comparison (#518): reset the lane
// scroll so the ruler's fraction maps identically in every layout, click
// the fraction that corresponds to the target timecode, then read back the
// shared clock. Postcondition tolerance is one frame.
const TC_RE = /^(\d+):(\d+):(\d+):(\d+)$/;
const tcToSec = (tc: string) => {
  const m = TC_RE.exec(tc.trim());
  return m ? Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 24 : NaN;
};
async function seekToTime(page: any, rulerSel: string, targetSec: number, durSec: number) {
  await page.evaluate((sel: string) => {
    const r = document.querySelector(`${sel}`) as HTMLElement | null;
    r?.closest('.tl-scroll, .scroll, .autolanes')?.scrollTo?.({ left: 0, top: 0 });
    (r?.closest('.uptl-rows')?.querySelector('.tlsync') as HTMLElement | null)?.scrollTo?.({ left: 0 });
    document.querySelectorAll('.tl-scroll').forEach((el) => (el as HTMLElement).scrollTo({ left: 0 }));
  }, rulerSel);
  await page.waitForTimeout(120);
  const hit = await seekClick(page, rulerSel, targetSec / durSec);
  await page.waitForTimeout(140);
  const sct = await page.evaluate(() => document.querySelector('[data-live="sct"]')?.textContent || '');
  return { hit, sct, sec: tcToSec(sct) };
}

// SE-04 target operations: each production target class gets a real
// operation with a verified postcondition. Elements are sampled across the
// rendered set (not just the first), each op runs against the live page,
// and the result is checked in the re-rendered DOM. Ops that mutate values
// restore them; ops run after measurement so the ledger is unaffected.
const sleepOps = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function measureTargetOps(page: any, scene: string) {
  type Def = {
    cat: string; sel: string; sample: number;
    sigSrc: string;                    // (el)=>string, evaluated in-page
    op: "click" | "drag" | "edit" | "seek" | "inspect";
    verifySrc: string;                 // (sig)=>bool-ish, evaluated in-page with sig bound
    drag?: { dx: number; dy: number };
  };
  const DEFS: Def[] = [
    { cat: "clip", sel: ".clip", sample: 5, sigSrc: "(el)=>el.dataset.clip||''",
      op: "click",
      verifySrc: "(sig)=>!!document.querySelector('.clip.sel[data-clip=\"'+sig+'\"]')" },
    { cat: "layer", sel: ".lrow", sample: 5, sigSrc: "(el)=>el.dataset.comp+'|'+el.dataset.node",
      op: "click",
      verifySrc: "(sig)=>{const[c,n]=sig.split('|');return !!document.querySelector('.lrow.sel[data-comp=\"'+c+'\"][data-node=\"'+n+'\"]')}" },
    { cat: "device", sel: ".rnode[data-act=\"devsel\"]", sample: 4, sigSrc: "(el)=>el.dataset.dev||''",
      op: "click",
      verifySrc: "(sig)=>!!document.querySelector('.rnode.sel[data-dev=\"'+sig+'\"]')" },
    { cat: "curveKey", sel: ".ckdot:not(.spd)", sample: 3, sigSrc: "(el)=>el.dataset.curve+'|'+el.dataset.ki",
      op: "drag", drag: { dx: 30, dy: -12 },
      verifySrc: "(sig)=>{const[c,i]=sig.split('|');return !!document.querySelector('.ckdot.sel[data-curve=\"'+c+'\"][data-ki=\"'+i+'\"]')}" },
    // Key selection is one capability with layout-dependent surfaces: the
    // frozen baseline offers the .kfl list rows, candidates offer the .ktl
    // strip diamonds (both retarget the curve and mark the key). Verify
    // whichever surface exists so dropping the redundant list is not
    // counted as a capability regression.
    { cat: "keySelect", sel: ".kfl, .ktl .kkey", sample: 4,
      sigSrc: "(el)=>el.classList.contains('kfl')?'kfl|'+el.dataset.curve+'|'+el.dataset.ki:'kkey|'+el.dataset.curve+'|'+el.dataset.kt",
      op: "click",
      verifySrc: `(sig)=>{const p=sig.split('|');
        if(p[0]==='kfl') return !!document.querySelector('.kfl.sel[data-curve="'+p[1]+'"][data-ki="'+p[2]+'"]');
        const cv=D.comps[editCompTarget().compName].curves[p[1]]; if(!cv) return false;
        const ki=cv.keys.findIndex(k=>Math.abs(k.t-Number(p[2]))<0.011);
        return ki>=0 && !!document.querySelector('.ckdot.sel[data-curve="'+p[1]+'"][data-ki="'+ki+'"]')}` },
    { cat: "automationKey", sel: ".audot", sample: 3, sigSrc: "(el)=>el.dataset.lane+'|'+el.dataset.ki",
      op: "drag", drag: { dx: 24, dy: 10 },
      verifySrc: "(sig)=>{const[l,i]=sig.split('|');return !!document.querySelector('.audot.sel[data-lane=\"'+l+'\"][data-ki=\"'+i+'\"]')}" },
    { cat: "fader", sel: ".fader[data-fader]", sample: 2, sigSrc: "(el)=>el.dataset.fader||''",
      op: "drag", drag: { dx: 0, dy: -0.3 },
      verifySrc: "(sig)=>true" }, // fader verify handled node-side via cap delta
    { cat: "prop", sel: ".prop .p-value.editable, .prop .p-value[data-act]", sample: 4, sigSrc: "(el)=>''",
      op: "inspect",
      verifySrc: "(sig)=>{const p=document.querySelector('.prop input');return !!p}" },
    { cat: "varrow", sel: ".vrow input[data-vkey]", sample: 4, sigSrc: "(el)=>el.dataset.vkey||''",
      op: "edit",
      verifySrc: "(sig)=>{const i=document.querySelector('input[data-vkey=\"'+sig+'\"]');return !!i}" },
    { cat: "bindrow", sel: ".bindrow .vloc[data-act=\"varlocinst\"]", sample: 3, sigSrc: "(el)=>el.dataset.inst||''",
      op: "seek",
      verifySrc: "(sig)=>{const inst=INSTANCES.find(i=>i.inst===sig);if(!inst)return false;const exp=D.seqs[inst.seq].in+clipSpan(inst.clip)[0]+0.05;return Math.abs(S.t-exp)<0.02}" },
    { cat: "vloc", sel: ".vloc[data-act=\"varloc\"]", sample: 3, sigSrc: "(el)=>el.dataset.comp||''",
      op: "seek",
      verifySrc: "(sig)=>{const inst=INSTANCES.find(i=>i.comp===sig&&i.seq==='Master_90s')||INSTANCES.find(i=>i.comp===sig);if(!inst)return false;const exp=D.seqs[inst.seq].in+clipSpan(inst.clip)[0]+0.05;return Math.abs(S.t-exp)<0.02}" },
    { cat: "outcell", sel: ".outcell", sample: 4, sigSrc: "(el)=>''",
      op: "inspect",
      verifySrc: "(sig)=>{const c=document.querySelector('.outcell .vframe');return !!c&&c.childElementCount>0}" },
  ];
  const sctNow = () => page.evaluate(() => document.querySelector('[data-live="sct"]')?.textContent || "");
  const out: any[] = [];
  for (const def of DEFS) {
    const loc = page.locator(def.sel);
    const total = await loc.count();
    if (!total) continue;
    // Enumerate candidates with signatures and viewport visibility.
    const items: any[] = await loc.evaluateAll((els: any, src: string) => {
      const fn = eval(src) as (el: Element) => string;
      return els.map((el: Element, i: number) => {
        const r = el.getBoundingClientRect();
        return { i, sig: fn(el), w: r.width, h: r.height,
          vis: r.width >= 6 && r.height >= 6 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth };
      });
    }, def.sigSrc).catch(() => [] as any[]);
    const visible = items.filter((it) => it.vis);
    // Spread the sample across the visible set.
    const picks: any[] = [];
    if (visible.length <= def.sample) picks.push(...visible);
    else for (let k = 0; k < def.sample; k++) picks.push(visible[Math.floor((k * visible.length) / def.sample)]);
    const results: any[] = [];
    for (const it of picks) {
      // renderAll() rebuilds the DOM after every op, so a stale nth() index
      // can resolve to a different element. Re-resolve the target by its
      // signature immediately before acting on it.
      const fresh = await loc.evaluateAll((els: any, arg: any) => {
        const fn = eval(arg.src) as (el: Element) => string;
        for (let i = 0; i < els.length; i++) if (fn(els[i]) === arg.sig) return i;
        return -1;
      }, { src: def.sigSrc, sig: it.sig }).catch(() => -1);
      if (fresh < 0) { results.push({ sig: it.sig, pass: false, detail: "target detached" }); continue; }
      const el = loc.nth(fresh);
      let pass = false, detail = "";
      try {
        if (def.op === "click") {
          await el.scrollIntoViewIfNeeded().catch(() => {});
          await el.click({ timeout: 2500 });
          await sleepOps(150);
          const verify = () => page.evaluate(`(() => { const sig = ${JSON.stringify(it.sig)}; return (${def.verifySrc})(sig); })()`);
          pass = await verify();
          if (!pass) { await sleepOps(300); pass = await verify(); } // renderAll can lag a click under load
        } else if (def.op === "drag") {
          await el.scrollIntoViewIfNeeded().catch(() => {});
          const b = await el.boundingBox({ timeout: 2000 }).catch(() => null);
          if (!b) { detail = "no box"; }
          else if (def.cat === "fader") {
            const cx = b.x + b.width / 2;
            const cap0 = await el.locator(".cap").first().boundingBox().catch(() => null);
            await page.mouse.move(cx, b.y + b.height * 0.8); await page.mouse.down();
            await page.mouse.move(cx, b.y + b.height * 0.2, { steps: 5 }); await page.mouse.up();
            await sleepOps(160);
            const cap1 = await el.locator(".cap").first().boundingBox().catch(() => null);
            pass = !!cap0 && !!cap1 && Math.abs(cap1.y - cap0.y) > 4;
            detail = cap0 && cap1 ? `cap ${Math.round(cap0.y)}→${Math.round(cap1.y)}` : "cap unmeasurable";
          } else {
            const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
            const dx = def.drag!.dx, dy = def.drag!.dy;
            await page.mouse.move(cx, cy); await page.mouse.down();
            await page.mouse.move(cx + dx, cy + dy, { steps: 5 }); await page.mouse.up();
            await sleepOps(170);
            pass = await page.evaluate(`(() => { const sig = ${JSON.stringify(it.sig)}; return (${def.verifySrc})(sig); })()`);
          }
        } else if (def.op === "edit") {
          const input = el.first();
          const before = await input.inputValue().catch(() => "");
          await input.fill("__PROBE__", { timeout: 2500 }).catch(() => {});
          await input.dispatchEvent("change").catch(() => {});
          await sleepOps(120);
          const mid = await input.inputValue().catch(() => "");
          await input.fill(before, { timeout: 2000 }).catch(() => {});
          await input.dispatchEvent("change").catch(() => {});
          await sleepOps(120);
          pass = mid === "__PROBE__";
          detail = `value ${JSON.stringify(before)}→${JSON.stringify(mid)}`;
        } else if (def.op === "seek") {
          const s0 = await sctNow();
          await el.scrollIntoViewIfNeeded().catch(() => {});
          await el.click({ timeout: 2500 }).catch(() => {});
          await sleepOps(180);
          const s1 = await sctNow();
          // semantic postcondition: the shared clock must land on the
          // target's located time — a no-op or unrelated mutation fails
          pass = await page.evaluate(`(() => { const sig = ${JSON.stringify(it.sig)}; return (${def.verifySrc})(sig); })()`);
          detail = `${s0}→${s1}`;
        } else if (def.op === "inspect") {
          await el.scrollIntoViewIfNeeded().catch(() => {});
          if (def.cat === "prop") {
            // Precision-edit capability: clicking the value must inject an
            // editor; Escape cancels without committing a value change.
            await el.click({ timeout: 2500 }).catch(() => {});
            await sleepOps(140);
            pass = (await page.locator(".prop input").count()) > 0;
            await page.keyboard.press("Escape").catch(() => {});
            await sleepOps(120);
            detail = `editorInjected=${pass}`;
          } else {
            const box = await el.boundingBox({ timeout: 2000 }).catch(() => null);
            if (!box) { detail = "no box"; }
            else {
              const hit = await page.evaluate(([x, y]: number[]) => {
                const t = document.elementFromPoint(x, y) as HTMLElement | null;
                return !!t && !!t.closest(".outcell,.prop");
              }, [box.x + box.width / 2, box.y + box.height / 2]);
              pass = hit && await page.evaluate(`(() => { const sig = ${JSON.stringify(it.sig)}; return (${def.verifySrc})(sig); })()`);
              detail = `hit=${hit}`;
            }
          }
        }
      } catch (e) {
        detail = `threw: ${String(e).slice(0, 80)}`;
      }
      results.push({ sig: it.sig, pass, detail });
      await sleepOps(60);
    }
    out.push({
      category: def.cat, selector: def.sel, op: def.op, scene,
      total, visible: visible.length, sampled: results.length,
      verified: results.filter((r) => r.pass).length,
      failed: results.filter((r) => !r.pass).map((r) => r.sig || r.detail),
      ops: results,
    });
  }
  return out;
}

export { measureTargetOps };
async function runOps(browser: any, layout: string, vp: any) {
  const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.dpr || 1 });
  const errs: string[] = [];
  page.on("pageerror", (e: any) => errs.push(String(e)));
  await page.addInitScript(OPS_SOURCE);
  const q = new URLSearchParams({ scene: "edit", layout });
  await page.goto(pageUrl(layout, q), { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(500);
  if (!(await page.evaluate(() => !!(window as any).__ops))) await page.evaluate(OPS_SOURCE);
  const proofBefore = await page.evaluate(() => ({
    sct: document.querySelector('[data-live="sct"]')?.textContent || null,
    selname: document.querySelector('[data-live="selname"]')?.textContent || null,
    clipSpan: document.querySelector('.clip[data-clip="n-lt2"]')?.dataset.span || null,
    slipTrim: document.querySelector('.clip[data-slip]')?.dataset.slip || null,
  }));
  // Task postconditions (#518 SE-03): every scripted production goal must
  // verify an observable result — value change, clock movement, selection
  // state, scroll displacement or result projection — not just event count.
  const checks: { id: string; pass: boolean; detail?: string }[] = [];
  const ck = (id: string, pass: boolean, detail?: string) => checks.push({ id, pass, detail });
  const txt = (sel: string) => page.evaluate((s: string) => {
    const el = document.querySelector(s);
    return el ? (el as HTMLElement).innerText?.slice(0, 120) ?? el.textContent?.slice(0, 120) ?? '' : null;
  }, sel);
  const attr = (sel: string, name: string) => page.evaluate(([s, n]: string[]) => document.querySelector(s)?.getAttribute(n) ?? null, [sel, name]);
  const count = (sel: string) => page.locator(sel).count();
  const sctNow = () => page.evaluate(() => document.querySelector('[data-live="sct"]')?.textContent || '');
  // edit task: curve source select -> precision curve key drag -> curve
  // mode round-trip -> clip select -> layer select -> timeline zoom -> seek
  // -> clip edge trim drag -> slip drag -> inspector scroll exploration
  await page.click('.lrow[data-node="rig"]'); await page.waitForTimeout(120);
  ck("layer-select:rig", (await count(".lrow.sel")) > 0);
  const curvePtsBefore = await attr(".curvebox .ckpath", "points");
  await page.click('[data-act="curvemode"][data-m="speed"]'); await page.waitForTimeout(120);
  await page.click('[data-act="curvemode"][data-m="value"]'); await page.waitForTimeout(140);
  ck("curvemode:value-active", (await count('[data-act="curvemode"][data-m="value"].active')) > 0);
  const ckdot = page.locator('.ckdot').first();
  if (await ckdot.count()) {
    const db = await ckdot.boundingBox();
    if (db) { await page.mouse.move(db.x + db.width / 2, db.y + db.height / 2); await page.mouse.down(); await page.mouse.move(db.x + db.width / 2 + 60, db.y + db.height / 2 - 24, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(160); }
  }
  const curvePtsAfter = await attr(".curvebox .ckpath", "points");
  ck("curve-key-drag:geometry", !!curvePtsBefore && !!curvePtsAfter && curvePtsBefore !== curvePtsAfter,
    curvePtsBefore === curvePtsAfter ? "ckpath unchanged" : "ckpath moved");
  ck("curve-key-drag:selection", (await count(".ckdot.sel, .audot.sel")) > 0 || curvePtsBefore !== curvePtsAfter);
  await page.click('.clip[data-clip="n-lt2"]'); await page.waitForTimeout(140);
  ck("clip-select:n-lt2", (await count(".clip.sel")) > 0);
  const spanBefore = await attr('.clip[data-clip="n-lt2"]', "data-span");
  const thr2 = page.locator('.clip.sel .trimh.r');
  if (await thr2.count()) {
    // The timeline is wider than the viewport at high zoom — raw mouse
    // coordinates do not auto-scroll, so bring the handle on-screen first.
    await thr2.scrollIntoViewIfNeeded().catch(() => {});
    const th = await thr2.boundingBox();
    if (th) { await page.mouse.move(th.x + th.width / 2, th.y + th.height / 2); await page.mouse.down(); await page.mouse.move(th.x + th.width / 2 - 40, th.y + th.height / 2, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(160); }
  }
  const spanAfter = await attr('.clip[data-clip="n-lt2"]', "data-span");
  ck("clip-trim:span", !!spanBefore && !!spanAfter && spanBefore !== spanAfter, `${spanBefore}→${spanAfter}`);
  await page.click('.lrow[data-node="lt-ext"]'); await page.waitForTimeout(140);
  ck("layer-select:lt-ext", (await count(".lrow.sel")) > 0);
  await page.click('[data-act="tlzoom"][data-z="4"]'); await page.waitForTimeout(160);
  ck("tlzoom:4x-active", (await count('[data-act="tlzoom"][data-z="4"].active')) > 0);
  // fit zoom first so the 90s ruler maps one-to-one onto the visible track
  // width in every layout, then seek the same target timecode — the
  // postcondition is reached-time accuracy within one frame, identical
  // across current/space/near (#518 same-time local task comparison)
  await page.click('[data-act="tlzoom"][data-z="1"]'); await page.waitForTimeout(160);
  const seek = await seekToTime(page, ".uptl-ruler", 30, 90);
  const seekErr = Math.abs(seek.sec - 30);
  ck("seek:ruler:same-time", seek.hit && seekErr <= 1 / 24 + 1e-6,
    `hit=${seek.hit} target=30s reached=${seek.sct} err=${seekErr.toFixed(4)}s`);
  // data-slip="" is rendered on non-nested clips — only a non-empty value
  // marks a real slip target.
  const slipClip = page.locator('.clip[data-slip]:not([data-slip=""])').first();
  await slipClip.scrollIntoViewIfNeeded().catch(() => {});
  const sb = await slipClip.boundingBox();
  if (sb) {
    await page.mouse.move(sb.x + sb.width * 0.5, sb.y + sb.height / 2);
    await page.mouse.down(); await page.mouse.move(sb.x + sb.width * 0.5 + 50, sb.y + sb.height / 2, { steps: 6 }); await page.mouse.up();
    await page.waitForTimeout(160);
  }
  ck("slip:trimtag", (await count(".clip .trimtag")) > 0, `trimtags=${await count(".clip .trimtag")}`);
  const inspBefore = await page.evaluate(() => (document.querySelector('.area-insp .panel-body') as HTMLElement | null)?.scrollTop ?? null);
  await wheelOver(page, '.area-insp .panel-body', 240);
  const inspMid = await page.evaluate(() => (document.querySelector('.area-insp .panel-body') as HTMLElement | null)?.scrollTop ?? null);
  const inspScrollable = await page.evaluate(() => { const el = document.querySelector('.area-insp .panel-body') as HTMLElement | null; return !!el && el.scrollHeight > el.clientHeight + 4; });
  await wheelOver(page, '.area-insp .panel-body', -240);
  ck("inspector-scroll:displacement", inspBefore === null ? false : (!inspScrollable || inspMid !== inspBefore),
    `scrollable=${inspScrollable} ${inspBefore}→${inspMid}`);
  // mix task: device select -> param precision edit -> automation key drag
  // -> fader drag -> automation seek
  await page.click('.js-scene[data-scene="mix"]'); await page.waitForTimeout(220);
  ck("scene:mix", (await count(".main-mix")) > 0);
  await page.click('.rnode:has-text("Compressor")'); await page.waitForTimeout(140);
  const devHeadMix = await txt(".area-dev .s-head");
  ck("device-select:compressor", !!devHeadMix && /compressor/i.test(devHeadMix), devHeadMix || undefined);
  const thr = page.locator('.area-dev .prop', { hasText: 'Threshold' }).locator('.p-value');
  await thr.click(); await page.waitForTimeout(100);
  await page.locator('.area-dev .p-value input').fill('-18 dB');
  await page.locator('.area-dev .p-value input').press('Enter'); await page.waitForTimeout(160);
  const thrText = await page.locator('.area-dev .prop', { hasText: 'Threshold' }).first().textContent().catch(() => null);
  ck("param-edit:threshold", !!thrText && /-18/.test(thrText), (thrText || "").slice(0, 80));
  const adot = page.locator('.audot').first();
  if (await adot.count()) {
    const ab = await adot.boundingBox();
    if (ab) { await page.mouse.move(ab.x + ab.width / 2, ab.y + ab.height / 2); await page.mouse.down(); await page.mouse.move(ab.x + ab.width / 2 + 40, ab.y + ab.height / 2 + 18, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(160); }
  }
  ck("automation-key:drag", (await count(".audot.sel")) > 0, `audot.sel=${await count(".audot.sel")}`);
  const fader = page.locator('.fader[data-fader="a1"]'); const fb = await fader.boundingBox();
  if (fb) {
    // Prime the channel to a known-low level first: the fader writes on
    // click-at-release, so the measured drag only proves movement when the
    // starting level differs from the drag's end level. A preceding
    // automation-key drag can leave a1 near the drag target (~-10 dB),
    // which made the postcondition flaky at 4K.
    await page.mouse.click(fb.x + fb.width / 2, fb.y + fb.height * 0.9);
    await page.waitForTimeout(400);
    const capBefore = await fader.locator(".cap").first().boundingBox().catch(() => null);
    await page.mouse.move(fb.x + fb.width / 2, fb.y + fb.height * 0.7);
    await page.mouse.down(); await page.mouse.move(fb.x + fb.width / 2, fb.y + fb.height * 0.25, { steps: 5 }); await page.mouse.up();
    // the cap animates to its new level — measure after the transition, not mid-flight
    await page.waitForTimeout(500);
    const capAfter = await fader.locator(".cap").first().boundingBox().catch(() => null);
    ck("fader:cap-moved", !!capBefore && !!capAfter && Math.abs(capAfter.y - capBefore.y) > 8,
      capBefore && capAfter ? `${Math.round(capBefore.y)}→${Math.round(capAfter.y)}` : "cap unmeasurable");
  } else ck("fader:cap-moved", false, "no fader box");
  const autoSeek = await seekToTime(page, ".autoruler", 30, 90);
  const autoErr = Math.abs(autoSeek.sec - 30);
  ck("seek:autoruler:same-time", autoSeek.hit && autoErr <= 1 / 24 + 1e-6,
    `hit=${autoSeek.hit} target=30s reached=${autoSeek.sct} err=${autoErr.toFixed(4)}s`);
  // vars task: value edit -> mode switch -> locate -> annotate -> scroll
  // exploration of the binding list -> back to edit
  await page.click('.js-scene[data-scene="vars"]'); await page.waitForTimeout(220);
  ck("scene:vars", (await count(".main-vars")) > 0);
  await page.fill('input[data-vkey="product_name"]', "NOVA ONE Ultra");
  await page.dispatchEvent('input[data-vkey="product_name"]', "change"); await page.waitForTimeout(140);
  ck("var-edit:value", (await page.locator('input[data-vkey="product_name"]').first().inputValue().catch(() => "")) === "NOVA ONE Ultra");
  await page.click('#modeswitch button[data-m="en"]'); await page.waitForTimeout(140);
  ck("mode-switch:en", (await count('#modeswitch button[data-m="en"].active')) > 0);
  const sctVar0 = await sctNow();
  await page.click('.vloc[data-act="varloc"][data-comp="LowerThird_Brand"]'); await page.waitForTimeout(180);
  const sctVar1 = await sctNow();
  ck("locate:seek", sctVar0 !== sctVar1, `${sctVar0}→${sctVar1}`);
  await page.click('[data-act="annotate"]'); await page.waitForTimeout(140);
  ck("annotate:on", (await count('[data-act="annotate"].on')) > 0);
  const varScroll0 = await page.evaluate(() => (document.querySelector('.area-vars .scroll') as HTMLElement | null)?.scrollTop ?? null);
  await wheelOver(page, '.area-vars .scroll', 320);
  const varScroll1 = await page.evaluate(() => (document.querySelector('.area-vars .scroll') as HTMLElement | null)?.scrollTop ?? null);
  const varScrollable = await page.evaluate(() => { const el = document.querySelector('.area-vars .scroll') as HTMLElement | null; return !!el && el.scrollHeight > el.clientHeight + 4; });
  ck("vars-scroll:displacement", varScroll0 === null ? false : (!varScrollable || varScroll1 !== varScroll0),
    `scrollable=${varScrollable} ${varScroll0}→${varScroll1}`);
  await page.click('.js-scene[data-scene="edit"]'); await page.waitForTimeout(180);
  ck("scene:return-edit", (await count(".main-edit")) > 0);
  await page.evaluate(() => (window as any).__opsFlush && (window as any).__opsFlush());
  const ops = await page.evaluate(() => (window as any).__ops);
  const proof = await page.evaluate(() => ({
    scene: document.querySelector("#scene .main-edit, #scene .main-mix, #scene .main-vars")?.className || null,
    selname: document.querySelector('[data-live="selname"]')?.textContent || null,
    devHead: document.querySelector(".area-dev .s-head")?.textContent || null,
    vtitle: document.querySelector(".outcell .vtitle")?.textContent || null,
    sct: document.querySelector('[data-live="sct"]')?.textContent || null,
    clipSpan: document.querySelector('.clip.sel')?.dataset.span || null,
    slip: document.querySelector('.clip[data-slip]')?.dataset.slip || null,
  }));
  const legs = legMetrics(ops.ops || []);
  const fitts = fittsMetrics(ops.ops || [], legs);
  const kinds: Record<string, number> = {};
  for (const op of ops.ops || []) kinds[op.kind] = (kinds[op.kind] || 0) + 1;
  const summary = {
    layout, viewport: `${vp.width}x${vp.height}`, jsErrors: errs,
    pointerPath: Math.round(ops.pointerPath || 0),
    legDistance: legs.reduce((a: number, l: any) => a + l.legPx, 0),
    ops: kinds,
    keys: ops.keys || 0, scrolls: ops.scrolls || 0, scrollDelta: Math.round(ops.scrollDelta || 0),
    sceneSwitches: ops.sceneSwitches || 0, pointerDowns: ops.pointerDowns || 0,
    legCount: legs.length,
    fittsMeanId: fitts.length ? +(fitts.reduce((a: number, f: any) => a + f.id, 0) / fitts.length).toFixed(3) : null,
    legs, fitts, proof, proofBefore, postconditions: checks,
    postconditionFails: checks.filter((c) => !c.pass).map((c) => c.id),
  };
  writeFileSync(`${OUT}/ops/ops-${vp.tag}-${layout}.json`, JSON.stringify(summary, null, 2) + "\n");
  const pcFail = summary.postconditionFails.length;
  console.log(`ops ${vp.tag}/${layout}: path=${summary.pointerPath}px legs=${summary.legDistance}px ops=${JSON.stringify(kinds)} scenes=${summary.sceneSwitches} postconditions=${checks.length - pcFail}/${checks.length}${pcFail ? " FAIL:" + summary.postconditionFails.join(",") : ""}`);
  await page.close();
}

// Oracle for the ops instrumentation (#518 SE-03): a synthetic page with
// known geometry. The scripted gesture sequence must produce exactly the
// recorded op kinds, counts and leg distances — single registration is
// what makes the counts trustworthy.
async function opsTest(browser: any) {
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  await page.setContent(`<body style="margin:0">
    <button id="a" style="position:absolute;left:100px;top:100px;width:80px;height:40px">A</button>
    <button id="b" style="position:absolute;left:500px;top:400px;width:80px;height:40px">B</button>
    <div id="c" style="position:absolute;left:300px;top:200px;width:100px;height:100px;background:#ddd">C</div>
  </body>`);
  await page.evaluate(OPS_SOURCE);
  await page.evaluate(OPS_SOURCE); // idempotent re-registration must not double-count
  // click A -> click B -> drag C -> wheel -> key
  await page.click('#a'); await page.waitForTimeout(60);
  await page.click('#b'); await page.waitForTimeout(60);
  const cb = await page.locator('#c').boundingBox();
  if (cb) { await page.mouse.move(cb.x + 50, cb.y + 50); await page.mouse.down(); await page.mouse.move(cb.x + 150, cb.y + 50, { steps: 4 }); await page.mouse.up(); }
  await page.waitForTimeout(60);
  await page.mouse.move(400, 300); await page.mouse.wheel(0, 120); await page.waitForTimeout(60);
  await page.keyboard.press('Enter'); await page.waitForTimeout(60);
  await page.evaluate(() => (window as any).__opsFlush && (window as any).__opsFlush());
  const ops: any = await page.evaluate(() => (window as any).__ops);
  const kinds = (ops.ops || []).map((o: any) => o.kind);
  const legs = legMetrics(ops.ops || []);
  const problems: string[] = [];
  if (ops.clicks !== 2) problems.push(`clicks=${ops.clicks} expected 2 (double registration?)`);
  if ((ops.drags || 0) !== 1) problems.push(`drags=${ops.drags} expected 1`);
  if ((ops.keys || 0) !== 1) problems.push(`keys=${ops.keys} expected 1`);
  if (ops.scrolls < 1) problems.push(`scrolls=${ops.scrolls} expected >=1`);
  if (kinds.filter((k: string) => k === 'click').length !== 2) problems.push(`click ops=${kinds.filter((k: string) => k === 'click').length} expected 2`);
  // leg A->B: A centre (140,120) to B centre (540,420) = 500px
  const legAB = legs.find((l: any) => l.kind === 'click' && l.i === 1);
  if (legAB && Math.abs(legAB.legPx - 500) > 30) problems.push(`leg A->B=${legAB.legPx}px expected ~500`);
  // drag op distance ~100px horizontal
  const dragOp = (ops.ops || []).find((o: any) => o.kind === 'drag');
  if (dragOp && Math.abs(dragOp.d - 100) > 30) problems.push(`drag d=${dragOp.d} expected ~100`);
  if (problems.length) { console.log(`ops-test FAIL:\n  ${problems.join('\n  ')}`); process.exit(1); }
  console.log(`ops-test PASS clicks=${ops.clicks} drags=${ops.drags} keys=${ops.keys} scrolls=${ops.scrolls} legs=${legs.length} legAB=${legAB?.legPx}px`);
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
    // SE-01 negative cases: each must be *rejected* as justified — the
    // classifier has to surface the waste, not absorb it into J.
    {
      name: "distributed-blank",
      html: `<div class="p" style="position:fixed;inset:0">${Array.from({ length: 42 }, (_, i) => {
        const c = i % 7, rw = Math.floor(i / 7);
        return `<div class="cell" style="position:absolute;left:${16 + c * 112}px;top:${rw * 86}px;width:96px;height:70px"></div>`;
      }).join("")}</div>`,
      tree: baseTree(".p", [leaf(".cell", "U", "grid cell")], grid()),
      check: (r) => {
        const db = r.zones.filter((z: any) => z.category === "distributed-blank").reduce((a: number, z: any) => a + z.area, 0);
        return db > 20000 ? null : `distributed blank absorbed into J (distributed-blank=${Math.round(db)})`;
      },
    },
    {
      name: "grid-blank",
      html: `<div class="p" style="position:fixed;inset:0"><div class="cell" style="position:absolute;left:10px;top:10px;width:200px;height:200px"></div></div>`,
      tree: baseTree(".p", [leaf(".cell", "U", "one small cell in a large pane")], grid("layout gutter")),
      check: (r) => {
        const big = r.zones.filter((z: any) => z.cls === "W" && z.area > 100000);
        return big.length ? null : "large blank inside grid-mode pane stayed J";
      },
    },
    {
      name: "giant-viewer",
      html: `<div class="p" style="position:fixed;inset:0"><div class="screen" style="position:absolute;left:50px;top:50px;width:700px;height:400px"></div></div>`,
      tree: baseTree(".p", [leaf(".screen", "U", "preview surface", { maxArea: 100000 }, "giant.viewer")]),
      check: (r) => {
        const over = r.zones.filter((z: any) => z.category === "oversized-surface").reduce((a: number, z: any) => a + z.area, 0);
        return over > 100000 ? null : `oversized viewer excess not carved (over=${Math.round(over)})`;
      },
    },
    {
      name: "oversized-row",
      html: `<div class="p" style="position:fixed;inset:0"><div class="row" style="position:absolute;left:0;top:0;width:790px;height:60px"><div class="tag" style="position:absolute;left:10px;top:20px;width:60px;height:20px"></div></div></div>`,
      tree: baseTree(".p", [leaf(".row", "U", "status row")]),
      check: (r) => {
        const slack = r.zones.filter((z: any) => z.category === "surface-slack" && z.cls === "W").reduce((a: number, z: any) => a + z.area, 0);
        return slack > 20000 ? null : `oversized row slack not detected (w=${Math.round(slack)})`;
      },
    },
    {
      name: "duplicate-display",
      html: `<div class="p" style="position:fixed;inset:0;display:flex;gap:20px;padding:20px"><div class="stat" style="width:200px;height:40px">Master_90s · program out · ready</div><div class="stat" style="width:200px;height:40px">Master_90s · program out · ready</div></div>`,
      tree: baseTree(".p", [leaf(".stat", "U", "status readout")]),
      check: (r) => r.zones.some((z: any) => z.category === "duplicate-display" && z.cls === "W") ? null : "duplicate display not rejected",
    },
    {
      name: "tiny-text",
      html: `<div class="p" style="position:fixed;inset:0;display:flex;align-items:center;justify-content:center;gap:30px"><div class="lbl" style="font-size:11px">fps</div><div class="lbl" style="font-size:11px">24</div></div>`,
      tree: baseTree(".p", [leaf(".lbl", "U", "tiny readout")]),
      check: (r) => {
        const zs = r.zones.filter((z: any) => z.sel === ".lbl");
        return zs.length === 2 && zs.every((z: any) => z.cls === "U") ? null : `tiny text surface misclassified: ${JSON.stringify(zs.map((z: any) => z.cls))}`;
      },
    },
    {
      name: "removed-task",
      html: `<div class="p" style="position:fixed;inset:0;display:flex"><div class="declared" style="width:300px;height:500px"></div><div class="ghost-task" style="flex:1;background:#333">render farm queue — task not in this state</div></div>`,
      tree: baseTree(".p", [leaf(".declared", "U", "declared work surface")]),
      check: (r) => {
        const ghost = r.zones.filter((z: any) => z.sel === ".ghost-task");
        const u = r.zones.filter((z: any) => z.cls === "U").reduce((a: number, z: any) => a + z.area, 0);
        return ghost.length === 0 && u <= 300 * 500 * 1.01 ? null : "removed-task surface counted as used";
      },
    },
    {
      // SE-01: no declared edge-band exception exists. Bands classify
      // geometrically and still obey the pane spacing budget — there is
      // no fiat justified category for matte.
      name: "edge-band-margin",
      html: `<div class="p" style="position:fixed;inset:0"><div class="frame" style="position:absolute;left:30px;top:30px;width:740px;height:440px"></div></div>`,
      tree: baseTree(".p", [leaf(".frame", "U", "fixed-aspect preview")], {
        mode: "wrap", cls: "W", category: "blank", purpose: "viewer matte bands",
        minimumBasis: "aspect matte", counterfactual: "match cell aspect",
      }),
      check: (r) => {
        const fiat = r.zones.filter((z: any) => z.category === 'aspect-matte' || z.category === 'wire-gutter');
        return fiat.length === 0 ? null : `declared edge-band exception still applied: ${JSON.stringify(fiat.map((z: any) => z.category))}`;
      },
    },
    {
      // Same pane shape, thick bands: the residual must surface as W —
      // nothing may absorb unproven matte into J.
      name: "edge-band-waste",
      html: `<div class="p" style="position:fixed;inset:0"><div class="frame" style="position:absolute;left:250px;top:100px;width:200px;height:200px"></div></div>`,
      tree: baseTree(".p", [leaf(".frame", "U", "small frame in a large pane")], {
        mode: "wrap", cls: "W", category: "blank", purpose: "viewer matte bands",
        minimumBasis: "aspect matte", counterfactual: "match cell aspect",
      }),
      check: (r) => r.zones.some((z: any) => z.cls === "W" && z.area > 100000) ? null : "oversized blank absorbed by edge-band exception",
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
  } else if (process.argv.includes("--ops-test")) {
    await opsTest(browser);
  } else if (process.argv.includes("--ops")) {
    for (const layout of LAYOUTS) for (const vp of VIEWPORTS) await runOps(browser, layout, vp);
  } else {
    const onlyIds = ONLY.split(",").map((s) => s.trim()).filter(Boolean);
    const states = onlyIds.length ? STATES.filter((s) => onlyIds.some((o) => s.id === o || s.id.startsWith(o))) : STATES;
    for (const layout of LAYOUTS) {
      for (const vp of VIEWPORTS) {
        for (const state of states) {
          // The frozen baseline predates the dense fixture (?dense=1); the
          // state is candidate-only and must not be measured against it.
          if (layout === "current" && /dense=1/.test((state as any).query || "")) continue;
          await measureState(browser, layout, vp, state);
        }
        await runOps(browser, layout, vp);
      }
    }
    // Derived summaries describe the FULL matrix — a filtered run (--only /
    // --layouts subset) must not clobber them with partial rows.
    if (!onlyIds.length && LAYOUTS.length === 4) {
    const rows = [];
    for (const layout of LAYOUTS) for (const vp of VIEWPORTS) {
      const ops = JSON.parse(readFileSync(`${OUT}/ops/ops-${vp.tag}-${layout}.json`, "utf8"));
      rows.push({ layout, viewport: ops.viewport, pointerPath: ops.pointerPath, legDistance: ops.legDistance, ops: ops.ops, legCount: ops.legCount, sceneSwitches: ops.sceneSwitches, fittsMeanId: ops.fittsMeanId, pcPass: (ops.postconditions || []).filter((c: any) => c.pass).length, pcTotal: (ops.postconditions || []).length });
    }
    const opKinds = ["click", "key", "drag", "scroll"];
    writeFileSync(`${OUT}/ops-summary.csv`, "layout,viewport,pointer_path_px,leg_distance_px,leg_count," + opKinds.join(",") + ",scene_switches,fitts_mean_id,postconditions_pass,postconditions_total\n" + rows.map((r) => [r.layout, r.viewport, r.pointerPath, r.legDistance, r.legCount, ...opKinds.map((k) => r.ops?.[k] ?? 0), r.sceneSwitches, r.fittsMeanId ?? "", r.pcPass, r.pcTotal].join(",")).join("\n") + "\n");
    // Area ledger summary: one row per measured state x viewport x layout.
    const areaRows: string[] = ["state,layout,viewport,U_px,J_px,W_px,X_px,waste_pct,ledger_err_pct,overlap_px,max_connected_W_px,targets_actionable,targets_occluded,targets_hit_area_px,target_ops_sampled,target_ops_verified,target_ops_failed,js_errors,schema_violations,reclaimed_px,reclaimed_pct"];
    for (const layout of LAYOUTS) for (const vp of VIEWPORTS) for (const state of states) {
      try {
        const d = JSON.parse(readFileSync(`${OUT}/states/${state.id}-${vp.tag}-${layout}.json`, "utf8"));
        const opsSum = (d.targetsOps || []).reduce((a: any, c: any) => ({ s: a.s + (c.sampled || 0), v: a.v + (c.verified || 0), f: a.f + (c.ops || []).filter((x: any) => !x.pass).length }), { s: 0, v: 0, f: 0 });
        areaRows.push([state.id, layout, `${vp.width}x${vp.height}`, Math.round(d.totals.U), Math.round(d.totals.J), Math.round(d.totals.W), Math.round(d.totals.X), d.totals.wastePct.toFixed(2), d.totals.ledgerErrorPct.toFixed(3), d.overlapArea ?? 0, d.maxConnectedWaste?.area ?? 0, d.targets?.actionable ?? "", d.targets?.occluded ?? "", d.targets?.hitAreaPx ?? "", opsSum.s, opsSum.v, opsSum.f, (d.jsErrors || []).length, (d.schemaViolations || []).length, Math.round(d.totals.R || 0), (d.totals.reclaimedPct ?? 0).toFixed(2)].join(","));
      } catch { /* state not measured for this filter */ }
    }
    writeFileSync(`${OUT}/area-summary.csv`, areaRows.join("\n") + "\n");
    const manifest = { generatedAt: new Date().toISOString(), headCommit: execSync("git rev-parse HEAD", { cwd: ROOT }).toString().trim(), artifactCommit: execSync("git log -1 --format=%H -- mockups/unified-production.html", { cwd: ROOT }).toString().trim(), baseline: { file: BASELINE_FILE, commit: BASELINE_COMMIT }, branch: execSync("git rev-parse --abbrev-ref HEAD", { cwd: ROOT }).toString().trim(), base: BASE, layouts: LAYOUTS, viewports: VIEWPORTS, states: STATES.map((s) => s.id), out: OUT };
    writeFileSync(`${OUT}/manifest.json`, JSON.stringify(manifest, null, 2) + "\n");
    }
  }
} finally {
  await browser.close();
}
}
