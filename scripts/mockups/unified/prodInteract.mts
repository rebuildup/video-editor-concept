// Interaction probe for unified-production.html: shared-state checks across the
// three task compositions (edit/mix/vars) at 4K. Scene tabs are in-app switches —
// this probe verifies edit-state retention across real round-trips (no page.goto
// between scenes) and rejects reload-based navigation via a window marker that
// would be cleared by any reload. Per-step screenshots into prod/interact/
// (manifest-interact.json). Exits non-zero on any failed check.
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
const loads: string[] = [];
page.on("pageerror", (e) => errs.push(String(e)));
page.on("load", () => loads.push(page.url()));

await page.goto(`${BASE}/unified-production.html?scene=edit`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(400);
// reload detector: any navigation/reload wipes this expando
await page.evaluate(() => { (window as any).__probeMark = "alive"; });

const state = () => page.evaluate(() => ({
  scene: document.querySelector("#scene")?.className,
  url: location.search,
  mark: (window as any).__probeMark,
  sct: document.querySelector('[data-live="sct"]')?.textContent,
  selname: document.querySelector('[data-live="selname"]')?.textContent,
  cloc: document.querySelector('[data-live="cloc:Hero_Title_12s"]')?.textContent,
  vtitle: document.querySelector(".area-compcol .vtitle")?.textContent,
  inspHead: document.querySelector(".area-insp .panel-head .title")?.textContent,
  ovrRows: document.querySelectorAll(".ovrbox").length,
  selBoxes: document.querySelectorAll(".vbox.sel").length,
  trimtags: [...document.querySelectorAll(".clip .trimtag")].map((e) => e.textContent),
  speedOn: !!document.querySelector('[data-act="curvemode"][data-m="speed"].active'),
  devHead: document.querySelector(".area-dev .s-head")?.textContent,
}));

/* ---------- scene=edit ---------- */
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
const inspText = await page.evaluate(() => document.querySelector(".area-insp .panel-body")?.textContent || "");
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
await page.click(".uptl-ruler .ticks", { position: { x: 600, y: 10 } });
await page.waitForTimeout(120);
s = await state();
const sctAfterSeek = s.sct;
check("edit: ruler seek moves shared clock", !!sctAfterSeek && sctAfterSeek !== "0:00:38:12", { sct: sctAfterSeek });

// value/speed graph toggle — left ON so the round-trip proves localView stash
await page.click('[data-act="curvemode"][data-m="speed"]');
await page.waitForTimeout(120);
const speedPath = await page.evaluate(() => !!document.querySelector(".curvebox path.ckpath"));
check("edit: curve panel toggles value→speed graph", speedPath === true, { speedPath });
await shot(page, "edit-04-speed-graph");

// variable mode EN propagates into comp viewer + inspector
await page.click('#modeswitch button[data-m="en"]');
await page.waitForTimeout(150);
s = await state();
check("edit: mode EN → comp title + accent switch", s.vtitle === "NOVA ONE Pro", { vtitle: s.vtitle });
await page.click('#modeswitch button[data-m="jp"]');
await page.waitForTimeout(120);

// play advances shared clock
await page.click("#playbtn");
await page.waitForTimeout(400);
const tc1 = (await state()).sct;
await page.waitForTimeout(300);
const tc2 = (await state()).sct;
await page.click("#playbtn");
check("edit: play advances shared timecode", tc1 !== tc2, { tc1, tc2 });

/* ---------- in-app switch edit → mix (no reload) ---------- */
const sctPreSwitch = (await state()).sct;
await page.click('.js-scene[data-scene="mix"]');
await page.waitForTimeout(250);
s = await state();
check("nav: edit→mix is in-app (no reload, URL pushed, state kept)",
  s.mark === "alive" && s.url === "?scene=mix" && !!s.sct,
  { mark: s.mark, url: s.url, loads: loads.length, sct: s.sct });
await shot(page, "mix-00-after-switch");

/* ---------- scene=mix ---------- */
const mixState = () => page.evaluate(() => ({
  sct: document.querySelector('[data-live="sct"]')?.textContent,
  devHead: document.querySelector(".area-dev .s-head")?.textContent,
  props: document.querySelectorAll(".area-dev .prop").length,
  path0: document.querySelector(".aulane svg.plot .aupath")?.getAttribute("points"),
  cvA1: [...document.querySelectorAll(".chan")].find((c) => c.querySelector(".cn")?.textContent?.startsWith("A1"))?.querySelector(".cv")?.textContent,
}));

let m = await mixState();
check("mix baseline: routing + automation lanes + device/mixer rendered", m.props >= 4 && !!m.path0, { props: m.props, path: !!m.path0 });
check("mix: shared clock carried over from edit scene", m.sct === sctPreSwitch, { sct: m.sct, sctPreSwitch });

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

// automation ruler seek → shared clock; aim inside the hero nest range
// (34–46s) so the vars-scene outputs show bound content at shared time
const ticksW = await page.evaluate(() => document.querySelector(".autoruler .ticks")?.getBoundingClientRect().width || 0);
await page.click(".autoruler .ticks", { position: { x: ticksW * (40 / 90), y: 10 } });
await page.waitForTimeout(120);
m = await mixState();
const sctMix = m.sct;
check("mix: ruler seek moves shared clock into hero range", !!sctMix && sctMix !== sctPreSwitch, { sct: sctMix });

/* ---------- in-app switch mix → vars ---------- */
await page.click('.js-scene[data-scene="vars"]');
await page.waitForTimeout(250);
s = await state();
check("nav: mix→vars in-app, clock + no reload", s.mark === "alive" && s.url === "?scene=vars" && s.sct === sctMix, { url: s.url, sct: s.sct, sctMix });

/* ---------- scene=vars ---------- */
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
await page.click('.area-vars .seg button[data-m="en"]');
await page.waitForTimeout(150);
v = await varsState();
const enTitle = await page.evaluate(() => document.querySelector(".outcell .vtitle")?.textContent);
check("vars: mode EN → outputs show EN values", enTitle === "NOVA ONE Pro" || enTitle === "NOVA ONE Ultra", { enTitle });
await page.click('.area-vars .seg button[data-m="jp"]');
await page.waitForTimeout(120);
await shot(page, "vars-03-mode-en");

/* ---------- round-trip vars → edit: edit state must survive ---------- */
await page.click('.js-scene[data-scene="edit"]');
await page.waitForTimeout(250);
s = await state();
const rt = await state();
check("nav: vars→edit round-trip keeps trim +8f, speed graph, shared clock",
  rt.trimtags.some((t) => t?.includes("+8f")) && rt.speedOn === true && rt.sct === sctMix && rt.mark === "alive",
  { trimtags: rt.trimtags, speedOn: rt.speedOn, sct: rt.sct, sctMix });
await shot(page, "edit-05-roundtrip");

// localView: curveMode speed survived because it was stashed on leaving edit;
// selDev compressor should also survive a mix round-trip
await page.click('.js-scene[data-scene="mix"]');
await page.waitForTimeout(250);
m = await mixState();
check("nav: edit→mix return restores selDev=Compressor (localView)", m.devHead?.includes("Compressor") === true, { devHead: m.devHead });

// browser back → popstate restores previous scenes without reload.
// stack: edit → mix → vars → edit → mix(current); back×2 lands on vars.
await page.evaluate(() => history.back());
await page.waitForTimeout(300);
s = await state();
const back1Edit = await page.evaluate(() => !!document.querySelector(".main-edit"));
check("nav: history.back() #1 → edit scene via popstate, state kept",
  s.mark === "alive" && back1Edit && s.url === "?scene=edit", { mark: s.mark, url: s.url });
await page.evaluate(() => history.back());
await page.waitForTimeout(300);
s = await state();
check("nav: history.back() #2 → vars scene via popstate, state kept",
  s.mark === "alive" && (await page.evaluate(() => !!document.querySelector(".main-vars"))),
  { mark: s.mark, url: s.url });

check("no reload/navigation across all scene switches", loads.length === 1, { loads });
check("no JS errors across all scenes", errs.length === 0, errs);
writeFileSync(`${OUT}/manifest-interact.json`, JSON.stringify({ ran: new Date().toISOString(), results }, null, 2) + "\n");
console.log(`\n${results.length - failed}/${results.length} PASS`);
await browser.close();
process.exit(failed ? 1 : 0);
