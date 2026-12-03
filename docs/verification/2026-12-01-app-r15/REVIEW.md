# r15 verification — release-0-1-0 @ 1a051fa

対象 SHA: `1a051fa`(PR #103 merge 後の release HEAD)
撮影: `scripts/mockups/capture.sh` + playwright 追加 shot(deviceScaleFactor 1、可逆 WebP)。最新統合候補からの再現可能な撮影。

## r14 からの差分

- **PR #103(#102)**: Easy Ease(smoothstep)補間を追加 — `INTERPS`・`propValueAt`・graph 曲線・補間 select・ctx menu が単一モデルで整合。`?interp=ease` で graph/inspector 一致を実測
- それ以外の画面差分なし

## 画像一覧

17 枚: app 4 ステージ、ctx menu×2、graph×3、index、system viewport/full、cat 5 セクション。

## 検証(同 SHA で実施)

- `bun scripts/quality/geometry-check.mts` — PASS(27 head/track row pairs)
- `mise run check` — PASS
- Playwright DOM 実測 — `?interp={bezier,hold,ease}` で graph readout = inspector = timeline `.pval`、speed handle 5 本 NaN なし、layer 名 truncation 0、specimen overflow 0、console error 0、token 値 22 swatch 全一致

## 未実施の検証(明記)

- **r15 画像自体の独立外部レビューは未実施**。claude(課金停止)・agy(quota)・codex(usage limit、12/1 00:42 reset 予定)の全経路が利用不可。quota 復旧後にレビュー結果を本ディレクトリへ追記する
- 人間受入は未実施
- `release-0-1-0` → `main` の merge・正式リリースは明示承認待ち
