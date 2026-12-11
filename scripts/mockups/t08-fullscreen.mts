import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

// T08 full-screen evidence probe: captures every current surface at
// fixed viewports for the v0.3.0 freeze proof. Case names mirror
// docs/verification/2026-12-04-v030-baseline/manifest.json so the
// before/after pairs line up one-to-one; adopted-IA additions are
// prefixed `adopted-`.
//
// PNG frames go to the scratch dir passed as argv[3]; the capture
// manifest is written to the verification dir passed as argv[4].
// See scripts/mockups/t08-fullscreen.sh.
//
// Usage: bun scripts/mockups/t08-fullscreen.mts <base-url> <png-dir> <out-dir>
//
// Render-readiness contract (a screenshot is evidence only after ALL of):
//   - navigation reached `load` (not just DOMContentLoaded)
//   - document.fonts reports `loaded`
//   - every `use` reference into icons.svg resolves to a symbol id that
//     exists in the fetched sprite
//   - every rendered (visible) svg>use has a non-empty painted bbox —
//     unresolved sprite references paint nothing and fail this check
//   - no same-origin request failed and no response returned >= 400
//     (favicon excluded)
// A case that cannot reach readiness within the timeout is retried once
// on a fresh page; if it still fails, no PNG is written, the case is
// recorded `failed` in the manifest, and the probe exits non-zero so a
// partial evidence set cannot pass silently. After capture, cases that
// share identical path+viewport+fullPage (parity pairs such as
// `finish-1600`/`app-finish`) must produce byte-identical PNGs; a
// mismatch is recorded and also fails the run.

const [base, pngDir, outDir] = process.argv.slice(2);
if (!base || !pngDir || !outDir) {
  console.error("usage: bun t08-fullscreen.mts <base-url> <png-dir> <out-dir>");
  process.exit(1);
}

type Shot = { name: string; path: string; viewport?: { width: number; height: number }; fullPage?: boolean };
const CASES: Shot[] = [
  /* ---- baseline parity set (same fixture paths as T01 manifest) ---- */
  { name: "composite-1600", path: "/app.html?stage=composite" },
  { name: "composite-expanded-1600", path: "/app.html?stage=composite&tlopen=1" },
  { name: "composite-project-interview-1600", path: "/app.html?stage=composite&pitem=interview_a.mov" },
  { name: "composite-unit-frames-1600", path: "/app.html?stage=composite&unit=frames" },
  { name: "composite-unit-count-1600", path: "/app.html?stage=composite&unit=count" },
  { name: "composite-unit-feet-1600", path: "/app.html?stage=composite&unit=feet" },
  { name: "composite-1280", path: "/app.html?stage=composite", viewport: { width: 1280, height: 720 } },
  { name: "composite-wide-1920", path: "/app.html?stage=composite", viewport: { width: 1920, height: 1080 } },
  { name: "animate-1600", path: "/app.html?stage=animate" },
  { name: "finish-1600", path: "/app.html?stage=finish" },
  { name: "review-1600", path: "/app.html?stage=review" },
  { name: "catalog-1600", path: "/system.html" },
  { name: "index", path: "/index.html", fullPage: true },
  { name: "system", path: "/system.html" },
  { name: "system-full", path: "/system.html", fullPage: true },
  { name: "app-composite", path: "/app.html?stage=composite" },
  { name: "app-animate", path: "/app.html?stage=animate" },
  { name: "app-finish", path: "/app.html?stage=finish" },
  { name: "app-review", path: "/app.html?stage=review" },
  /* ---- adopted-IA additions (v0.3.0 surfaces) ---- */
  { name: "adopted-canvas-composite", path: "/app.html?variant=canvas" },
  { name: "adopted-dockwin-composite", path: "/app.html?variant=dockwin" },
  { name: "adopted-pinfo-disclosure", path: "/app.html?variant=current&pinfo=1" },
  { name: "adopted-optional-all", path: "/app.html?variant=current&tlxfer=1&tliod=1&tlops=1" },
  /* variant=current is the default, so ?variant=current URLs render
     identically to the unqualified baseline-parity paths — adopted
     additions must exercise surfaces the parity set cannot reach.
     canvas/dockwin finish carry the R08 scope-layout contract in the
     two topology shells. */
  { name: "adopted-canvas-finish", path: "/app.html?variant=canvas&stage=finish" },
  { name: "adopted-dockwin-finish", path: "/app.html?variant=dockwin&stage=finish" },
];

const READINESS_TIMEOUT = 20000;
const MAX_ATTEMPTS = 2;

/* In-page readiness predicate. Returns true only when fonts are loaded,
   every *.svg#id referenced by a <use> exists in the fetched sprite, and
   every *rendered* svg>use paints a non-empty bbox. */
async function readinessCheck(): Promise<boolean> {
  if (document.fonts.status !== "loaded") return false;
  const uses = [...document.querySelectorAll("use")];
  const ids = new Set<string>();
  for (const u of uses) {
    const href = u.getAttribute("href") || "";
    const hash = href.indexOf("#");
    if (hash > 0 && href.slice(0, hash).endsWith(".svg")) ids.add(href.slice(hash + 1));
  }
  if (ids.size > 0) {
    const res = await fetch("icons.svg");
    if (!res.ok) return false;
    const sprite = await res.text();
    for (const id of ids) if (!sprite.includes(`id="${id}"`)) return false;
  }
  for (const u of uses) {
    const svg = u.closest("svg");
    if (!svg || !svg.checkVisibility()) continue;
    try {
      const b = svg.getBBox();
      if (!(b.width > 0 && b.height > 0)) return false;
    } catch {
      return false;
    }
  }
  return true;
}

type CaseResult = {
  name: string;
  path: string;
  viewport: { width: number; height: number };
  fullPage: boolean;
  status: "ok" | "failed";
  attempts: number;
  error?: string;
};

const browser = await chromium.launch({ channel: "chrome" });
const results: CaseResult[] = [];

async function capture(c: Shot): Promise<CaseResult> {
  const viewport = c.viewport ?? { width: 1600, height: 900 };
  const baseResult: CaseResult = {
    name: c.name, path: c.path, viewport, fullPage: !!c.fullPage,
    status: "failed", attempts: 0,
  };
  let lastError = "";
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    baseResult.attempts = attempt;
    const page = await browser.newPage({ viewport });
    page.setDefaultNavigationTimeout(120000);
    const netErrors: string[] = [];
    page.on("requestfailed", (r) => {
      if (!r.url().includes("favicon")) netErrors.push(`failed ${r.url()} (${r.failure()?.errorText})`);
    });
    page.on("response", (r) => {
      if (r.status() >= 400 && !r.url().includes("favicon")) netErrors.push(`HTTP ${r.status()} ${r.url()}`);
    });
    try {
      await page.goto(`${base}${c.path}`, { waitUntil: "load" });
      await page.waitForFunction(readinessCheck, null, {
        timeout: READINESS_TIMEOUT,
        polling: 250,
      });
      if (netErrors.length > 0) throw new Error(`network: ${netErrors.join("; ")}`);
      await page.screenshot({
        path: join(pngDir, `${c.name}.png`),
        fullPage: !!c.fullPage,
        /* system.html is a heavy catalog page; under load the default
           30s screenshot budget is not enough */
        timeout: 120000,
      });
      baseResult.status = "ok";
      await page.close();
      return baseResult;
    } catch (e) {
      lastError = e instanceof Error ? e.message : String(e);
      await page.close().catch(() => {});
    }
  }
  baseResult.error = lastError;
  return baseResult;
}

for (const c of CASES) {
  const r = await capture(c);
  results.push(r);
  console.log(`${r.status === "ok" ? "ok" : "FAIL"} ${r.name}${r.attempts > 1 ? ` (attempts=${r.attempts})` : ""}${r.error ? ` — ${r.error}` : ""}`);
}
await browser.close();

/* Parity check: cases sharing identical path+viewport+fullPage must
   render byte-identical PNGs. */
const { readFileSync } = await import("node:fs");
const groups = new Map<string, CaseResult[]>();
for (const r of results.filter((r) => r.status === "ok")) {
  const key = `${r.path}|${r.viewport.width}x${r.viewport.height}|${r.fullPage}`;
  groups.set(key, [...(groups.get(key) ?? []), r]);
}
const parity: { group: string; members: string[]; identical: boolean }[] = [];
let parityFailed = false;
for (const [key, members] of groups) {
  if (members.length < 2) continue;
  const [first, ...rest] = members;
  const buf = readFileSync(join(pngDir, `${first.name}.png`));
  const identical = rest.every((m) =>
    buf.equals(readFileSync(join(pngDir, `${m.name}.png`))));
  parity.push({ group: key, members: members.map((m) => m.name), identical });
  if (!identical) parityFailed = true;
}

const failed = results.filter((r) => r.status !== "ok");
writeFileSync(join(outDir, "t08-capture-manifest.json"), JSON.stringify({
  schema: "v030-t08-capture/2",
  browser: "Chrome channel via playwright",
  deviceScaleFactor: 1,
  imageEncoding: "lossless WebP via cwebp (see t08-fullscreen.sh)",
  baselineManifest: "docs/verification/2026-12-04-v030-baseline/manifest.json",
  readiness: "load event + document.fonts + icons.svg symbol resolution + painted bbox for visible svg>use + zero failed/4xx-5xx same-origin requests; one retry per case; parity groups must be byte-identical",
  cases: results,
  parity,
}, null, 2) + "\n");

if (failed.length > 0 || parityFailed) {
  console.error(`capture incomplete: ${failed.length} failed case(s), ${parityFailed ? "parity mismatch" : "parity ok"}`);
  process.exit(1);
}
console.log(`captured ${results.length} surfaces (${parity.length} parity groups identical)`);
