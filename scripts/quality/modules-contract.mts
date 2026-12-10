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
import { existsSync, readFileSync } from "fs";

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

/* ---------- B04: independent module files + add-only challenge ----
   Feature definitions live in mockups/features/*.js; the host only
   loads them. effect.wave-wrap is the challenge module — not loaded
   by app.html; this test injects it and verifies every projection. */
for (const f of ["builtins.js", "layer.camera.js",
                 "effect.directional-blur.js", "effect.wave-wrap.js"])
  check(`B04.file-${f}`, existsSync(`mockups/features/${f}`));
{
  const appSrc = readFileSync("mockups/app.html", "utf8");
  check("B04.host-no-defs",
    !appSrc.includes("STRATA_MODULES.register") &&
    appSrc.includes('src="features/builtins.js"') &&
    appSrc.includes('src="features/layer.camera.js"') &&
    appSrc.includes('src="features/effect.directional-blur.js"') &&
    !appSrc.includes("features/effect.wave-wrap"),
    "app.html must reference module ids only, never definitions");
}

/* registry hardening: malformed params / duplicate editor reject the
   WHOLE module — no partial registration, others untouched */
const b04reg = await page.evaluate(() => {
  const M = STRATA_MODULES;
  const before = M.list().length;
  const badParams = M.register({ id: "x.badparams", kind: "effect",
    capabilities: ["inspector"], params: [{ id: "g" }] });
  const badProp = M.register({ id: "x.badprop", kind: "effect",
    capabilities: ["inspector"],
    params: [{ id: "g", props: [{ name: "NoId" }] }] });
  const dupeEditor = M.register({ id: "x.dupeed", kind: "effect",
    capabilities: ["inspector"],
    editors: { "angle-dial": () => null, "fresh-editor": () => null } });
  return {
    badParams, badProp, dupeEditor,
    badParamsGone: !M.get("x.badparams"), badPropGone: !M.get("x.badprop"),
    dupeGone: !M.get("x.dupeed"),
    freshEditor: M.editorInfo("fresh-editor") === null,
    camAlive: !!M.get("layer.camera"), blurAlive: !!M.get("effect.directional-blur"),
    countSame: M.list().length === before,
  };
});
check("B04.no-partial-register",
  b04reg.badParams === false && b04reg.badProp === false &&
  b04reg.dupeEditor === false && b04reg.badParamsGone &&
  b04reg.badPropGone && b04reg.dupeGone && b04reg.freshEditor &&
  b04reg.camAlive && b04reg.blurAlive && b04reg.countSame,
  JSON.stringify(b04reg));

/* challenge: inject the module file, add fixture, verify projections */
await page.addScriptTag({ url: `${BASE}/features/effect.wave-wrap.js` });
const b04 = await page.evaluate(() => {
  const M = STRATA_MODULES, C = STRATA_CHANNELS;
  const mod = M.get("effect.wave-wrap");
  const layer = { id: "chal-footage", kind: "v", icon: "i-frame",
    name: "Challenge — Wave", in: 0, out: 4,
    groups: [{ name: "Transform", id: "transform", open: true, props: [
      { name: "Position", id: "position",
        def: { type: "vector2", unit: null, default: [100, 100], editable: 1 } }]}],
    fx: [{ id: "wave-wrap", module: "effect.wave-wrap", enabled: 1 }] };
  const build = STRATA_MODEL.build([layer], { curves: {
    "chal-footage-fx-wave-wrap.amplitude":
      { pts: [{ t: 0.5, v: 8 }, { t: 2.0, v: 24 }], def: "linear", unit: "px" } } });
  const ownerId = "chal-footage-fx-wave-wrap";
  const entry = C._groups.get(`${ownerId}.fx-wave-wrap`);
  const html = entry ? STRATA_ROWS.renderGroup(ownerId, entry, {}) : "";
  /* mount into the document — app.html's single document-level
     STRATA_INTERACT binding drives the commit (no second bind) */
  const host = document.createElement("div");
  host.innerHTML = html;
  document.body.appendChild(host);
  const ampCell = host.querySelector(
    '[data-param="chal-footage-fx-wave-wrap.fx-wave-wrap.amplitude"] .pv-e');
  if (ampCell) {
    ampCell.textContent = "33";
    ampCell.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  }
  /* timeline projection: group + prop rows carry the same ids */
  const tlRows = tlBuildRows([layer]);
  const tlGroup = tlRows.filter(r => r.g && r.g.id === "fx-wave-wrap").length;
  const tlProp = tlRows.filter(r => r.type === "prop" && r.p.id === "amplitude").length;
  /* graph projection: the channel owns the supplied curve */
  const graphChan = C.animatedChannels().find(c =>
    c.ownerId === ownerId && c.propId === "amplitude");
  const defIds = [...C._defs.keys()].filter(k => k.startsWith(`${ownerId}.`));
  const committed = C.getChannel(ownerId, "amplitude", null)?.inst.value;
  /* animated channel: the cell shows the curve-evaluated display value,
     the instance holds the committed scalar — assert both contracts */
  const disp = C.displayParam(ownerId, "amplitude", {}).parts?.[0]?.text;
  host.remove();
  return { modKind: mod?.kind, caps: mod?.capabilities ?? [],
    buildErr: build.errors.length, htmlLen: html.length,
    hasAmp: html.includes("fx-wave-wrap.amplitude"),
    tlGroup, tlProp, graph: !!graphChan, defIds,
    committed, cellText: ampCell?.textContent, disp };
});
check("B04.challenge-register",
  b04.modKind === "effect" &&
  ["inspector", "timeline", "graph", "catalog"].every(c => b04.caps.includes(c)),
  JSON.stringify({ kind: b04.modKind, caps: b04.caps }));
check("B04.challenge-build",
  b04.buildErr === 0 && b04.hasAmp && b04.defIds.length === 3,
  `errs=${b04.buildErr} defs=${b04.defIds.length}`);
check("B04.challenge-inspector-op",
  b04.committed === 33 && typeof b04.cellText === "string" && b04.cellText.length > 0,
  `committed=${b04.committed} cell=${b04.cellText} disp=${b04.disp}`);
check("B04.challenge-timeline", b04.tlGroup === 1 && b04.tlProp === 1,
  `group=${b04.tlGroup} prop=${b04.tlProp}`);
check("B04.challenge-graph", b04.graph === true);
check("B04.challenge-ids",
  b04.defIds.every(i => i.startsWith("chal-footage-fx-wave-wrap.fx-wave-wrap.")));

/* catalog projection: same module file + fixture on system.html,
   rendered through the catalog's STRATA_ROWS path */
await page.goto(`${BASE}/system.html`, { waitUntil: "domcontentloaded" });
await page.waitForSelector(".app > *", { timeout: 60000 });
await page.addScriptTag({ url: `${BASE}/foundation/modules.js` });
await page.addScriptTag({ url: `${BASE}/features/effect.wave-wrap.js` });
const b04cat = await page.evaluate(() => {
  const layer = { id: "chal-footage", kind: "v", icon: "i-frame",
    name: "Challenge — Wave", in: 0, out: 4,
    groups: [], fx: [{ id: "wave-wrap", module: "effect.wave-wrap", enabled: 1 }] };
  STRATA_MODEL.build([layer], {});
  const ownerId = "chal-footage-fx-wave-wrap";
  const entry = STRATA_CHANNELS._groups.get(`${ownerId}.fx-wave-wrap`);
  const host = document.createElement("div");
  host.innerHTML = entry
    ? STRATA_ROWS.renderGroup(ownerId, entry, {}) : "";
  document.body.appendChild(host);
  const ids = [...host.querySelectorAll("[data-param]")].map(e => e.dataset.param);
  host.remove();
  return { registered: !!STRATA_MODULES.get("effect.wave-wrap"), ids };
});
check("B04.catalog-render",
  b04cat.registered && b04cat.ids.length === 3 &&
  b04cat.ids.every(i => i.startsWith("chal-footage-fx-wave-wrap.fx-wave-wrap.")),
  JSON.stringify(b04cat.ids));
await open("?layer=" + "Footage — hero_001");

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
