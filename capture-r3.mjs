import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'fs';

const OUT = '/tmp/r3-raw';
mkdirSync(OUT, { recursive: true });
const states = [
  ['composite', 'app.html'],
  ['composite-open', 'app.html?tlopen=1'],
  ['composite-solo', 'app.html?solo=Text%20%E2%80%94%20Title'],
  ['composite-ctx-layer', 'app.html?ctx=layer'],
  ['animate', 'app.html?stage=animate'],
  ['finish', 'app.html?stage=finish'],
  ['review', 'app.html?stage=review'],
];
const variants = ['focus', 'rails', 'deck'];
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });

async function measure(url) {
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(350);
  return page.evaluate(() => {
    const rect = s => { const e = document.querySelector(s); if (!e) return null;
      const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; };
    const overflow = s => { const e = document.querySelector(s); return e ? e.scrollHeight - e.clientHeight : null; };
    const head = document.querySelector('.tl-head');
    const wrap = document.querySelector('.tl-rows-wrap');
    const visRows = (root) => {
      if (!root) return null;
      const rb = root.getBoundingClientRect();
      return [...root.querySelectorAll(':scope > .tl-row')].filter(r => {
        const b = r.getBoundingClientRect();
        return b.bottom > rb.top + 1 && b.top < rb.bottom - 1;
      }).length;
    };
    const totalLayerRows = document.querySelectorAll('.tl-head > .tl-row[data-ctx="layer"]').length;
    const projBody = document.querySelector('.project-panel .panel-body');
    const ecBody = document.querySelector('.right.panel .panel-body') || document.querySelector('.panel.ec .panel-body');
    return {
      project: rect('.project-panel'), ec: rect('.right.panel') || rect('.panel.ec'),
      center: rect('.center'), viewer: rect('.viewer'), tl: rect('.tl'),
      trackWrap: rect('.tl-rows-wrap'),
      projOverflow: overflow('.project-panel .panel-body'),
      ecOverflow: overflow('.right.panel .panel-body') ?? overflow('.panel.ec .panel-body'),
      projContentBottom: projBody ? (() => { const r = projBody.getBoundingClientRect(); const k = projBody.lastElementChild; return k ? Math.round(k.getBoundingClientRect().bottom - r.top) : null; })() : null,
      ecContentBottom: ecBody ? (() => { const r = ecBody.getBoundingClientRect(); const k = ecBody.lastElementChild; return k ? Math.round(k.getBoundingClientRect().bottom - r.top) : null; })() : null,
      headRowsVisible: head ? visRows(head) : null,
      trackRowsVisible: wrap ? visRows(wrap.querySelector('.tl-rows')) : null,
      totalLayerRows,
      headScrollH: head ? head.scrollHeight : null, headClientH: head ? head.clientHeight : null,
    };
  });
}

const measurements = {};
for (const [tag, port] of [['before', 8473], ['after', 8472 === 8471 ? 8471 : 8472]]) {
  // after server is on 8471 in this run
}
for (const [tag, port] of [['before', 8473], ['after', 8471]]) {
  for (const [name, path] of states) {
    const url = `http://localhost:${port}/${path}`;
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(350);
    await page.screenshot({ path: `${OUT}/${tag}-${name}.png` });
    measurements[`${tag}-${name}`] = await measure(url);
  }
  await page.goto(`http://localhost:${port}/system.html`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(350);
  await page.screenshot({ path: `${OUT}/${tag}-system.png` });
  await page.screenshot({ path: `${OUT}/${tag}-system-full.png`, fullPage: true });
}
for (const v of variants) {
  for (const [name, path] of states) {
    const url = `http://localhost:8471/${path}${path.includes('?') ? '&' : '?'}variant=${v}`;
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(350);
    await page.screenshot({ path: `${OUT}/cand-${v}-${name}.png` });
    measurements[`cand-${v}-${name}`] = await measure(url);
  }
}
writeFileSync(`${OUT}/measurements.json`, JSON.stringify(measurements, null, 1));
console.log('done', Object.keys(measurements).length);
await browser.close();
