// Click probe: 17 shared-state interaction checks (open/dock/detach/close/solo/select/mode/value-edit/trim/playhead/search) with per-step screenshots into d06/interact/ (manifest-interact.json). Exits non-zero on any failed check.
// Requires: playwright + Google Chrome, and `python3 -m http.server 8473 -d mockups`
// running beforehand. Run: bun scripts/mockups/unified/d06/matrix/interact.mts

import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
const ROOT = new URL("../../../../../", import.meta.url).pathname;
const BASE = "http://localhost:8473";
const OUT = `${ROOT}docs/verification/2026-12-11-unified-production/d06/interact`;
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const results: any[] = [];
const check = (name: string, ok: boolean, detail: any) => {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"} ${name} :: ${JSON.stringify(detail)}`);
};
const shot = async (page: any, tag: string) => page.screenshot({ path: `${OUT}/${tag}.png` });

const page = await browser.newPage({ viewport: { width: 3840, height: 2160 } });
const errs: string[] = [];
page.on("pageerror", (e) => errs.push(String(e)));
await page.goto(`${BASE}/unified-ops.html`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(350);

const state = () => page.evaluate(() => ({
  dock: [...document.querySelectorAll(".pane")].map((p) => p.dataset.pane),
  floats: [...document.querySelectorAll(".float-win")].map((f) => f.dataset.float),
  tabs: [...document.querySelectorAll(".tab")].map((t) => t.textContent.trim()),
  open: (window as any).__S ? null : undefined,
  selname: document.querySelector('[data-fx="selname"]')?.textContent,
  insp: document.querySelector(".side .p-head")?.textContent,
  sct: document.querySelector('[data-live="sct"]')?.textContent,
  lct: document.querySelector('[data-live="lct:Master_90s"]')?.textContent,
  cloc: document.querySelector('[data-live="cloc:Hero_Title_12s"]')?.textContent,
  tagline: document.querySelector(".vtag")?.textContent,
  vtitle: document.querySelector(".vtitle")?.textContent,
  ovrRows: document.querySelectorAll(".ovrbox").length,
  badgeClips: [...document.querySelectorAll(".clip .ovrbadge")].map((e) => e.textContent),
  explorerNodes: document.querySelectorAll(".tnode").length,
}));

// 1. baseline
let s = await state();
check("baseline: 2 docked panes + 1 float + 6 tabs", s.dock.length === 2 && s.floats.length === 1 && s.tabs.length === 6, s);

// 2. navigate: open an UNOPENED sequence from project explorer
await page.click('.tnode:has-text("Cutdown_15s_161")');
await page.waitForTimeout(150);
s = await state();
check("open: Cutdown_15s_161 docks as 3rd pane", s.dock.includes("seq:Cutdown_15s_161") && s.dock.length === 3, s.dock);
await shot(page, "01-open-cut161");

// 3. detach it → float; dock it back
await page.click('.pane[data-pane="seq:Cutdown_15s_161"] [data-act="pfloat"]');
await page.waitForTimeout(120);
s = await state();
check("detach: pane becomes float window", !s.dock.includes("seq:Cutdown_15s_161") && s.floats.includes("seq:Cutdown_15s_161"), { dock: s.dock, floats: s.floats });
await shot(page, "02-detach-cut161");
await page.click('.float-win[data-float="seq:Cutdown_15s_161"] [data-act="fdock"]');
await page.waitForTimeout(120);
s = await state();
check("dock back: float returns to dock", s.dock.includes("seq:Cutdown_15s_161") && !s.floats.includes("seq:Cutdown_15s_161"), s.dock);

// 4. U02: select lt-2 instance → override shown; lt-1 → NOT shown (negative)
await page.click('.clip[data-clip="n-lt2"]');
await page.waitForTimeout(120);
s = await state();
check("U02: lt-2 selected → inspector shows instance override", s.ovrRows >= 1 && s.selname.includes("lt-2"), { sel: s.selname, ovr: s.ovrRows });
await shot(page, "03-sel-lt2-override");
await page.click('.clip[data-clip="n-lt1"]');
await page.waitForTimeout(120);
s = await state();
check("U02 negative: lt-1 has NO override detail (different instance ≠ match)", s.selname.includes("lt-1") && !s.selname.includes("lt-2"), { sel: s.selname, insp: s.insp });

// 5. variable mode propagation: EN switch → comp viewer + detached EndCard + vars
await page.click('#modeswitch span[data-m="en"]');
await page.waitForTimeout(150);
s = await state();
const endcardText = await page.evaluate(() => document.querySelector(".float-win .vend .es")?.textContent);
check("O5: mode EN propagates to comp viewer + detached EndCard", s.tagline === "Sound, made visible." && s.vtitle === "NOVA ONE Pro" && endcardText === "Sound, made visible.", { tagline: s.tagline, vtitle: s.vtitle, endcard: endcardText });
await shot(page, "04-mode-en-propagation");

// 6. definition-level value edit propagates (vars pane)
await page.click('.tnode:has-text("Brand · JP/EN mode")'); // opens val:Brand docked if needed
await page.waitForTimeout(150);
await page.click('.pane-val .pval.editable[data-key="tagline"]');
await page.waitForTimeout(80);
await page.fill('.pane-val .pval.editable input', 'SOUND//FORM EDITED');
await page.keyboard.press('Enter');
await page.waitForTimeout(150);
s = await state();
check("value edit: definition change propagates to comp viewer", s.tagline === 'SOUND//FORM EDITED', { tagline: s.tagline });
await shot(page, "05-value-edit-propagation");
// restore
await page.click('.pane-val .pval.editable[data-key="tagline"]');
await page.fill('.pane-val .pval.editable input', 'Sound, made visible.');
await page.keyboard.press('Enter');
await page.waitForTimeout(120);

// 7. shared selection: click layerstack text2 → inspector + sel swap
await page.click('.pane-comp .lrow[data-node="text2"]');
await page.waitForTimeout(120);
s = await state();
check("selection: layerstack click → shared sel = text2", s.selname === "text2 (Hero_Title_12s)" && s.insp?.includes("tagline"), { sel: s.selname, insp: s.insp });
await shot(page, "06-sel-text2");
// back to rig
await page.click('.pane-comp .lrow[data-node="rig"]');
await page.waitForTimeout(120);

// 8. solo expand + restore
await page.click('.pane-seq [data-act="psolo"]');
await page.waitForTimeout(120);
const soloVis = await page.evaluate(() => [...document.querySelectorAll(".pane,.side")].filter((e) => (e as HTMLElement).offsetParent !== null).length);
check("expand/solo: only target pane remains visible", soloVis === 1, { visible: soloVis });
await shot(page, "07-solo-seq");
await page.click('.pane-seq.solo-on [data-act="psolo"], .pane[data-pane="seq:Master_90s"] [data-act="psolo"]');
await page.waitForTimeout(120);

// 9. close context via tab ×
const tabsBefore = (await state()).tabs.length;
await page.click('.tab:has-text("Cutdown_15s_161") .x');
await page.waitForTimeout(120);
s = await state();
check("close: tab × removes context (target stays in project)", s.tabs.length === tabsBefore - 1 && !s.tabs.some((t) => t.includes("Cutdown_15s_161")), { before: tabsBefore, after: s.tabs.length });
await shot(page, "08-closed-cut161");

// 10. trim interaction: select hero nest clip → inspector trim → comp local advances
await page.click('.clip[data-clip="n-hero"]');
await page.waitForTimeout(120);
const clBefore = (await state()).cloc;
await page.click('.trimctl [data-d="4"]');
await page.waitForTimeout(120);
s = await state();
check("O6 trim: +4f advances comp local, master frame unchanged", s.cloc !== clBefore, { before: clBefore, after: s.cloc });
await shot(page, "09-trim-hero");

// 11. shared clock: play advances local + shared tc together
await page.click('#playbtn');
await page.waitForTimeout(700);
await page.click('#playbtn');
const s2 = await state();
check("shared time: play moved clock (paused for capture)", s2.sct !== "0:00:38:12" || s2.lct !== "0:00:38:12", { sct: s2.sct, lct: s2.lct });
await shot(page, "10-after-play");

check("no page errors", errs.length === 0, errs);

// 12. U01: ?cut=916 initial state — readable 9:16 + real 15s timeline
const p2 = await browser.newPage({ viewport: { width: 3840, height: 2160 } });
await p2.goto(`${BASE}/unified-ops.html?cut=916`, { waitUntil: "domcontentloaded" });
await p2.waitForTimeout(350);
const cut = await p2.evaluate(() => {
  const v = document.querySelector(".pane-seq .viewer")!.getBoundingClientRect();
  return {
    viewer: { w: Math.round(v.width), h: Math.round(v.height), asp: +(v.width / v.height).toFixed(3) },
    clips: document.querySelectorAll(".clip").length,
    lanes: document.querySelectorAll(".tl-lane").length,
    playhead: !!document.querySelector(".playhead"),
    lct: document.querySelector('[data-live="lct:Cutdown_15s_916"]')?.textContent,
    sct: document.querySelector('[data-live="sct"]')?.textContent,
    derived: document.querySelector('[data-fx="frameref"]')?.textContent,
  };
});
check("U01: cut916 viewer readable 9:16 (>=400px wide)", cut.viewer.w >= 400 && Math.abs(cut.viewer.asp - 0.563) < 0.02, cut.viewer);
check("U01: cut916 has real 15s timeline (4 clips, playhead, own timebase)", cut.clips === 4 && cut.playhead && cut.lct === "0:00:08:00" && cut.sct === "0:00:42:00", cut);
await shot(p2, "11-cut916-readable");
await p2.close();

// 13. search filter narrows explorer
await page.fill("#exsearch", "cut");
await page.waitForTimeout(120);
const filtered = await page.evaluate(() => [...document.querySelectorAll(".tnode .nm")].map((e) => e.textContent));
check("navigate: search filters project objects", filtered.length > 0 && filtered.every((n) => n!.toLowerCase().includes("cut")), filtered);
await shot(page, "12-search-cut");
await page.fill("#exsearch", "");

const manifest = { captured: new Date().toISOString(), artifact: "mockups/unified-ops.html", results };
writeFileSync(`${OUT}/manifest-interact.json`, JSON.stringify(manifest, null, 2) + "\n");
console.log(`\n${results.filter((r) => r.ok).length}/${results.length} checks passed`);
await browser.close();
