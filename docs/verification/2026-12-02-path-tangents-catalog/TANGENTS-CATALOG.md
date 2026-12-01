# Motion path tangents / auto-orient catalog 標本 検証(Issue #285)

対象 SHA: branch `285`(base `release-0-1-0` @ `e7e184b`)

## 変更

- `mockups/system.html` に `viewer — motion path tangents & auto-orient` 標本を追加
  - app の `?vtan=1` と同じ `.vpath-tan` 線分 2 本(速度比例・hold 区間は省略の規則に従い移動区間の keyframe のみ)
  - auto-orient は `STRATA_COMP_ART` の `xf.rot=-34.5` で comp art を進行方向へ回転(app の `?aorient=1` で実測した角度と同値)
- `docs/concept/design-system.md` §4.1 に tangent(線分・速度比例・hold 省略)と auto-orient(回転・選択枠は回転込み外接矩形)の規則を明記

## 検証結果

Playwright DOM 実測(`.tmp/check-vtan-cat.mts`):

- `.vpath-tan` 2 個、`.vpath-k` 2 個、`.vpath-cur` 1 個
- comp art の transform に `rotate(-34.5)` を確認
- pageerror 0
- `bun run check:geometry`: PASS / `mise run check`: PASS

## 証跡

- `cat-vtan.webp` — catalog 標本(1536×226)

## 対象外

- app 側の動的挙動(tangent の速度計算・auto-orient の微分)は #279 / #277 で検証済み
- 外部 visual-review、人間の受け入れレビュー
