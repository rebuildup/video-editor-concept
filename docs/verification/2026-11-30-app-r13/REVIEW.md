# r13 verification — release-0-1-0 @ fd7c717

対象 SHA: `fd7c717f8bdc8afc500100366c1730af6d17b09b`
撮影: `scripts/mockups/capture.sh` + playwright 追加 shot(deviceScaleFactor 1、可逆 WebP)。r12(@ 71fa593)からの差分撮影。

## r12 からの差分

- **PR #95(#94)**: timeline layer 名から種別接頭辞を除去 — 13 layer 全名が ellipsis なしで可読(app-composite / app-animate / cat-* で確認可能)
- **PR #97(#96)**: r12 に `EVALUATION.md`(pro-tool baseline 比較)を追加、design-system.md のカタログ分類を実配置に同期 — 画面差分なし
- カタログの表示値は引き続き tokens.css computed value 解決(#88)

## 画像一覧

r12 と同一構成 17 枚: app 4 ステージ、ctx menu×2、graph×3、index、system viewport/full、cat 5 セクション。

## 検証

- `bun scripts/quality/geometry-check.mts` PASS(27 head/track row pairs)
- layer 名 truncation: DOM 実測 11件 → 0件
- `mise run check` PASS

## 未実施の検証(明記)

- r13 画像自体の独立外部レビューは未実施(claude 課金停止・agy quota・codex usage limit — codex は 12/1 00:42 reset 予定)。構造・値の整合は DOM 実測で代替
- 人間受入は未実施
- プロツール比較の定量評価は `docs/verification/2026-11-30-app-r12/EVALUATION.md` を参照(構造ルール適合の判定済み、残課題は操作深度と状態豊かさ)
