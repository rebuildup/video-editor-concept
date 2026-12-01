# Graph reference curve

対象 SHA: `27750983889524eb3ffd180e6dd9e20c66cbdce2`

## 変更

- `mockups/app.html` に `?gref=1` を追加した。既定は off。
- value mode の graph editor で、keyframe を直線で結ぶ reference curve を実際の補間 curve の下に描く(speed mode では出さない)。
- graph plot 右上の navigation に Reference toggle を追加し、status bar の aid に `Reference` を追加した。
- `mockups/icons.svg` に `i-ref`、`mockups/css/ui.css` に `.g-ref` の dashed / secondary stroke を追加した。

## 証跡

- [app-animate-graph-default.webp](app-animate-graph-default.webp) — 既定では reference curve なし
- [app-animate-graph-ref.webp](app-animate-graph-ref.webp) — `?stage=animate&gref=1` で value graph に linear reference を表示

## 検証(同 SHA で実施)

- Playwright DOM 実測(`.tmp/check-graph-ref.mts`)— PASS
  - 既定は `.g-ref` なし、Reference button 非 active、aid `Reference` なし
  - `?gref=1` で `.g-ref` path あり(`M15.00,37.60 L30.00,15.76 L50.00,37.60 L70.00,10.72 L85.00,37.60`)、stroke `rgb(143, 163, 184)`、dash `4px, 4px`、button active、aid `Reference`
  - `?gref=1&gmode=speed` では `.g-ref` なし
  - Reference toggle の click で `?gref=1` / 解除を往復、pageerror 0
- `bun scripts/quality/geometry-check.mts` — PASS
- `mise run check` — PASS(vendored skills contract)

## 未実施

- 外部 visual-review と人間の受け入れレビュー
- `release-0-1-0` から `main` への merge と正式リリースは明示承認待ち
