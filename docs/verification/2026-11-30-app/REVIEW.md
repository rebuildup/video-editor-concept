# Visual review — application mockup(2026-11-30)

Issue #51 / branch `51` の成果物検証。

## 対象

- `mockups/app.html` — STRATA アプリケーション画面。`?stage=` で workspace preset を切替
  - `composite` — Project / Comp viewer / Effect Controls / Timeline
  - `animate` — Project / Comp viewer / Graph Editor / Timeline(graph 表示)
  - `finish` — Project / Comp viewer / Scopes / Render Queue
  - `review` — Project / Comp viewer / Preview+Info / Timeline(縮小)
- `scripts/mockups/capture.sh` — stage 名を新 preset に更新

## 再現手順

```bash
scripts/mockups/capture.sh docs/verification/2026-11-30-app
```

`docs/verification/2026-11-30-app/` に `index.webp` `system*.webp` `app-{composite,animate,finish,review}.webp` を保存。

## 検証内容

- 全 4 stage で `scrollWidth<=1600` / `scrollHeight<=900`(1600×900 viewport に収まる)ことを DOM 計測で確認
- `finish` stage で scopes の `aspect-ratio:1` が flex 行内で過大化し縦 overflow(1239px)する不具合を検出し、固定高(110px)に修正して再検証・再撮影済み
- アイコンは外部スプライト `<use>` で 16px 解決(system.html 側で確認済み、同一機構)

## 限界

rendered image の直接目視はこの環境では未実施。造形・整列・密度の最終評価は DOM 計測とコードレビューに基づく。WebP は再現可能な証跡。
