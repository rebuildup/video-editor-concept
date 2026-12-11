// Captures the unified-ops.html initial-state param matrix (17 states x 4K/1080p) into d06/ (manifest-states.json).
// Requires: playwright + Google Chrome, and `python3 -m http.server 8473 -d mockups`
// running beforehand. Run: bun scripts/mockups/unified/d06/matrix/statesCapture.mts

import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
const ROOT = new URL("../../../../../", import.meta.url).pathname;
const BASE = "http://localhost:8473";
const OUT = `${ROOT}docs/verification/2026-12-11-unified-production/d06`;
mkdirSync(OUT, { recursive: true });
// U01–U04: every param state is an initial condition of the SAME
// fixture/state store; metrics assert real surfaces, not DOM counts.
const STATES = [
  { q: "", tag: "default" },
  { q: "?mode=en", tag: "mode-en" },
  { q: "?trim=4", tag: "trim4" },
  { q: "?trim=4&mode=en", tag: "trim4-en" },
  { q: "?beat=1", tag: "beat" },
  { q: "?nav=closed", tag: "navclosed" },
  { q: "?only=seq", tag: "onlyseq" },
  { q: "?only=seq&beat=1", tag: "onlyseq-beat" },
  { q: "?sel=text2", tag: "sel-text2" },
  { q: "?sel=text2&mode=en", tag: "sel-text2-en" },
  { q: "?view=vars", tag: "vars" },
  { q: "?view=sig", tag: "sig" },
  { q: "?panes=o11", tag: "o11" },
  { q: "?panes=o11&mode=en", tag: "o11-en" },
  { q: "?cut=916", tag: "cut916" },
  { q: "?cut=916&mode=en", tag: "cut916-en" },
  { q: "?cut=916&sel=text2", tag: "cut916-sel" },
];
const VPS = [{ w: 3840, h: 2160, tag: "4k" }, { w: 1920, h: 1080, tag: "1080p" }];
const browser = await chromium.launch({ channel: "chrome" });
const manifest: any = { captured: new Date().toISOString(), artifact: "mockups/unified-ops.html", states: [] };
for (const s of STATES) for (const vp of VPS) {
  const page = await browser.newPage({ viewport: { width: vp.w, height: vp.h } });
  const errs: string[] = [];
  page.on("pageerror", (e) => errs.push(String(e)));
  await page.goto(`${BASE}/unified-ops.html${s.q}`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(350);
  const m = await page.evaluate(() => {
    const vis = (el: Element) => (el as HTMLElement).offsetParent !== null;
    const box = (el: Element | null) => {
      if (!el) return null;
      const b = el.getBoundingClientRect();
      return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) };
    };
    const viewers = [...document.querySelectorAll(".viewer")].filter(vis).map((v) => {
      const b = v.getBoundingClientRect();
      return { w: Math.round(b.width), h: Math.round(b.height), asp: +(b.width / b.height).toFixed(3) };
    });
    return {
      docOverflow:
        document.documentElement.scrollWidth > innerWidth + 1 ||
        document.documentElement.scrollHeight > innerHeight + 1,
      panes: [...document.querySelectorAll(".pane")].filter(vis).map((p) => p.dataset.pane),
      floats: document.querySelectorAll(".float-win").length,
      tabs: [...document.querySelectorAll(".tab")].filter(vis).length,
      viewers,
      clips: [...document.querySelectorAll(".clip")].filter(vis).length,
      lrows: [...document.querySelectorAll(".lrow")].filter(vis).length,
      snodes: [...document.querySelectorAll(".snode")].filter(vis).length,
      props: [...document.querySelectorAll(".prop")].filter(vis).length,
      ovrdge: [...document.querySelectorAll(".ovrbadge")].filter(vis).length,
      selname: [...document.querySelectorAll('[data-fx="selname"]')].map((e) => e.textContent),
      selstate: [...document.querySelectorAll('[data-fx="selstate"]')].map((e) => e.textContent),
      lct: [...document.querySelectorAll('[data-live^="lct:"]')].map((e) => `${e.dataset.live}=${e.textContent}`),
      sct: [...document.querySelectorAll('[data-live="sct"]')].map((e) => e.textContent),
      cloc: [...document.querySelectorAll('[data-live^="cloc:"]')].map((e) => `${e.dataset.live}=${e.textContent}`),
      trimtag: [...document.querySelectorAll('[data-fx="trimtag"]')].map((e) => e.textContent),
      varmode: [...document.querySelectorAll('[data-fx="varmode"]')].map((e) => e.textContent),
      inspHead: document.querySelector(".side .p-head")?.textContent ?? null,
      tagline: document.querySelector(".vtag")?.textContent ?? null,
      vtitle: document.querySelector(".vtitle")?.textContent ?? null,
    };
  });
  const file = `ops-${s.tag}-${vp.tag}.png`;
  await page.screenshot({ path: `${OUT}/${file}` });
  manifest.states.push({ query: s.q, state: s.tag, viewport: `${vp.w}x${vp.h}`, file, errors: errs, ...m });
  const v0 = m.viewers[0] ? `${m.viewers[0].w}x${m.viewers[0].h}` : "-";
  console.log(
    `${s.tag}/${vp.tag}: overflow=${m.docOverflow} panes=${m.panes.length} floats=${m.floats} viewers=${m.viewers.length}(${v0}) clips=${m.clips} ovr=${m.ovrdge} sel=${m.selname[0]} tagline=${JSON.stringify(m.tagline)} errs=${errs.length}`
  );
  await page.close();
}
writeFileSync(`${OUT}/manifest-states.json`, JSON.stringify(manifest, null, 2) + "\n");
await browser.close();
