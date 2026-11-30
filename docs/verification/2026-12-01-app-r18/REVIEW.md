# r18 verification — release-0-1-0 @ 86599b2

対象 SHA: `86599b2`(PR #118 merge 後の release HEAD)
撮影: `scripts/mockups/capture.sh` + playwright 追加 shot(deviceScaleFactor 1、可逆 WebP)。最新統合候補からの再現可能な撮影。

## r17 からの差分

- **PR #116(#115)**: design-system.md の label 色・layer bar 規則を実装に同期(文書のみ、画面差分なし)
- **PR #118(#117)**: timeline Position の keyframe を graph 点列と同じ 4 個に統一。GRAPH_PROPS 対象 row の選択 diamond が ?sel= に追従し、timeline/graph の keyframe 選択が単一モデルに

## 画像一覧

17 枚: app 4 ステージ、ctx menu×2、graph×3、index、system viewport/full、cat 5 セクション。

## 検証(同 SHA で実施)

- `bun scripts/quality/geometry-check.mts` — PASS(27 head/track row pairs)
- Playwright DOM 実測 — Position row 4 diamond・?sel=2 で timeline/graph 選択一致、opacity は clamp、pageerror 0

## 未実施の検証(明記)

- **r18 画像自体の独立外部レビューは未実施**。claude(課金停止)・agy(quota)・codex(usage limit、12/1 00:42 reset 予定)の全経路が利用不可。quota 復旧後にレビュー結果を本ディレクトリへ追記する
- 人間受入は未実施
- `release-0-1-0` → `main` の merge・正式リリースは明示承認待ち
