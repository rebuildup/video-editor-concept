# 公開面の最終実画像と文言整合の記録

Issue #386 / Release PR #379 の公開面再レビュー(a6aaa5b 時点)残件への対応記録。

## 入口ページの最終実画像

`mockups/index.html` をリポジトリルート serve(正規閲覧方法、ADR-0006)でレンダリングし、Chrome / playwright で撮影した。

| 画像 | 条件 |
| --- | --- |
| [index-desktop.webp](index-desktop.webp) | 1600×900、full page(実高さ 900) |
| [index-mobile.webp](index-mobile.webp) | 390×844、full page(実高さ 1198) |

DOM 実測: desktop `scrollWidth=1600` / mobile `scrollWidth=390` で横 overflow なし。モバイルで Documents リンク(`../README.md`、`../docs/concept/*`)を含む全リンクが repo root serve 下で解決することを確認した。

既存の `docs/verification/2026-12-03-release-candidate/index.webp` は #383/#384/#385 の入口ページ再構成より前の撮影であり、本候補の証拠としては使わない。

## README 掲載画像

README が参照する画像は `docs/media/readme/` の確定版 7 点(hero-composite / detail-timeline / detail-graph / detail-scopes / detail-inspector / catalog-viewer-states / catalog-tokens)で、いずれも採用案 R5 の実レンダリングと部分切り出し。README 内リンク 19 件の実在を確認済み。

## 文言・ADR の整合修正

- Timeline 節の「全景」リンクを Graph 表示状態(`animate-graph.png`)から Composite 全景(`hero-composite.png`)へ修正し、Animate 全景リンクは Graph 節へ移動
- 「キーフレームの状態はどの面でも同じものを指す」を、共有される対象選択・時間と、Timeline/Graph/Inspector 間で共有されるキーフレーム編集状態、確認専用の Scopes に区別して記述
- 末尾のコンセプトデザインである旨の重複記述を削除
- ADR-0006 の正規閲覧方法を README と同じ repo root serve に揃え、`mockups/` のみの serve では Documents リンクが解決しないことを明記
