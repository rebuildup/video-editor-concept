import { chromium } from "playwright";

const base = "http://localhost:8490/app.html?variant=current";
const candidates: Record<string, string> = {
  "current": "",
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

const lum = (r: number, g: number, b: number) => {
  const f = (c: number) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const contrast = (a: number[], b: number[]) => {
  const [l1, l2] = [lum(...a), lum(...b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};
const hex = (h: string): number[] => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
for (const [name, vars] of Object.entries(candidates)) {
  await page.goto(base, { waitUntil: "load" });
  if (vars) await page.addStyleTag({ content: `:root{${vars}}` });
  await page.waitForTimeout(300);
  const m = await page.evaluate(() => {
    const cs = getComputedStyle(document.body);
    const g = (n: string) => cs.getPropertyValue(n).trim();
    return {
      app: g("--bg-app"), panel: g("--bg-panel"), raised: g("--bg-raised"),
      hover: g("--bg-hover"), sunken: g("--bg-sunken"), sel: g("--bg-selected"),
      ink1: g("--ink-primary"), ink2: g("--ink-secondary"), ink3: g("--ink-tertiary"),
      accent: g("--accent"),
    };
  });
  const app = hex(m.app), panel = hex(m.panel), raised = hex(m.raised), sunken = hex(m.sunken);
  const i1 = hex(m.ink1), i2 = hex(m.ink2), i3 = hex(m.ink3), acc = hex(m.accent);
  const d = (a: number[], b: number[]) => Math.abs(lum(...a) - lum(...b));
  console.log(`\n== ${name}`);
  console.log(`surfaces app=${m.app} panel=${m.panel} raised=${m.raised} sunken=${m.sunken} sel=${m.sel}`);
  console.log(`steps L: app→panel ${d(app, panel).toFixed(3)} panel→raised ${d(panel, raised).toFixed(3)} raised→sunken ${d(raised, sunken).toFixed(3)}`);
  console.log(`contrast ink1/panel ${contrast(i1, panel).toFixed(2)} ink2/panel ${contrast(i2, panel).toFixed(2)} ink3/panel ${contrast(i3, panel).toFixed(2)} ink1/app ${contrast(i1, app).toFixed(2)}`);
  console.log(`accent/panel ${contrast(acc, panel).toFixed(2)} accent/app ${contrast(acc, app).toFixed(2)}`);
}
await browser.close();
