#!/usr/bin/env bash
# Capture mockup renders and convert them to lossless WebP.
#
# Usage:
#   scripts/mockups/capture.sh [output-dir]
#
# Defaults to docs/verification/latest-shots/. Requires: playwright (mise
# npm:playwright), Google Chrome (--channel chrome), cwebp, python3.
# Serves mockups/ on $PORT (default 8471) for the duration of the run.
#
# Output naming:
#   app-<stage>.webp    viewport 1600x900, deviceScaleFactor 1
#   system.webp         component catalog, viewport 1600x900
#   system-full.webp    component catalog, entire page
#   index.webp          index page, entire page
# Stages: composite / animate / finish / review (workspace presets)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
OUT="${1:-$ROOT/docs/verification/latest-shots}"
PORT="${PORT:-8471}"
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

shot() {
  local name="$1" path="$2"; shift 2
  playwright screenshot --channel chrome --viewport-size 1600,900 \
    --wait-for-timeout 800 "$@" "$BASE$path" "$TMP/$name.png" >/dev/null
  cwebp -quiet -lossless "$TMP/$name.png" -o "$OUT/$name.webp"
  echo "$name.webp"
}

shot index      "/index.html" --full-page
shot system     "/system.html"
shot system-full "/system.html" --full-page
for stage in composite animate finish review; do
  shot "app-$stage" "/app.html?stage=$stage"
done
