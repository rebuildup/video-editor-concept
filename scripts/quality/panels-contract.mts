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
