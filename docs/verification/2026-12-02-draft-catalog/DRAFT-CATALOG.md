# Draft preview catalog 標本 検証(Issue #289)

対象 SHA: branch `289`(base `release-0-1-0` @ `34c3788`)

## 変更

- `mockups/system.html` に `viewer — draft preview (finishing なし)` 標本を追加
  - `STRATA_COMP_ART({uid:'vqd', xf:{fin:false}})` で app の `?vq=draft` と同じ finishing 省略状態を静的再現
- `docs/concept/design-system.md` §4.1 に preview quality / resolution の規則を明記(draft は finishing を省き status bar 表記と一致、resolution は comp art のみに適用)

## 検証結果

Playwright DOM 実測(`.tmp/check-vqd-cat.mts`):

- `#cat-vw-draft` の rect 要素 6 個 vs best 標本(`#cat-vw-path`)8 個 — grain・vignette の 2 rect が省略されていることを確認
- pageerror 0
- `bun run check:geometry`: PASS / `mise run check`: PASS
- draft 標本の WebP が 24KB(tangents 標本は 54KB)で grain 省略による描画差を裏付け

## 証跡

- `cat-draft.webp` — catalog 標本(1536×226)

## 対象外

- app 側の動的挙動は #281 で検証済み
- 外部 visual-review、人間の受け入れレビュー
