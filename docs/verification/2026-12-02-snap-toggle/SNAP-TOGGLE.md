# timeline snapping toggle — playhead drag の on/off

結論: playhead drag の snap を既定 on のまま、`?snap=0` で off にできる操作状態にした。Snap control は `?snap=` に畳み込まれ、active / `aria-pressed` / 実際の吸着が一致する。snapping off では snap guide を出さず、playhead は frame 量子化だけを受ける。

対象 SHA: `cecb93ec05cc3024a29b0618ab312548d8dd0f8b`(snap toggle 実装と WebP の commit)。本書はその直後の commit に追加する。

## 条件

- variant: 既定 `precision`(`?variant=` 省略)
- viewport: 1600×900、deviceScaleFactor 1、lossless WebP
- stage: `composite`
- 操作状態: `?snap=` 省略が on、`?snap=0` が off。Snap button の click で `?snap=0` / 解除を往復する
- drag 検証: ruler の 2s 付近へ pointer drag し、snap on では 2.0000 へ吸着、snap off では 1.9667(frame 量子化のみ)に留まることを確認

## 画像

- [app-composite-snap-on](app-composite-snap-on.webp) — snapping on。Snap control が active
- [app-composite-snap-off](app-composite-snap-off.webp) — `?snap=0`。Snap control が inactive

直接リンク:

- https://github.com/rebuildup/video-editor-concept/blob/cecb93ec05cc3024a29b0618ab312548d8dd0f8b/docs/verification/2026-12-02-snap-toggle/app-composite-snap-on.webp
- https://github.com/rebuildup/video-editor-concept/blob/cecb93ec05cc3024a29b0618ab312548d8dd0f8b/docs/verification/2026-12-02-snap-toggle/app-composite-snap-off.webp

## 検証

- `bun scripts/quality/geometry-check.mts` — 既定 precision で PASS
- `mise run check` — PASS(vendored skills contract)
- Playwright DOM 実測(`.tmp/check-snap.mts`) — 既定 Snap button が `aria-pressed=true` / active、`?snap=0` で `false` / inactive、click で `?snap=0` / 解除を往復。drag on は `.snap-guide` 表示 + `t=2.0000`、drag off は guide 非表示 + `t=1.9667`、pageerror 0
- 未実施: 外部 visual-review・人間の受け入れレビュー

## 限界

- toggle が効くのは playhead drag の snap のみ。layer bar / keyframe diamond の drag snap は現行モデルにない
- snap target の種類(整数秒・work area・layer in/out・keyframe)は変えていない
- WebP は Snap control の状態差を示すもので、drag 中の guide は DOM 実測で確認した
