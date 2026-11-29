#!/usr/bin/env bash
# Quota-independent visual review of rendered mockups.
#
# Usage:
#   scripts/quality/visual-review.sh <image-dir> [--spec <spec.md>] [--model <id>]
#
# Reviews every *.webp in <image-dir>. Images are decoded to PNG (dwebp) and
# handed to a headless Claude Code session, which reads them with the Read
# tool. This path does NOT use the `agent review` / agy executor, so it is not
# blocked by the agy Gemini or Claude/GPT quota buckets.
#
# Output: one JSON verdict per image, written to <image-dir>/reviews/<name>.json,
# plus a summary table on stdout.
#
# Requires: dwebp (cwebp suite), claude CLI on PATH.

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
SPEC="$ROOT/scripts/quality/visual-review-spec.md"
MODEL="claude-sonnet-5-5"
IMG_DIR=""

while [ $# -gt 0 ]; do
  case "$1" in
    --spec) SPEC="$2"; shift 2 ;;
    --model) MODEL="$2"; shift 2 ;;
    --) shift; break ;;
    *) IMG_DIR="$1"; shift ;;
  esac
done

if [ -z "$IMG_DIR" ]; then
  echo "usage: $0 <image-dir> [--spec <spec.md>] [--model <id>]" >&2
  exit 2
fi
[ -d "$IMG_DIR" ] || { echo "no such directory: $IMG_DIR" >&2; exit 2; }
[ -f "$SPEC" ] || { echo "no such spec: $SPEC" >&2; exit 2; }

IMG_DIR="$(cd "$IMG_DIR" && pwd)"
OUT="$IMG_DIR/reviews"
mkdir -p "$OUT"

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

shopt -s nullglob
IMAGES=("$IMG_DIR"/*.webp)
if [ ${#IMAGES[@]} -eq 0 ]; then
  echo "no .webp images found in $IMG_DIR" >&2
  exit 2
fi

# 1 画像 1 セッション。並列実行できるように、1 画像の処理を関数に切り出す。
review_one() {
  local src="$1"
  local name="$(basename "$src" .webp)"
  # 並列実行するので、job ごとに temp dir を持つ(共有すると衝突する)
  jtmp="$(mktemp -d)"
  png="$jtmp/$name.png"
  dwebp -quiet "$src" -o "$png"

  echo "reviewing $name ..." >&2

  # The reviewer is a fresh, independent session: it sees only the image and
  # the spec, never the implementation. That keeps it a genuine cold review
  # rather than a restatement of the author's intent.
  prompt="$(cat <<EOF
You are performing an independent visual design review of a rendered UI screenshot.

The screenshot is at: $png

The review criteria (spec) are at: $SPEC

Read BOTH files with the Read tool, then review the screenshot against the spec.

Respond with ONLY a JSON object, no prose before or after it, matching:
{
  "image": "<basename>",
  "verdict": "approve" | "request-changes",
  "defects": [
    {"severity": "blocker|major|minor", "area": "<screen region>",
     "finding": "<what is wrong>", "evidence": "<what in the image shows it>"}
  ],
  "suggestions": ["<non-blocking improvement>"],
  "summary": "<one sentence>"
}

Rules:
- Report only what is visible in the image. Do not speculate about code.
- A defect must name the screen region and cite visible evidence.
- If the image is unreadable or absent, say so in the summary and set verdict to request-changes.
EOF
)"

  # The reviewer must not be able to touch the working tree. `acceptEdits`
  # lets it write scratch crop scripts into the repository, which both
  # pollutes the tree and breaks the "the reviewer sees only the image and
  # the spec" guarantee that makes this a cold review.
  if claude -p "$prompt" --model "$MODEL" \
       --allowedTools "Read" --disallowedTools "Write,Edit,Bash,NotebookEdit" \
       --permission-mode default \
       > "$TMP/$name.out" 2> "$TMP/$name.err"; then
    # Extract the JSON object from whatever wrapper text came back.
    python3 - "$TMP/$name.out" "$OUT/$name.json" "$name" <<'PY'
import json, re, sys
raw, dest, name = sys.argv[1], sys.argv[2], sys.argv[3]
text = open(raw, encoding="utf-8").read()
start = text.find("{")
end = text.rfind("}")
if start == -1 or end <= start:
    obj = {"image": name, "verdict": "unverified", "defects": [], "suggestions": [],
           "summary": "reviewer returned no JSON: " + text[:200]}
else:
    try:
        obj = json.loads(text[start:end+1])
    except json.JSONDecodeError as e:
        obj = {"image": name, "verdict": "unverified", "defects": [], "suggestions": [],
               "summary": f"unparseable reviewer JSON ({e})"}
obj["image"] = obj.get("image", name)
open(dest, "w", encoding="utf-8").write(json.dumps(obj, ensure_ascii=False, indent=2))
print(f"{name}: {obj.get('verdict')} ({len(obj.get('defects', []))} defects)")
PY
  else
    # stderr は connector 警告が常に含まれるため、失敗原因を取り違えないよう
    # 実際の失敗行(末尾)と stdout の末尾を優先して報告する。
    reason="$(tail -c 400 "$TMP/$name.err" | tr '\n' ' ')"
    out_tail="$(tail -c 300 "$TMP/$name.out" | tr '\n' ' ')"
    case "$reason" in
      *connectors*) reason="$out_tail" ;;
    esac
    printf '{"image": "%s", "verdict": "unverified", "defects": [], "suggestions": [], "summary": "reviewer session failed: %s"}\n' \
      "$name" "$reason" > "$OUT/$name.json"
    echo "$name: unverified (session failed)" >&2
  fi
  find "$jtmp" -type f -delete 2>/dev/null
  rmdir "$jtmp" 2>/dev/null || true
}

# 既定で並列実行する。逐次だと 1 セッションあたり数分かかり、
# 全体を 1 回で終えるだけの時間が取れない。並列なら待ち時間は最長 1 セッション分。
JOBS="${JOBS:-3}"
# レビューアーが作業ツリーを汚していないことを、実行前後で比較して確かめる。
# 「読ませるだけ」の保証は、要求ではなく検証で守る。
# 判定対象の出力先(OUT 配下)だけは、この実行が作るので差分から除外する。
OUT_REL="$(cd "$ROOT" && python3 -c 'import os,sys;print(os.path.relpath(sys.argv[1], os.getcwd()))' "$OUT")"
tree_state() {
  git -C "$ROOT" status --porcelain --untracked-files=all 2>/dev/null \
    | grep -v "^?? $OUT_REL/" || true
}
TREE_BEFORE="$(tree_state)"
pids=()
for src in "${IMAGES[@]}"; do
  review_one "$src" &
  pids+=($!)
  # wait -n は bash 3.2(macOS 標準)では使えないので、終了をポーリングする
  while [ "$(jobs -rp | wc -l | tr -d ' ')" -ge "$JOBS" ]; do sleep 1; done
done
wait

TREE_AFTER="$(tree_state)"
if [ "$TREE_BEFORE" != "$TREE_AFTER" ]; then
  echo "WARNING: the review run changed the working tree:" >&2
  git -C "$ROOT" status --porcelain >&2
  exit 1
fi

echo
echo "verdicts written to $OUT"
