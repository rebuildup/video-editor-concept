# viewer guides / safe margins — precision 適用後の制作状態

結論: precision を既定とする app に、制作中だけ出す基準枠を追加した。`?guides=1` で comp frame に action safe(90%)・title safe(80%)・center cross を重ね、toolbar の Guides control と viewer context menu の Show Guides を同じ URL state へ畳み込む。review / finish の output preview には出さない。

対象 SHA: `ebbd340e9fa1f85063ca27fd5177453b347e4ef7`(guides 実装と WebP の commit)。本書はその直後の commit に追加する。

## 条件

- variant: 既定 `precision`(`?variant=` 省略)。guides 自体は variant 共通の viewer chrome
- viewport: 1600×900、deviceScaleFactor 1、lossless WebP
- stage: `composite` を基準に、`review` で output preview に出ないことを確認
- 操作状態: `?guides=1` が ON、`?guides=` 省略が OFF。Guides control の click で `?guides=1` / 解除を往復する

## 画像

- [app-composite](app-composite.webp) — guides OFF の通常の合成状態
- [app-composite-guides](app-composite-guides.webp) — guides ON。action safe / title safe / center cross が comp frame に重なる
- [app-review-guides](app-review-guides.webp) — `stage=review&guides=1`。output preview には guides を出さない

直接リンク:

- https://github.com/rebuildup/video-editor-concept/blob/ebbd340e9fa1f85063ca27fd5177453b347e4ef7/docs/verification/2026-12-02-viewer-guides/app-composite.webp
- https://github.com/rebuildup/video-editor-concept/blob/ebbd340e9fa1f85063ca27fd5177453b347e4ef7/docs/verification/2026-12-02-viewer-guides/app-composite-guides.webp
- https://github.com/rebuildup/video-editor-concept/blob/ebbd340e9fa1f85063ca27fd5177453b347e4ef7/docs/verification/2026-12-02-viewer-guides/app-review-guides.webp

## 検証

- `bun scripts/quality/geometry-check.mts` — 既定 precision で PASS
- `bun scripts/quality/geometry-check.mts --variant baseline` — PASS(guides は variant 共通の viewer chrome として構造契約を崩さない)
- `mise run check` — PASS(vendored skills contract)
- Playwright DOM 実測(`.tmp/check-guides.mts`) — `?guides=1` で `.guides` 1 面、safe action/title が frame の 90%/80%、center cross 2 本、Guides button の `aria-pressed=true` と active class、click で `?guides=1` / 解除を往復、`stage=review&guides=1` では `.guides` 0、pageerror 0
- 未実施: 外部 visual-review・人間の受け入れレビュー

## 限界

- guides は action safe / title safe / center cross の固定セットであり、guide の追加・移動・削除や snapshot overlay は持たない
- WebP は静止画であり、drag 中の snap guide や実際の書き出し結果までは示さない
