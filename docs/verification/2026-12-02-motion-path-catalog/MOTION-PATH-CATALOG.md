# Motion path catalog 標本 検証(Issue #271)

対象 SHA: branch `271`(base `release-0-1-0` @ `e02b5c2`)

## 変更

- `mockups/system.html` に `viewer — motion path overlay` 標本を追加(vsel 標本と review state 標本の間)
  - app の `?vpath=1` と同じ `.vpath` class・`viewBox="0 0 1920 1080"` 構造で polyline + keyframe dot + playhead marker を静的に再現
  - 下敷きの comp art は `STRATA_COMP_ART` を共有し、catalog/app の作品一致を維持
- `docs/concept/design-system.md` §4.1 に motion path の色規則を明記(path=layer label 色、現在時刻=accent、authoring のみ)

## 検証結果

Playwright DOM 実測(`.tmp/check-catpath.mts`):

- `#cat-vw-path` に comp art + `.vpath`(key dot 2 / cur marker 1)が描画される
- `.vpath` の bounding box が `.frame` と完全一致(x=644, w=313)— comp 座標 overlay が frame に正確に追従
- pageerror 0

- `bun run check:geometry`: PASS
- `mise run check`: PASS

## 証跡

- `cat-motion-path.webp` — catalog の motion path 標本(1534×200)

## 対象外

- 外部 visual-review、人間の受け入れレビュー
