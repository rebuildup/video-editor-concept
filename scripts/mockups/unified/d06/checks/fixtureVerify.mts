// Dumps unified-ops.html fixture-derived values (timecode/frame/playhead/clip spans/ticks) for manual consistency checks. Stdout only.
// Requires: playwright + Google Chrome, and `python3 -m http.server 8473 -d mockups`
// running beforehand. Run: bun scripts/mockups/unified/d06/checks/fixtureVerify.mts

import { chromium } from "playwright";
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 3840, height: 2160 } });
await page.goto("http://localhost:8473/unified-ops.html", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(300);
const m = await page.evaluate(() => ({
  tc: [...document.querySelectorAll('[data-fx="tc"]')].map(e => e.textContent),
  frame: [...document.querySelectorAll('[data-fx="frame"]')].map(e => e.textContent),
  frameref: [...document.querySelectorAll('[data-fx="frameref"]')].map(e => e.textContent),
  playhead: (document.querySelector('[data-fx="playhead"]') as HTMLElement)?.style.left,
  clips: [...document.querySelectorAll('[data-span]')].map(e => `${(e as HTMLElement).style.left}/${(e as HTMLElement).style.width}`),
  ticks: [...document.querySelectorAll('[data-sec]')].map(e => (e as HTMLElement).style.left),
}));
console.log(JSON.stringify(m, null, 1));
await browser.close();
