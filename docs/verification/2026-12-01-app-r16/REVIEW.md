# r16 verification — release-0-1-0 @ 01d1516

対象 SHA: `01d1516`(PR #106 merge 後の release HEAD)
撮影: `scripts/mockups/capture.sh` + playwright 追加 shot(deviceScaleFactor 1、可逆 WebP)。最新統合候補からの再現可能な撮影。

## r15 からの差分

- **PR #106(#105)**: timeline layer bar・graph curve/keyframe marker を layer の label color で着色。13 layer に label を割当、選択時も色相を保持(tint 強化 + accent border)。graph は `--gcol` で対象 property の layer 色に追従。catalog 標本も `--lb` で同一仕組みに統一

## 画像一覧

17 枚: app 4 ステージ、ctx menu×2、graph×3、index、system viewport/full、cat 5 セクション。

## 検証(同 SHA で実施)

- `bun scripts/quality/geometry-check.mts` — PASS(27 head/track row pairs)
- `mise run check` — PASS
- Playwright DOM 実測 — layer bar 13 本が label 色で描画(null は線のみ)、animate stage の graph curve/gpt = `--label-1`(#7a8ba8)、選択 keyframe = accent、pageerror 0

## 未実施の検証(明記)

- **r16 画像自体の独立外部レビューは未実施**。claude(課金停止)・agy(quota)・codex(usage limit、12/1 00:42 reset 予定 — 00:02 時点で未復旧を確認)の全経路が利用不可。quota 復旧後にレビュー結果を本ディレクトリへ追記する
- 人間受入は未実施
- `release-0-1-0` → `main` の merge・正式リリースは明示承認待ち
