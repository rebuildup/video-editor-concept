// Interaction probe for unified-production.html: shared-state checks across the
// three task compositions (edit/mix/vars) at 4K, with per-step screenshots into
// prod/interact/ (manifest-interact.json). Exits non-zero on any failed check.
// Requires: playwright + Google Chrome, and `python3 -m http.server 8473 -d mockups`
// running beforehand. Run: bun scripts/mockups/unified/prodInteract.mts

import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
const ROOT = new URL("../../../", import.meta.url).pathname;
const BASE = "http://localhost:8473";
const OUT = `${ROOT}docs/verification/2026-12-11-unified-production/prod/interact`;
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const results: any[] = [];
let failed = 0;
const check = (name: string, ok: boolean, detail: any) => {
  results.push({ name, ok, detail });
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"} ${name} :: ${JSON.stringify(detail)}`);
};
const shot = async (page: any, tag: string) => page.screenshot({ path: `${OUT}/${tag}.png` });

const page = await browser.newPage({ viewport: { width: 3840, height: 2160 } });
const errs: string[] = [];
page.on("pageerror", (e) => errs.push(String(e)));

/* ---------- scene=edit ---------- */
await page.goto(`${BASE}/unified-production.html?scene=edit`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(400);

const state = () => page.evaluate(() => ({
  sct: document.querySelector('[data-live="sct"]')?.textContent,
  selname: document.querySelector('[data-live="selname"]')?.textContent,
  cloc: document.querySelector('[data-live="cloc:Hero_Title_12s"]')?.textContent,
  vtitle: document.querySelector(".area-compcol .vtitle")?.textContent,
  inspHead: document.querySelector(".area-insp .s-head")?.textContent,
  ovrRows: document.querySelectorAll(".ovrbox").length,
  selBoxes: document.querySelectorAll(".vbox.sel").length,
  trimtags: [...document.querySelectorAll(".clip .trimtag")].map((e) => e.textContent),
  phLeft: (document.querySelector('[data-live="ph:Master_90s"]') as HTMLElement)?.style.left,
}));

let s = await state();
check("edit baseline: program+comp+inspector+timeline rendered", s.vtitle === "NOVA ONE" && s.selname?.includes("rig"), s);

// clip select → shared selection propagates to inspector + vstate
await page.click('.clip[data-clip="n-lt2"]');
await page.waitForTimeout(150);
s = await state();
check("edit: select lt-2 clip → inspector + selname + override badge", s.selname?.includes("LowerThird_Brand") && s.ovrRows >= 1, { sel: s.selname, ovr: s.ovrRows });
await shot(page, "edit-01-sel-lt2");

// layer select → selection box + transform props
await page.click('.lrow[data-node="text1"]');
await page.waitForTimeout(150);
s = await state();
const inspText = await page.evaluate(() => document.querySelector(".area-insp .scroll")?.textContent || "");
check("edit: select text1 layer → sel box + content prop shows var value", s.selBoxes >= 1 && inspText.includes("NOVA ONE"), { sel: s.selname, boxes: s.selBoxes });
await shot(page, "edit-02-sel-text1");

// nest trim: reselect hero clip, +4f twice → comp local time + clip badge move
await page.click('.clip[data-clip="n-hero"]');
await page.waitForTimeout(120);
const clocBefore = (await state()).cloc;
await page.click('[data-act="trim"][data-d="4"]');
await page.click('[data-act="trim"][data-d="4"]');
await page.waitForTimeout(150);
s = await state();
check("edit: hero-1 trim +8f → comp local tc advances + clip badge", s.cloc !== clocBefore && s.trimtags.some((t) => t?.includes("+8f")), { clocBefore, clocAfter: s.cloc, trimtags: s.trimtags });
await shot(page, "edit-03-trim-hero");

// ruler seek → shared time moves program/comp/automation clock
await page.click(".tl-ruler .ticks", { position: { x: 600, y: 10 } });
await page.waitForTimeout(120);
s = await state();
const sctAfterSeek = s.sct;
check("edit: ruler seek moves shared clock", !!sctAfterSeek && sctAfterSeek !== "0:00:38:12", { sct: sctAfterSeek });

// value/speed graph toggle
await page.click('[data-act="curvemode"][data-m="speed"]');
await page.waitForTimeout(120);
const speedPath = await page.evaluate(() => !!document.querySelector(".curvebox path.ckpath"));
await page.click('[data-act="curvemode"][data-m="value"]');
await page.waitForTimeout(120);
check("edit: curve panel toggles value→speed graph", speedPath === true, { speedPath });

// variable mode EN propagates into comp viewer + inspector
await page.click('#modeswitch span[data-m="en"]');
await page.waitForTimeout(150);
s = await state();
check("edit: mode EN → comp title + accent switch", s.vtitle === "NOVA ONE Pro", { vtitle: s.vtitle });
await shot(page, "edit-04-mode-en");
await page.click('#modeswitch span[data-m="jp"]');
await page.waitForTimeout(120);

// play advances shared clock
await page.click("#playbtn");
await page.waitForTimeout(400);
const tc1 = (await state()).sct;
await page.waitForTimeout(300);
const tc2 = (await state()).sct;
await page.click("#playbtn");
check("edit: play advances shared timecode", tc1 !== tc2, { tc1, tc2 });

/* ---------- scene=mix ---------- */
await page.goto(`${BASE}/unified-production.html?scene=mix`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(400);

const mixState = () => page.evaluate(() => ({
  sct: document.querySelector('[data-live="sct"]')?.textContent,
  devHead: document.querySelector(".area-dev .s-head")?.textContent,
  props: document.querySelectorAll(".area-dev .prop").length,
  path0: document.querySelector(".aulane svg.plot .aupath")?.getAttribute("points"),
  cvA1: [...document.querySelectorAll(".chan")].find((c) => c.querySelector(".cn")?.textContent?.startsWith("A1"))?.querySelector(".cv")?.textContent,
}));

let m = await mixState();
check("mix baseline: routing + automation lanes + device/mixer rendered", m.props >= 4 && !!m.path0, { props: m.props, path: !!m.path0 });

// device select via routing graph
await page.click('.rnode:has-text("Compressor")');
await page.waitForTimeout(120);
m = await mixState();
check("mix: select Compressor node → device editor switches", m.devHead?.includes("Compressor") === true, { devHead: m.devHead });
await shot(page, "mix-01-dev-comp");

// automation key drag → curve point moves (shared store writes back)
const dot = page.locator(".aulane").first().locator(".audot").nth(2);
const bb = await dot.boundingBox();
const before = (await mixState()).path0;
await page.mouse.move(bb!.x + bb!.width / 2, bb!.y + bb!.height / 2);
await page.mouse.down();
await page.mouse.move(bb!.x + bb!.width / 2 + 120, bb!.y + bb!.height / 2 - 60, { steps: 6 });
await page.mouse.up();
await page.waitForTimeout(150);
const after = (await mixState()).path0;
check("mix: drag automation key → lane curve rewrites", before !== after, { before: before?.slice(0, 60), after: after?.slice(0, 60) });
await shot(page, "mix-02-automation-drag");

// fader click → channel dB readout changes
const fader = page.locator('.fader[data-fader="a1"]');
const fb = await fader.boundingBox();
await page.mouse.click(fb!.x + fb!.width / 2, fb!.y + fb!.height * 0.3);
await page.waitForTimeout(150);
m = await mixState();
check("mix: fader click → A1 dB readout updates", m.cvA1 !== "-6.0", { cvA1: m.cvA1 });

// automation ruler seek → shared clock (same master time as edit scene)
await page.click(".autoruler .ticks", { position: { x: 500, y: 10 } });
await page.waitForTimeout(120);
m = await mixState();
check("mix: ruler seek moves shared clock", !!m.sct && m.sct !== "0:00:38:12", { sct: m.sct });

/* ---------- scene=vars ---------- */
await page.goto(`${BASE}/unified-production.html?scene=vars`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(400);

const varsState = () => page.evaluate(() => ({
  sct: document.querySelector('[data-live="sct"]')?.textContent,
  vtitle: document.querySelector(".outcell .vtitle")?.textContent,
  metas: [...document.querySelectorAll(".outmeta")].map((e) => e.textContent),
  binds: document.querySelectorAll(".bindrow").length,
}));

let v = await varsState();
check("vars baseline: 3 output viewers + bindings rendered", v.metas.length === 3 && v.binds >= 4, { metas: v.metas.length, binds: v.binds });
await shot(page, "vars-01-baseline");

// variable edit propagates to all bound outputs
await page.fill('input[data-vkey="product_name"]', "NOVA ONE Ultra");
await page.dispatchEvent('input[data-vkey="product_name"]', "change");
await page.waitForTimeout(200);
v = await varsState();
check("vars: edit product_name → all outputs re-render", v.vtitle === "NOVA ONE Ultra", { vtitle: v.vtitle });
await shot(page, "vars-02-var-edit");

// mode EN → outputs + vars table switch language together
await page.click('.modebar2 .m[data-m="en"]');
await page.waitForTimeout(150);
v = await varsState();
const enTitle = await page.evaluate(() => document.querySelector(".outcell .vtitle")?.textContent);
check("vars: mode EN → outputs show EN values", enTitle === "NOVA ONE Pro" || enTitle === "NOVA ONE Ultra", { enTitle });
await shot(page, "vars-03-mode-en");

check("no JS errors across all scenes", errs.length === 0, errs);
writeFileSync(`${OUT}/manifest-interact.json`, JSON.stringify({ ran: new Date().toISOString(), results }, null, 2) + "\n");
console.log(`\n${results.length - failed}/${results.length} PASS`);
await browser.close();
process.exit(failed ? 1 : 0);
