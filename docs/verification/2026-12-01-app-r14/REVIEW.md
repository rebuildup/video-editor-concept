# r14 verification — release-0-1-0 @ 2c72056

対象 SHA: `2c72056`(PR #100 merge 後の release HEAD)
撮影: `scripts/mockups/capture.sh` + playwright 追加 shot(deviceScaleFactor 1、可逆 WebP)。最新統合候補からの再現可能な撮影。

## r13 からの差分

- **PR #100(#99)**: speed graph の各 keyframe に direction handle(速度曲線の接線)を追加 — `app-graph-speed.webp` で確認可能
- それ以外の画面差分なし。r12 の `EVALUATION.md`(pro-tool baseline 比較)が最新の構造評価

## 画像一覧

17 枚: app 4 ステージ、ctx menu×2、graph×3(value/speed/position/hold)、index、system viewport/full、cat 5 セクション。

## 検証(同 SHA で実施)

- `bun scripts/quality/geometry-check.mts` — PASS(27 head/track row pairs)
- `mise run check` — PASS
- Playwright DOM 実測 — speed handle 5 本・NaN なし、layer 名 truncation 0、specimen overflow 0、console error 0、ctx menu on-state、viewer authoring/review 分岐、token 値 22 swatch 全一致

## 未実施の検証(明記)

- **r14 画像自体の独立外部レビューは未実施**。claude(課金停止)・agy(quota 残 ~64h)・codex(usage limit、12/1 00:42 reset 予定)の全経路が利用不可。codex の quota 復旧後に `codex exec` でレビュー可能 — 結果は本ディレクトリへ追記する
- 人間受入は未実施
- `release-0-1-0` → `main` の merge・正式リリースは明示承認待ち
