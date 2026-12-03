#!/usr/bin/env bash
# Capture the STRATA design-variant comparison renders to lossless WebP.
#
# Usage:
#   scripts/mockups/capture-design-variants.sh [output-dir]
#
# Defaults to docs/verification/latest-variant-shots/. Requires playwright,
# Google Chrome (--channel chrome), cwebp, python3. Serves mockups/ on $PORT.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
OUT="${1:-$ROOT/docs/verification/latest-variant-shots}"
PORT="${PORT:-8478}"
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
  local name="$1" path="$2"
  playwright screenshot --channel chrome --viewport-size 1600,900 \
    --wait-for-timeout 800 "$BASE$path" "$TMP/$name.png" >/dev/null
  cwebp -quiet -lossless "$TMP/$name.png" -o "$OUT/$name.webp"
  echo "$name.webp"
}

for v in current baseline editorial precision workbench signal slate; do
  shot "$v-composite" "/app.html?stage=composite&variant=$v"
  shot "$v-animate" "/app.html?stage=animate&variant=$v&prop=scale&gmode=value&sel=1&interp=bezier"
  shot "$v-finish" "/app.html?stage=finish&variant=$v"
  shot "$v-review" "/app.html?stage=review&variant=$v"
  shot "$v-composite-solo" "/app.html?stage=composite&variant=$v&solo=Text%20%E2%80%94%20Title"
  shot "$v-composite-ctx-layer" "/app.html?stage=composite&variant=$v&ctx=layer"
done
