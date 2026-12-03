#!/usr/bin/env bun
/* Regenerate the README media under docs/media/readme/ from current mockups.
   Serves mockups/ on $PORT (default 8473), captures viewport and element
   regions with Playwright, and writes PNG. Requires playwright + Chrome. */
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "../..");
const OUT = join(ROOT, "docs/media/readme");
const PORT = process.env.PORT ?? "8473";
const BASE = `http://localhost:${PORT}`;
mkdirSync(OUT, { recursive: true });

const srv = spawn("python3", ["-m", "http.server", PORT, "-d", join(ROOT, "mockups")], {
  stdio: "ignore",
});
const cleanup = () => srv.kill();
process.on("exit", cleanup);
for (let i = 0; i < 50; i++) {
  try {
    await fetch(`${BASE}/index.html`);
    break;
  } catch {
    await new Promise(r => setTimeout(r, 200));
  }
}

const browser = await chromium.launch({ channel: "chrome" });
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
const page = await ctx.newPage();
const shot = async (name: string, path: string, sel?: string) => {
  await page.goto(`${BASE}${path}`, { waitUntil: "load" });
  await page.waitForTimeout(700);
  const target = sel ? page.locator(sel).first() : page;
  await target.screenshot({ path: join(OUT, name) });
  console.log(name);
};

await shot("hero-composite.png", "/app.html?stage=composite");
await shot("detail-timeline.png", "/app.html?stage=composite", ".tl");
await shot("detail-graph.png", "/app.html?stage=animate", ".graph");
await shot("detail-scopes.png", "/app.html?stage=finish", 'div[style*="height:196px"]');
await shot(
  "detail-inspector.png",
  "/app.html?stage=composite",
  '.panel.ec .section:has(.s-head .title:text-is("Transform"))',
);
await shot("stage-animate.png", "/app.html?stage=animate");
await shot("stage-finish.png", "/app.html?stage=finish");
await shot("stage-review.png", "/app.html?stage=review");
await shot(
  "catalog-viewer-states.png",
  "/system.html",
  '.spec:has(.spec-label:text-is("viewer states — authoring / 選択操作 / motion path / tangents / draft / review"))',
);
await shot(
  "catalog-tokens.png",
  "/system.html",
  '.spec:has(.spec-label:text-is("token hierarchy — primitive → role → part"))',
);

await browser.close();
cleanup();
