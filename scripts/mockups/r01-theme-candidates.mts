import { chromium } from "playwright";

const out = ".tmp/r01-candidates";
const base = "http://localhost:8490/app.html?variant=current";

const candidates: Record<string, string> = {
  "a-cool": `
    --p-n0:#090a0d;--p-n1:#0c0d10;--p-n2:#101216;--p-n3:#16181d;--p-n4:#1e2128;--p-n5:#282c34;--p-n6:#333845;
    --p-n-press:#171a20;--p-n-sel:#232630;--p-n-ov:#21252d;
    --p-i0:#eef0f4;--p-i1:#a5aab3;--p-i2:#878d97;--p-i3:#5d616a;--p-i-inv:#101216;
    --p-accent:#7ea6ff;--p-accent-press:#7197f0;--p-accent-soft:rgba(126,166,255,.15);--p-accent-line:rgba(126,166,255,.45);`,
  "b-neutral": `
    --p-n0:#090909;--p-n1:#0d0d0d;--p-n2:#111111;--p-n3:#191919;--p-n4:#212121;--p-n5:#2b2b2b;--p-n6:#363636;
    --p-n-press:#171717;--p-n-sel:#232323;--p-n-ov:#1f1f1f;
    --p-i0:#ededed;--p-i1:#a3a3a3;--p-i2:#858585;--p-i3:#5c5c5c;--p-i-inv:#111111;
    --p-accent:#7aa2ff;--p-accent-press:#6d93f2;--p-accent-soft:rgba(122,162,255,.15);--p-accent-line:rgba(122,162,255,.45);`,
  "c-deep": `
    --p-n0:#07080a;--p-n1:#0a0b0d;--p-n2:#0e1013;--p-n3:#14161b;--p-n4:#1b1e25;--p-n5:#242832;--p-n6:#2e333d;
    --p-n-press:#151821;--p-n-sel:#20242c;--p-n-ov:#1d212a;
    --p-i0:#f2f4f8;--p-i1:#a8adb8;--p-i2:#8a909b;--p-i3:#61666f;--p-i-inv:#0e1013;
    --p-accent:#86aaff;--p-accent-press:#7699f5;--p-accent-soft:rgba(134,170,255,.15);--p-accent-line:rgba(134,170,255,.45);`,
};

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
for (const [name, vars] of Object.entries(candidates)) {
  await page.goto(base, { waitUntil: "load" });
  await page.addStyleTag({ content: `:root{${vars}}` });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}-${name}.png` });
}
await browser.close();
console.log("done");
