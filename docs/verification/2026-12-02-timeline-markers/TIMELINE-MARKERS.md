# timeline markers — comp 注釈の表示状態

結論: precision を既定とする timeline に、comp の注釈としての marker を出せる状態を追加した。`?markers=1` で ruler の時刻位置に HOOK / BEAT / OUT の 3 marker を出し、toolbar の Markers control と `?markers=` を一致させる。marker は playhead・work area・snap とは別系統の注釈で、時刻だけを共有する。

対象 SHA: `be711f8104b110c1546c1e8d9abf5569ffe34dff`(markers 実装と WebP の commit)。本書はその直後の commit に追加する。

## 条件

- variant: 既定 `precision`(`?variant=` 省略)
- viewport: 1600×900、deviceScaleFactor 1、lossless WebP
- stage: `composite`
- 操作状態: `?markers=` 省略が off、`?markers=1` が on。Markers control の click で `?markers=1` / 解除を往復する
- marker 時刻: HOOK 0.8s(20%)、BEAT 1.9s(47.5%)、OUT 3.1s(77.5%)

## 画像

- [app-composite-markers-off](app-composite-markers-off.webp) — markers off の通常の合成状態
- [app-composite-markers-on](app-composite-markers-on.webp) — `?markers=1`。ruler に 3 marker が出る

直接リンク:

- https://github.com/rebuildup/video-editor-concept/blob/be711f8104b110c1546c1e8d9abf5569ffe34dff/docs/verification/2026-12-02-timeline-markers/app-composite-markers-off.webp
- https://github.com/rebuildup/video-editor-concept/blob/be711f8104b110c1546c1e8d9abf5569ffe34dff/docs/verification/2026-12-02-timeline-markers/app-composite-markers-on.webp

## 検証

- `bun scripts/quality/geometry-check.mts` — 既定 precision で PASS
- `mise run check` — PASS(vendored skills contract)
- Playwright DOM 実測(`.tmp/check-markers.mts`) — 既定 marker 0・Markers button inactive、`?markers=1` で 3 marker(20% / 47.5% / 77.5%)と button active、click で `?markers=1` / 解除を往復、pageerror 0
- 未実施: 外部 visual-review・人間の受け入れレビュー

## 限界

- markers は固定の comp 注釈で、追加・移動・削除・comment 編集は持たない
- layer bar / layer 上の marker は対象外
- markers を snap target にする変更はしていない
- WebP は ruler 上の marker と control 状態を示すもので、marker 編集の操作までは示さない
