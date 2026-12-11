// Dumps unified-ops.html local timecode/trim tag for default vs ?trim=4. Stdout only.
// Requires: playwright + Google Chrome, and `python3 -m http.server 8473 -d mockups`
// running beforehand. Run: bun scripts/mockups/unified/d06/checks/trimVerify.mts

import { chromium } from "playwright";
const browser = await chromium.launch({ channel: "chrome" });
for (const q of ["", "?trim=4"]) {
  const page = await browser.newPage({ viewport: { width: 3840, height: 2160 } });
  await page.goto(`http://localhost:8473/unified-ops.html${q}`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(300);
  const m = await page.evaluate(() => ({
    clocal: [...document.querySelectorAll('[data-fx="clocal"]')].map(e => e.textContent),
    trimtag: [...document.querySelectorAll('[data-fx="trimtag"]')].map(e => e.textContent),
  }));
  console.log(q || "(default)", JSON.stringify(m));
  await page.close();
}
await browser.close();
