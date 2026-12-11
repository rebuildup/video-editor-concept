#!/usr/bin/env bash
# Regenerate the unified-production evidence bundle (D03/D05/D06):
# viewport captures and the shared-state click probe for
# mockups/unified.html and mockups/unified-ops.html, writing PNGs and
# manifests into docs/verification/2026-12-11-unified-production/.
#
# Usage:
#   scripts/mockups/unified/evidence.sh
#
# Requires: playwright (bun), Google Chrome (--channel chrome), python3.
# Serves mockups/ on $PORT (default 8473) for the duration of the run.
# Individual probes can also be run standalone while a server is up:
#   bun scripts/mockups/unified/d06/matrix/interact.mts
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
PORT="${PORT:-8473}"
BASE="http://localhost:$PORT"
SRV=""

cleanup() {
  [ -n "$SRV" ] && kill "$SRV" 2>/dev/null || true
}
trap cleanup EXIT

python3 -m http.server "$PORT" -d "$ROOT/mockups" >/dev/null 2>&1 &
SRV=$!
for _ in $(seq 1 50); do
  curl -sf "$BASE/index.html" >/dev/null 2>&1 && break
  sleep 0.2
done

cd "$ROOT"
for probe in \
  unified/wsCapture \
  unified/opsCapture \
  unified/prodCapture \
  unified/prodInteract \
  unified/d06/params/viewCapture \
  unified/d06/params/modeCapture \
  unified/d06/params/selCapture \
  unified/d06/params/trimCapture \
  unified/d06/params/beatCapture \
  unified/d06/params/navCapture \
  unified/d06/params/onlySeqCapture \
  unified/d06/params/cutCapture \
  unified/d06/params/o11Capture \
  unified/d06/params/tabmoreCapture \
  unified/d06/matrix/statesCapture \
  unified/d06/matrix/interact
do
  echo "== $probe"
  bun "scripts/mockups/$probe.mts"
done

echo "evidence regenerated under docs/verification/2026-12-11-unified-production/"
