# r17 verification — release-0-1-0 @ 33d9514

対象 SHA: `33d9514`(PR #113 merge 後の release HEAD)
撮影: `scripts/mockups/capture.sh` + playwright 追加 shot(deviceScaleFactor 1、可逆 WebP)。最新統合候補からの再現可能な撮影。

## r16 からの差分

- **PR #109(#108)**: graph editor に keyframe 選択(?sel=)と prev/next ナビゲーションを追加。marker click・nav button・propValueAt・補間 select が単一モデルで追従
- **PR #111(#110)**: catalog graph-editor 標本を g-nav・--gcol label 色に同期
- **PR #113(#112)**: video/audio layer bar に layer 名ラベルを追加(graphic と同一構造)

## 画像一覧

17 枚: app 4 ステージ、ctx menu×2、graph×3、index、system viewport/full、cat 5 セクション。

## 検証(同 SHA で実施)

- `bun scripts/quality/geometry-check.mts` — PASS(27 head/track row pairs)
- Playwright DOM 実測 — gpt click→?sel= 更新→.sel 移動、prev/next が範囲 clamp、非 null 全 layer bar に label、pageerror 0

## 未実施の検証(明記)

- **r17 画像自体の独立外部レビューは未実施**。claude(課金停止)・agy(quota)・codex(usage limit、12/1 00:42 reset 予定)の全経路が利用不可。quota 復旧後にレビュー結果を本ディレクトリへ追記する
- 人間受入は未実施
- `release-0-1-0` → `main` の merge・正式リリースは明示承認待ち
