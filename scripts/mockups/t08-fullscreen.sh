#!/usr/bin/env bash
# Regenerate the T08 full-screen evidence bundle: viewport captures of
# every current surface (baseline-parity fixtures + adopted-IA states)
# as lossless WebP, plus t08-capture-manifest.json.
#
# Usage:
#   scripts/mockups/t08-fullscreen.sh [output-dir]
#
# Defaults to docs/verification/2026-12-09-v030-t08/shots/. Requires:
# playwright (bun), Google Chrome (--channel chrome), cwebp, python3.
# Serves mockups/ on $PORT (default 8491) for the duration of the run.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
OUT="${1:-$ROOT/docs/verification/2026-12-09-v030-t08/shots}"
MANIFEST_DIR="$(dirname "$OUT")"
PORT="${PORT:-8491}"
BASE="http://localhost:$PORT"
TMP="$(mktemp -d)"
SRV=""

cleanup() {
  [ -n "$SRV" ] && kill "$SRV" 2>/dev/null || true
  rm -rf "$TMP"
}
trap cleanup EXIT

mkdir -p "$OUT"
python3 -m http.server "$PORT" -d "$ROOT/mockups" >/dev/null 2>&1 &
SRV=$!
for _ in $(seq 1 50); do
  curl -sf "$BASE/index.html" >/dev/null 2>&1 && break
  sleep 0.2
done

# The probe enforces a render-readiness contract (load event, fonts,
# icons.svg symbol resolution, painted icon bbox, zero failed requests,
# parity-pair identity) and exits non-zero on any incomplete capture —
# under `set -e` a partial evidence set aborts before conversion.
bun "$ROOT/scripts/mockups/t08-fullscreen.mts" "$BASE" "$TMP" "$MANIFEST_DIR"

for png in "$TMP"/*.png; do
  name="$(basename "$png" .png)"
  cwebp -quiet -lossless "$png" -o "$OUT/$name.webp"
  echo "$name.webp"
done
