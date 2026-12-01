# status bar active aids — Guides / Markers / Snap Off

結論: status bar が現在の aid 状態を要約するようにした。`?guides=1` は Guides、`?markers=1` は Markers、`?snap=0` は Snap Off を小さな chip で出す。既定状態では aid を出さず、timecode / fps / resolution / preview / quality / cache / selection は変えない。

対象 SHA: `8bacbac952a0df2481387797e3fdc09f53987267`(status aids 実装と WebP の commit)。本書はその直後の commit に追加する。

## 条件

- variant: 既定 `precision` / viewport 1600×900 / deviceScaleFactor 1 / lossless WebP / stage `composite`
- aid は `?guides=` `?markers=` `?snap=` の現在値をそのまま映す。Snap は off のときだけ Snap Off を出す

## 画像

- [app-composite-aids-off](app-composite-aids-off.webp) — aid なしの通常状態
- [app-composite-aids-on](app-composite-aids-on.webp) — `?guides=1&markers=1&snap=0`。status bar に Guides / Markers / Snap Off

直接リンク:

- https://github.com/rebuildup/video-editor-concept/blob/8bacbac952a0df2481387797e3fdc09f53987267/docs/verification/2026-12-02-status-aids/app-composite-aids-off.webp
- https://github.com/rebuildup/video-editor-concept/blob/8bacbac952a0df2481387797e3fdc09f53987267/docs/verification/2026-12-02-status-aids/app-composite-aids-on.webp

## 検証

- `bun scripts/quality/geometry-check.mts` — PASS
- Playwright DOM 実測 — all-on で Guides/Markers/Snap Off あり、`?snap=0` のみ Snap Off、既定は aid なし、pageerror 0
- 未実施: 外部 visual-review・人間の受け入れレビュー

## 限界

- aid は現在状態の表示だけで、status bar からの toggle は持たない
- Snap Off 以外の注意状態はまだ無い
