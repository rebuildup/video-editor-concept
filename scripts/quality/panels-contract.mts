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
  shell: !!document.querySelector(".dock"),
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
  inspect: document.querySelector(".dw-inspect")?.innerHTML.length ?? 0,
  time: document.querySelector(".dw-time")?.innerHTML.length ?? 0,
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
