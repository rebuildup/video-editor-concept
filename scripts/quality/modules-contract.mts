#!/usr/bin/env bun
/**
 * MF-06/07/09 contract proof for mockups/foundation/modules|commands|editors.
 *
 * Loads app.html and asserts the independent-feature contracts from
 * docs/concept/modular-foundation/contracts.md against the real rendered
 * DOM, the module registry, the editor extension path and the command
 * projections — including the add-only challenge (layer.camera +
 * effect.directional-blur registered via module+fixture, no host edits).
 *
 *   bun scripts/quality/modules-contract.mts [--port 8472] [--root mockups]
 *
 * Requires a static server for --root (same convention as
 * foundation-contract.mts).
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

await open("");

/* ---------- MF-06: module registry + add-only challenge ---------- */
const mf06 = await page.evaluate(() => {
  const M = STRATA_MODULES;
  const dup = M.register({ id: "layer.camera", kind: "layer", capabilities: ["inspector"] });
  const badKind = M.register({ id: "x.bad", kind: "widget", capabilities: ["inspector"] });
  const noCaps = M.register({ id: "x.nocaps", kind: "layer", capabilities: [] });
  /* unregistered module on a synthetic layer → local skip + diagnostic */
  const before = MODEL_BUILD.errors.length + STRATA_CHANNELS._errors.length;
  const res = STRATA_MODEL.build([{ id: "ghost-1", name: "Ghost", module: "layer.ghost",
    kind: "n", groups: [] }]);
  const camDefs = [...STRATA_CHANNELS._defs.keys()].filter(k => k.startsWith("cam-main.camera."));
  const fxDefs = [...STRATA_CHANNELS._defs.keys()].filter(k => k.includes("dir-blur"));
  return {
    dup, badKind, noCaps,
    ghostError: res.errors.some((e: string) => e.includes("layer.ghost")),
    camDefs, fxDefs,
    cameraModule: M.get("layer.camera")?.kind,
    blurModule: M.get("effect.directional-blur")?.kind,
  };
});
check("MF-06.dup-rejected", mf06.dup === false);
check("MF-06.invalid-rejected", mf06.badKind === false && mf06.noCaps === false);
check("MF-06.unregistered-fallback", mf06.ghostError === true);
check("MF-06.layer-type-defs", mf06.camDefs.length === 2, mf06.camDefs.join(","));
check("MF-06.effect-defs", mf06.fxDefs.length === 2, mf06.fxDefs.join(","));

/* generated UI: module params render through the standard row path */
await open("?layer=" + "Camera — Cam_A");
const camUI = await page.evaluate(() => ({
  section: document.body.innerHTML.includes(">Camera<"),
  zoom: !!document.querySelector('[data-param="cam-main.camera.zoom"]'),
  aperture: !!document.querySelector('[data-param="cam-main.camera.aperture"]'),
}));
check("MF-06.camera-ui", camUI.section && camUI.zoom && camUI.aperture, JSON.stringify(camUI));

await open("?layer=" + "Footage — hero_001");
const fxUI = await page.evaluate(() => ({
  section: document.body.innerHTML.includes("Directional Blur"),
  angle: !!document.querySelector('[data-param="footage-hero-001-fx-dir-blur.fx-directional-blur.angle"]'),
  length: !!document.querySelector('[data-param="footage-hero-001-fx-dir-blur.fx-directional-blur.length"]'),
}));
check("MF-06.effect-ui", fxUI.section && fxUI.angle && fxUI.length, JSON.stringify(fxUI));

/* ---------- MF-07: special editor extension ---------- */
const mf07a = await page.evaluate(() => {
  const M = STRATA_MODULES;
  const info = M.editorInfo("angle-dial");
  const missing = M.editorFor("editor.does-not-exist");
  const diags = M.diagnostics().filter((d: string) => d.includes("does-not-exist"));
  return { moduleId: info?.moduleId, missing, diags: diags.length };
});
check("MF-07.editor-registered", mf07a.moduleId === "effect.directional-blur");
check("MF-07.editor-missing-fallback", mf07a.missing === null && mf07a.diags >= 1);

const cell = page.locator('.pv-editor[data-editor="angle-dial"]').first();
check("MF-07.editor-cell", await cell.count() === 1);
await cell.click();
await page.waitForTimeout(200);
check("MF-07.popover-open", await page.evaluate(() => !!document.querySelector(".pv-pop-host .pv-angle-dial")));
/* drag dial to top → 270° commit through api.commit → channel + DOM */
const box = await page.locator(".pv-angle-dial svg").boundingBox();
const cx = (box?.x ?? 0) + (box?.width ?? 0) / 2;
const cy = (box?.y ?? 0) + (box?.height ?? 0) / 2;
await page.mouse.move(cx + 20, cy);
await page.mouse.down();
await page.mouse.move(cx, cy - 20, { steps: 4 });
await page.mouse.up();
await page.waitForTimeout(250);
const mf07b = await page.evaluate(() => ({
  popGone: !document.querySelector(".pv-pop-host"),
  channel: STRATA_CHANNELS.displayParam("footage-hero-001-fx-dir-blur", "angle", {}).text,
  cell: document.querySelector(".pv-editor .pv-edtext")?.textContent,
}));
check("MF-07.dial-commit", mf07b.popGone && mf07b.channel === "270°" && mf07b.cell === "270",
  JSON.stringify(mf07b));
/* cancel: reopen + Escape → popover closes, committed value untouched */
await page.locator('.pv-editor[data-editor="angle-dial"]').first().click();
await page.waitForTimeout(150);
await page.keyboard.press("Escape");
await page.waitForTimeout(150);
const mf07c = await page.evaluate(() => ({
  popGone: !document.querySelector(".pv-pop-host"),
  channel: STRATA_CHANNELS.displayParam("footage-hero-001-fx-dir-blur", "angle", {}).text,
}));
check("MF-07.dial-cancel", mf07c.popGone && mf07c.channel === "270°", JSON.stringify(mf07c));

/* ---------- MF-09: command registry + projections ---------- */
const mf09a = await page.evaluate(() => {
  const C = STRATA_COMMANDS;
  const ctx = { layer: SELECTED_LAYER };
  return {
    ids: C.list().map(c => c.id),
    hideEnabled: C.enabled("layer.hide", ctx),
    dupEnabled: C.enabled("layer.duplicate", ctx),
    execDisabled: C.exec("layer.duplicate", ctx),
    execUnknown: C.exec("layer.nope", ctx),
    kb: C.shortcuts().map(c => c.id),
  };
});
check("MF-09.registry", mf09a.ids.includes("layer.hide") && mf09a.ids.includes("layer.solo"));
check("MF-09.enabled-single-source",
  mf09a.hideEnabled === true && mf09a.dupEnabled === false);
check("MF-09.disabled-rejected",
  mf09a.execDisabled.ok === false && mf09a.execUnknown.ok === false);
check("MF-09.keyboard-projection",
  mf09a.kb.includes("layer.hide") && mf09a.kb.includes("layer.duplicate"));

/* context-menu projection: items + disabled state come from enabled() */
await open("?ctx=layer");
await page.waitForSelector(".ctxmenu", { timeout: 10000 });
const menu = await page.evaluate(() =>
  [...document.querySelectorAll(".ctxmenu .cmi")].map(c => ({
    t: c.querySelector(".cl")?.textContent,
    dis: c.classList.contains("disabled"),
    cmd: c.dataset.cmd || null,
  })));
const menuHide = menu.find(m => m.t === "Hide Layer");
const menuDup = menu.find(m => m.t === "Duplicate");
check("MF-09.context-projection",
  !!menuHide?.cmd && menuHide.dis === false && !!menuDup?.dis,
  JSON.stringify(menu.map(m => `${m.t}:${m.dis ? "off" : "on"}`)));

/* keyboard projection produces the same result as the command def */
await open("");
const vis0 = await page.evaluate(() => LAYERS.find(l => l.cls === "selected")?.vis);
await page.keyboard.press("Meta+Shift+H");
await page.waitForTimeout(250);
const afterKb = await page.evaluate(() => {
  const l = LAYERS.find(l => l.cls === "selected");
  return { vis: l?.vis, dim: document.querySelectorAll('.tl-row[data-ctx="layer"].dim').length };
});
check("MF-09.keyboard-hide", vis0 !== 0 && afterKb.vis === 0 && afterKb.dim > 0,
  `vis ${vis0}→${afterKb.vis}, dim=${afterKb.dim}`);
/* menu projection: click dispatches the same command id → same result.
   Fresh page load → fixture vis; hide via menu must flip it and dim
   the same rows the keyboard path dimmed. */
await open("?ctx=layer");
await page.waitForSelector('.ctxmenu .cmi[data-cmd="layer.hide"]', { timeout: 10000 });
const visBeforeMenu = await page.evaluate(() => LAYERS.find(l => l.cls === "selected")?.vis ?? 1);
await page.click('.ctxmenu .cmi[data-cmd="layer.hide"]');
await page.waitForTimeout(250);
const afterMenu = await page.evaluate(() => {
  const l = LAYERS.find(l => l.cls === "selected");
  return { vis: l?.vis, dim: document.querySelectorAll('.tl-row[data-ctx="layer"].dim').length };
});
check("MF-09.menu-hide-same-result",
  visBeforeMenu !== 0 && afterMenu.vis === 0 && afterMenu.dim > 0,
  `vis ${visBeforeMenu}→${afterMenu.vis}, dim=${afterMenu.dim}`);
/* disabled command cannot run through either projection */
const dupKb = await page.evaluate(() => {
  const before = LAYERS.length;
  const r = STRATA_COMMANDS.exec("layer.duplicate", { layer: SELECTED_LAYER });
  return { ok: r.ok, len: LAYERS.length, before };
});
check("MF-09.disabled-no-side-effect", dupKb.ok === false && dupKb.len === dupKb.before);

/* ---------- summary ---------- */
const failed = checks.filter(c => !c.ok);
for (const c of checks)
  console.log(`${c.ok ? "PASS" : "FAIL"} ${c.id}${c.detail ? ` — ${c.detail}` : ""}`);
console.log(`\n${checks.length - failed.length}/${checks.length} contract checks pass` +
  (pageErrors.length ? `\npage errors: ${pageErrors.join(" | ")}` : ""));
await browser.close();
if (failed.length || pageErrors.length) process.exit(1);
