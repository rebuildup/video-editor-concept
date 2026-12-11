#!/usr/bin/env bun
/**
 * MF-08/MF-10 contract proof for mockups/foundation/panels.js +
 * ?stage=workspace + ?theme=.
 *
 * Asserts the panel/workspace/theme contracts from
 * docs/concept/modular-foundation/contracts.md against the real
 * rendered DOM: same spec through two shells, multiple panel
 * instances with independent view-local state and shared
 * time/selection, panel swap/removal without sibling edits, and an
 * independent theme swap leaving structure and operations unchanged.
 *
 *   bun scripts/quality/panels-contract.mts [--port 8472] [--root mockups]
 */
import { chromium } from "playwright";

const args = process.argv.slice(2);
const opt = (name: string, fallback: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const PORT = opt("port", "8472");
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

await open("?stage=workspace&ws=canvas");

/* ---------- MF-08: registry + two placements of one spec ---------- */
const mf08a = await page.evaluate(() => {
  const P = STRATA_PANELS;
  const dup = P.registerPanel({ id: "viewer", render: () => "" });
  const bad = P.registerPanel({ id: "x.bad" });
  const dupShell = P.registerShell({ id: "canvas", slots: ["a"], wrap: (s: any) => "" });
  const composed = P.compose({ shell: "canvas", slots: { inspect: { panel: "inspector" } } }, {});
  return {
    dup, bad, dupShell,
    panels: P._panels.size, shells: P._shells.size,
    composedOk: composed.ok, composedHasEc: composed.html.includes("Effect Controls") || composed.html.includes("panel ec"),
    unknownPanel: P.compose({ shell: "canvas", slots: { inspect: { panel: "nope" } } }, {}).missing.length,
  };
});
check("MF-08.registry-rejects", mf08a.dup === false && mf08a.bad === false && mf08a.dupShell === false);
check("MF-08.compose", mf08a.composedOk && mf08a.composedHasEc);
check("MF-08.unknown-panel-diagnostic", mf08a.unknownPanel === 1);

const canvasDom = await page.evaluate(() => ({
  shell: !!document.querySelector(".canvas"),
  viewers: document.querySelectorAll(".viewer").length,
  mags: [...document.querySelectorAll(".viewer .mag")].map(m => m.textContent),
  tcs: [...document.querySelectorAll(".viewer .tc")].map(t => t.textContent),
}));
check("MF-08.canvas-placement", canvasDom.shell && canvasDom.viewers === 1, JSON.stringify(canvasDom));

await open("?stage=workspace&ws=dock");
const dockDom = await page.evaluate(() => ({
  shell: !!document.querySelector(".dockarea"),
  viewers: document.querySelectorAll(".viewer").length,
  mags: [...document.querySelectorAll(".viewer .mag")].map(m => m.textContent),
  tcs: [...document.querySelectorAll(".viewer .tc")].map(t => t.textContent),
}));
check("MF-08.dock-placement", dockDom.shell && dockDom.viewers === 2, JSON.stringify(dockDom));
/* multiple instances: independent view-local zoom, shared time */
check("MF-08.instance-view-state",
  dockDom.mags.includes("Fit") && dockDom.mags.includes("200%"),
  dockDom.mags.join(","));
check("MF-08.shared-time",
  dockDom.tcs.length === 2 && dockDom.tcs[0] === dockDom.tcs[1],
  dockDom.tcs.join(","));

/* panel removal: spec change only — siblings render identically */
await open("?stage=workspace&ws=dock&wsdrop=aux");
const dropDom = await page.evaluate(() => ({
  viewers: document.querySelectorAll(".viewer").length,
  inspect: document.querySelector(".da-inspect")?.innerHTML.length ?? 0,
  time: document.querySelector(".da-time")?.innerHTML.length ?? 0,
}));
check("MF-08.panel-removal", dropDom.viewers === 1 && dropDom.inspect > 0 && dropDom.time > 0,
  JSON.stringify(dropDom));

/* panel swap: inspect slot ← render panel; other slots untouched */
await open("?stage=workspace&ws=canvas&wsswap=inspect:render");
const swapDom = await page.evaluate(() => ({
  inspectHasRender: (document.querySelector(".canvas-inspect")?.innerHTML || "").includes("Render Queue"),
  stageHasViewer: !!document.querySelector(".canvas-stage .viewer"),
  timeHasTimeline: !!document.querySelector(".canvas-time .tl-rows, .canvas-time .panel"),
}));
check("MF-08.panel-swap", swapDom.inspectHasRender && swapDom.stageHasViewer && swapDom.timeHasTimeline,
  JSON.stringify(swapDom));

/* ---------- B05: current surfaces compose through the same path ----
   composite/animate/finish/review are panel specs on STRATA_PANELS —
   not stage-local markup closures. Inventory per stage + spec-level
   drop/swap + multi-viewer instance independence. */
const stageInv = async (st: string) => {
  await open(`?stage=${st}`);
  return page.evaluate(() => ({
    canvas: !!document.querySelector(".canvas"),
    viewers: document.querySelectorAll(".viewer").length,
    inspect: document.querySelector(".canvas-inspect")?.innerHTML || "",
    time: document.querySelector(".canvas-time")?.innerHTML || "",
    stage: document.querySelector(".canvas-stage")?.innerHTML || "",
  }));
};
{
  const c = await stageInv("composite");
  check("B05.composite-inventory",
    c.canvas && c.viewers === 1 && c.inspect.includes("Effect Controls") &&
    c.time.includes("Timeline") && c.stage.includes("Title_Sequence"),
    JSON.stringify({ v: c.viewers, ec: c.inspect.includes("Effect Controls") }));
  const a = await stageInv("animate");
  check("B05.animate-inventory",
    a.canvas && a.inspect.includes("Effect Controls") &&
    (a.time.includes("gsel") || a.time.includes("g-target")),
    "animate must show the graph-mode timeline");
  const f = await stageInv("finish");
  check("B05.finish-inventory",
    f.canvas && f.inspect.includes("Render Queue") &&
    f.time.includes("Vectorscope") && f.stage.includes("OUTPUT PREVIEW"),
    JSON.stringify({ rq: f.inspect.includes("Render Queue"), sc: f.time.includes("Vectorscope") }));
  const r = await stageInv("review");
  check("B05.review-inventory",
    r.canvas && r.inspect.includes("Preview") && r.time.includes("Timeline — review"),
    JSON.stringify({ pv: r.inspect.includes("Preview"), tl: r.time.includes("Timeline — review") }));
}
/* spec-level modifiers on a CURRENT stage: drop/swap touch the spec
   only — siblings render identically, no host edits */
{
  const d = await stageInv("finish");
  await open("?stage=finish&wsdrop=inspect");
  const dd = await page.evaluate(() => ({
    inspect: (document.querySelector(".canvas-inspect")?.innerHTML || "").trim().length,
    timeHasScopes: !!document.querySelector(".canvas-time .scope"),
    stageHasViewer: !!document.querySelector(".canvas-stage .viewer"),
  }));
  check("B05.stage-panel-removal",
    dd.inspect === 0 && dd.timeHasScopes && dd.stageHasViewer,
    JSON.stringify(dd));
  await open("?stage=composite&wsswap=time:scopes");
  const sw = await page.evaluate(() => ({
    timeHasScopes: !!document.querySelector(".canvas-time .scope"),
    timeNoTimeline: !document.querySelector(".canvas-time .tl-rows"),
    inspectHasEc: (document.querySelector(".canvas-inspect")?.innerHTML || "").includes("Effect Controls"),
  }));
  check("B05.stage-panel-swap", sw.timeHasScopes && sw.timeNoTimeline && sw.inspectHasEc,
    JSON.stringify(sw));
}
/* multiple viewer instances on a CURRENT stage (composite spec through
   the dock shell + aux slot): independent view-local zoom operated for
   real, shared time/selection through the same globals */
await open("?stage=composite&ws=dock&wsaux=viewer");
const mv0 = await page.evaluate(() => ({
  viewers: document.querySelectorAll(".viewer").length,
  mags: [...document.querySelectorAll(".viewer .mag")].map(m => m.textContent),
  tcs: [...document.querySelectorAll(".viewer .tc")].map(t => t.textContent),
  frames: [...document.querySelectorAll(".viewer .frame")].map(f => f.innerHTML.length),
}));
check("B05.multi-viewer-setup",
  mv0.viewers === 2 && mv0.mags[0] === "Fit" && mv0.mags[1] === "200%" &&
  mv0.tcs.length === 2 && mv0.tcs[0] === mv0.tcs[1],
  JSON.stringify(mv0));
/* operate: click the first viewer's mag — only that instance zooms */
await page.locator(".viewer .mag").first().click();
await page.waitForTimeout(150);
const mv1 = await page.evaluate(() => ({
  mags: [...document.querySelectorAll(".viewer .mag")].map(m => m.textContent),
  tcs: [...document.querySelectorAll(".viewer .tc")].map(t => t.textContent),
}));
check("B05.viewer-zoom-independent",
  mv1.mags[0] === "50%" && mv1.mags[1] === "200%",
  mv1.mags.join(","));
check("B05.viewer-time-shared", mv1.tcs.length === 2 && mv1.tcs[0] === mv1.tcs[1],
  mv1.tcs.join(","));
/* shared selection: both viewers render the same comp art — compare
   the comp-art svg only (authoring overlays legitimately differ) */
const mvSel = await page.evaluate(() => {
  const fs = [...document.querySelectorAll(".viewer .frame")];
  if (fs.length !== 2) return false;
  const art = (f: Element) => f.querySelector(":scope > svg")?.innerHTML || "";
  return art(fs[0]).length > 0 && art(fs[0]) === art(fs[1]);
});
check("B05.viewer-selection-shared", mvSel === true);

/* ---------- B05a: shell 交換しても配置が成立する ----------
   同じ current stage/spec から canvas/dock/dockwin を切替え、各 slot
   が正の面積・viewport 内・兄弟非重複・header 到達可能であることを
   1600×1000 と 1280×720 の両方で実測する。旧崩壊(unstyled .dw-* が
   .dock/.main に混入し panel が重なり viewer が潰れる)は
   shell-layout rule が負例として拒否する(geometry-negative)。 */
const slotBoxes = () => {
  const slotSel = ".canvas-media,.canvas-stage,.canvas-inspect,.canvas-time,.da-media,.da-stage,.da-time,.da-inspect,.da-aux,.dw-media,.dw-stage,.dw-inspect,.dw-time";
  return [...document.querySelectorAll(slotSel)].map((el) => {
    const r = el.getBoundingClientRect();
    const head = el.querySelector(".panel-head,.tabstrip,.viewer,.tl-head,.tl-rows,.s-head");
    const hr = head ? head.getBoundingClientRect() : null;
    return {
      cls: el.className, x: +r.x.toFixed(1), y: +r.y.toFixed(1),
      w: +r.width.toFixed(1), h: +r.height.toFixed(1),
      headVisible: !!hr && hr.width > 0 && hr.top >= r.top - 1 && hr.top < r.bottom,
    };
  });
};
const overlaps = (a: any, b: any) =>
  Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 2 &&
  Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 2;
const layoutHolds = (boxes: any[], vw: number, vh: number) => {
  if (!boxes.length) return { ok: false, why: "no slots" };
  for (const b of boxes) {
    if (!(b.w > 20 && b.h > 20)) return { ok: false, why: `${b.cls} degenerate ${b.w}x${b.h}` };
    if (b.x < -1 || b.y < -1 || b.x + b.w > vw + 1 || b.y + b.h > vh + 1)
      return { ok: false, why: `${b.cls} outside viewport` };
    if (!b.headVisible) return { ok: false, why: `${b.cls} header unreachable` };
  }
  /* sibling slots of one shell must not intentionally overlap —
     stage/aux stack vertically inside da-stage/dw-stage legitimately,
     so only compare top-level slot boxes pairwise within 8px slack */
  for (let i = 0; i < boxes.length; i++)
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j];
      const nested = a.cls.includes("aux") || b.cls.includes("aux") ||
        (a.cls === "da-stage" && b.cls === "da-aux") ||
        (a.cls === "dw-stage" && b.cls === "dw-aux");
      if (!nested && overlaps(a, b))
        return { ok: false, why: `${a.cls} overlaps ${b.cls}` };
    }
  return { ok: true };
};
const layoutAt = async (query: string, vw: number, vh: number) => {
  await page.setViewportSize({ width: vw, height: vh });
  await open(query);
  const boxes = await page.evaluate(slotBoxes);
  return { query, vw, vh, ...layoutHolds(boxes, vw, vh), boxes };
};
for (const [vw, vh] of [[1600, 1000], [1280, 720]] as const) {
  for (const ws of ["canvas", "dock", "dockwin"]) {
    const r = await layoutAt(`?stage=composite&ws=${ws}&wsaux=viewer`, vw, vh);
    check(`B05a.layout-${ws}-${vw}`,
      r.ok === true, r.ok ? `${r.boxes.length} slots` : `${r.why} @${r.query}`);
  }
}
await page.setViewportSize({ width: 1600, height: 900 });

/* ---------- B05b: 採用データの状態一致 ----------
   同じ採用データ・時刻・選択を current/canvas/dockwin と shell 交換で
   表示した時、inspector の全 parameter ID/値/状態が一致する。
   違ってよいのは view-local 状態と配置/外観のみ。旧リテラル再現
   (Inter Bold/96px)は履歴 variant に隔離され、採用 surface には
   出ない。 */
const inspState = () => {
  const insp = document.querySelector(".canvas-inspect,.da-inspect,.dw-inspect,.right.panel.ec,.right.panel") || document.body;
  const rows = [...insp.querySelectorAll(".prop [data-param]")].map((el) => {
    const v = el.closest(".prop")?.querySelector(".p-value");
    return `${el.getAttribute("data-param")}|${(v?.textContent || "").trim()}|${v?.className || ""}`;
  });
  const sections = [...insp.querySelectorAll(".section .s-head .title")].map(t => t.textContent);
  const html = insp.innerHTML;
  return { rows: rows.sort(), sections, legacy: html.includes("Inter Bold") || /Font<\/span>[^<]*96/.test(html) };
};
const surfaces: [string, string][] = [
  ["current", "?stage=composite"],
  ["canvas", "?variant=canvas&stage=composite"],
  ["dockwin", "?variant=dockwin&stage=composite"],
  ["ws-dockwin", "?stage=composite&ws=dockwin"],
  ["ws-dock", "?stage=composite&ws=dock"],
  ["layer", "?stage=composite&layer=Footage — hero_001"],
];
const states: Record<string, any> = {};
for (const [name, q] of surfaces) {
  await open(q);
  states[name] = await page.evaluate(inspState);
}
const base = states["current"];
for (const [name] of surfaces.slice(1)) {
  /* 'layer' は別 layer の選択 — param 集合が違うのが正しい。
     一致を要求するのは同一選択の shell/variant 交換だけ */
  if (name !== "layer") {
    const same = JSON.stringify(states[name].rows) === JSON.stringify(base.rows) &&
      JSON.stringify(states[name].sections) === JSON.stringify(base.sections);
    check(`B05b.state-match-${name}`, same,
      same ? `${base.rows.length} params` :
        `rows ${states[name].rows.length} vs ${base.rows.length}, sections ${JSON.stringify(states[name].sections)} vs ${JSON.stringify(base.sections)}`);
  }
  check(`B05b.no-legacy-${name}`, states[name].legacy === false);
}
/* 選択を変えた面でも同じ param 集合を示す(フォント等が layer データ由来) */
const layerSame = JSON.stringify(states["layer"].rows) !== JSON.stringify(base.rows);
check("B05b.selection-differs", layerSame === true,
  "layer=Footage must show that layer's params, not Text—Title's");
await open("?stage=composite");
check("B05b.font-source", !base.legacy &&
  (await page.evaluate(() => document.body.innerHTML.includes("Archivo"))));
await open("?variant=workbench&stage=composite");
const hist = await page.evaluate(inspState);
check("B05b.legacy-isolated", hist.legacy === true,
  "history variant keeps the literal reproduction");

/* catalog goes through the same descriptor/host path: system.html
   registers cat-* panels + shell and composes the appframe specimen */
await page.goto(`${BASE}/system.html`, { waitUntil: "domcontentloaded" });
await page.waitForSelector(".app > *", { timeout: 60000 });
const catWs = await page.evaluate(() => ({
  host: !!document.querySelector("#cat-ws-host .dock"),
  panels: ["cat-project", "cat-tabs", "cat-viewer", "cat-timeline", "cat-inspect"]
    .every(id => !!STRATA_PANELS.panel(id)),
  shell: !!STRATA_PANELS.shell("cat-workspace"),
  pbody: document.querySelector("#cat-ws-pbody")?.children.length ?? 0,
  ec: (document.querySelector("#cat-ws-host .right.panel")?.innerHTML || "")
    .includes("Effect Controls"),
  viewer: !!document.querySelector("#cat-ws-host .viewer #cat-comp-frame"),
  tlRows: document.querySelectorAll("#cat-ws-host .tl-row").length,
}));
check("B05.catalog-compose-path",
  catWs.host && catWs.panels && catWs.shell && catWs.pbody > 0 &&
  catWs.ec && catWs.viewer && catWs.tlRows > 0,
  JSON.stringify(catWs));

/* ---------- MF-10: independent theme swap ---------- */
await open("?stage=workspace&ws=canvas");
const theme0 = await page.evaluate(() => ({
  bg: getComputedStyle(document.querySelector(".app")).backgroundColor,
  accent: getComputedStyle(document.querySelector(".app")).getPropertyValue("--accent").trim(),
  html: document.getElementById("app").innerHTML.length,
}));
await open("?stage=workspace&ws=canvas&theme=paper");
const theme1 = await page.evaluate(() => ({
  bg: getComputedStyle(document.querySelector(".app")).backgroundColor,
  accent: getComputedStyle(document.querySelector(".app")).getPropertyValue("--accent").trim(),
  html: document.getElementById("app").innerHTML.length,
  dataset: document.body.dataset.theme,
}));
check("MF-10.theme-swap",
  theme1.dataset === "paper" && theme1.bg !== theme0.bg && theme1.accent !== theme0.accent,
  `${theme0.bg}/${theme0.accent} → ${theme1.bg}/${theme1.accent}`);
check("MF-10.structure-unchanged", theme1.html === theme0.html);
/* operations unchanged under theme: command exec still works */
const themeCmd = await page.evaluate(() => STRATA_COMMANDS.exec("layer.hide", { layer: SELECTED_LAYER }).ok);
check("MF-10.ops-unchanged", themeCmd === true);

/* ---------- summary ---------- */
const failed = checks.filter(c => !c.ok);
for (const c of checks)
  console.log(`${c.ok ? "PASS" : "FAIL"} ${c.id}${c.detail ? ` — ${c.detail}` : ""}`);
console.log(`\n${checks.length - failed.length}/${checks.length} contract checks pass` +
  (pageErrors.length ? `\npage errors: ${pageErrors.join(" | ")}` : ""));
await browser.close();
if (failed.length || pageErrors.length) process.exit(1);
