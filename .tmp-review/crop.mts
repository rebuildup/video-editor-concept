import { chromium } from "playwright";

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
await page.goto("file:///Users/rebui/work/strata-wt2/mockups/app.html?stage=animate", { waitUntil: "load" });
await page.waitForTimeout(500);
const D = "/Users/rebui/work/strata-wt2/.tmp-review/";
const crops: [string, number, number, number, number][] = [
  ["tb", 0, 30, 470, 40],
  ["rt", 1280, 90, 320, 200],
  ["gr", 120, 560, 780, 340],
  ["rul", 0, 530, 1600, 110],
  ["rb", 1280, 380, 320, 120],
  ["proj", 0, 90, 300, 200],
  ["viewer", 500, 150, 560, 320],
];
for (const [name, x, y, w, h] of crops) {
  await page.screenshot({ path: `${D}${name}.png`, clip: { x, y, width: w, height: h }, scale: "device" });
}
await browser.close();
console.log("ok");
