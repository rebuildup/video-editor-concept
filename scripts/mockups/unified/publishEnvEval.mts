// Publish envEval capture output into an issue evidence bundle without
// touching reviews/report files. envEval writes only baseline/, interact/ and
// manifest.json; this script replaces exactly those generated artifacts in the
// target bundle and verifies that no non-generated file was removed.
// Usage: bun scripts/mockups/unified/publishEnvEval.mts <srcDir> <dstDir>
// Both dirs are repo-relative docs/verification/... paths.

import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";

const ROOT = new URL("../../../", import.meta.url).pathname;
const GENERATED_DIRS = ["baseline", "interact"];
const GENERATED_FILES = ["manifest.json"];

const fail = (msg: string): never => { console.error(`publishEnvEval: ${msg}`); process.exit(1); };
const [srcArg, dstArg] = process.argv.slice(2);
if (!srcArg || !dstArg) fail("usage: publishEnvEval.mts <srcDir> <dstDir>");

const SRC = resolve(ROOT, srcArg);
const DST = resolve(ROOT, dstArg);
const inVerification = (p: string) => {
  const rel = relative(ROOT, p);
  return rel.startsWith(`docs${sep}verification${sep}`) && !rel.includes("..");
};
if (!inVerification(SRC) || !inVerification(DST)) fail("source and target must be docs/verification/... paths");
if (SRC === DST) fail("source and target must differ");
if (!existsSync(join(SRC, "manifest.json"))) fail(`missing source manifest: ${srcArg}`);

const manifest = JSON.parse(readFileSync(join(SRC, "manifest.json"), "utf8"));
if (manifest.artifact !== "mockups/unified-production.html") fail("source manifest artifact mismatch");
if (!manifest.headCommit || !manifest.artifactCommit || !manifest.generatedAt) fail("source manifest is missing commit provenance");
if (!Array.isArray(manifest.baseline) || manifest.baseline.length !== 6) fail("source manifest must contain 6 baseline captures");
if (!Array.isArray(manifest.steps) || manifest.steps.length === 0) fail("source manifest has no scenario steps");
if (!Array.isArray(manifest.jsErrors) || manifest.jsErrors.length !== 0) fail("source manifest recorded JS errors");
if (manifest.baseline.some((b: any) => b.overflow)) fail("source manifest recorded viewport overflow");

const walk = (dir: string): string[] => {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p).map((x) => join(name, x)));
    else out.push(name);
  }
  return out;
};

const before = new Set(walk(DST));
const isGenerated = (rel: string) => GENERATED_DIRS.some((d) => rel === d || rel.startsWith(`${d}${sep}`)) || GENERATED_FILES.includes(rel);

for (const d of GENERATED_DIRS) {
  rmSync(join(DST, d), { recursive: true, force: true });
  mkdirSync(join(DST, d), { recursive: true });
  const srcDir = join(SRC, d);
  if (!existsSync(srcDir)) fail(`missing source directory: ${srcArg}/${d}`);
  for (const rel of walk(srcDir)) {
    const to = join(DST, d, rel);
    mkdirSync(join(to, ".."), { recursive: true });
    copyFileSync(join(srcDir, rel), to);
  }
}
copyFileSync(join(SRC, "manifest.json"), join(DST, "manifest.json"));

const after = new Set(walk(DST));
const removed = [...before].filter((p) => !after.has(p) && !isGenerated(p));
if (removed.length) fail(`refusing to continue: non-generated files would be removed: ${removed.join(", ")}`);

const published = JSON.parse(readFileSync(join(DST, "manifest.json"), "utf8"));
if (published.headCommit !== manifest.headCommit || published.artifactCommit !== manifest.artifactCommit) fail("published manifest provenance mismatch");
console.log(`published ${srcArg} -> ${dstArg}`);
console.log(`manifest headCommit=${published.headCommit} artifactCommit=${published.artifactCommit} steps=${published.steps.length} baseline=${published.baseline.length} jsErrors=${published.jsErrors.length}`);
