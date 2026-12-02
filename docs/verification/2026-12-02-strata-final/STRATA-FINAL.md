# STRATA 最終受入候補 — Issue #332 の視覚 proof 一式

結論: 採用方向 current(コンポーネント体系 + §1.15 の rails 構成)の最終統合候補について、Issue #332 の受入条件に対応する証跡をこのディレクトリと既存の検証ディレクトリへ集約した。機能 freeze を維持し、新 variant の追加・局所 polish は行っていない。

対象 SHA: branch `332` の HEAD commit(本書を含む。mockup・証跡は同一 working tree で撮影・検証した。`release-0-1-0` への統合は PR の merge commit を正とする)。撮影条件は viewport 1600×900・deviceScaleFactor 1、`playwright`(Chrome channel)で PNG/WebM 撮影、`cwebp -lossless` で WebP 化、`ffmpeg`(libx264)で mp4 化。

## 受入条件との対応

### 1. 設計原則の文書化と適用判断

- `docs/research/modern-desktop-tool-references.md` — Codex・T3Code 等の実画面/実装から抽出した設計原則(#330 の成果)
- `docs/concept/design-system.md` §1.13–§1.15 — 受入契約・採用方向・実画面の造形/UX 条件。round 4 の採用結果も §1.15 に記録済み

### 2. デザインシステムの全体・セクション別 WebP

- [system.webp](system.webp)(viewport)/ [system-full.webp](system-full.webp)(全ページ)
- セクション別: [foundations](system-sec-foundations.webp)/ [primitives](system-sec-primitives.webp)/ [components](system-sec-components.webp)/ [video-components](system-sec-video-components.webp)/ [workspace](system-sec-workspace.webp)
- いずれも最終候補の `system.html` から撮影。catalog は app と同じ ui-kit builder を共有し、current 系 variant でのみ app と同じ装飾(colhead・solo・graph channel)を注入する

### 3. signal と新案の同一条件比較 WebP

- [signal-vs-current-composite.webp](signal-vs-current-composite.webp)(上=signal、下=current、同一 URL 条件の `?stage=composite`)
- 補助: 過去ラウンドの保存画像比較は `docs/verification/2026-12-02-strata-ux/slate-vs-current-*.webp`(旧 current `482abc0` 対 slate)と `docs/verification/2026-12-02-slate-variant/signal-vs-slate-composite.webp` を参照。旧実装を新 DOM で再描画した画像は比較に使っていない

### 4. 最終候補の主要画面と代表操作状態

- 主要 4 画面: [composite](composite.webp)/ [animate](animate.webp)/ [finish](finish.webp)/ [review](review.webp)
- 代表操作状態: [solo](composite-solo.webp)/ [timeline 展開](composite-open.webp)/ [layer context menu](composite-ctx.webp)
- catalog 全体: [system](system.webp)/ [system-full](system-full.webp)

### 5. 画面収録

- [playback-motion-path.mp4](playback-motion-path.mp4)(約 13.5 秒)— `?play=1&vpath=1&vtan=1`。再生で playhead・timecode・comp art・motion path・速度 tangent が連動する
- [operations.mp4](operations.mp4)(約 15.8 秒)— 代表操作の連続: composite で timeline head の solo 切替 → 別 layer の行内 solo 切替 → review で marker seek → animate で graph channel 切替。mockup は状態を URL param に畳むため各操作でページが再読込されるが、実画面の状態遷移として記録した

### 6. 契約検証

対象 working tree(branch `332`)で実行。

- `mise run check`(vendored skills contract): **PASS**
- `bun run check:geometry`: **PASS** — composite/review 13 head/13 track、propValueX 一致、animate graph facts、finish rulerMajors 0
- catalog の variant 別整合を DOM で確認: `?variant=current` は colhead 2・graph channel 4・solo ボタン・Timing 表記、`?variant=baseline`/`signal` は current 専用要素を出さない(app の variant 規約と一致)

## 未実施の検証(明記)

- round 4 の独立視覚レビューは未実施。Issue #347 の Round 4 レビューが Git 正本に記録された時点で、本候補はその verdict を待つ
- mp4 の内容は収録時に目視確認していない(コマ抽出・デコード検証は未実施)。操作列の各ステップは DOM 状態で確認済み
- 実際の動画ファイルの再生・エンコード品質は対象外(mockup は静止画の連続であり実写素材を持たない)
- track 領域 738px での長尺 comp・高密度 keyframe の判読性は round 3/4 から継続する未評価項目。4s fixture では問題ないが、尺が伸びた場合の評価は別途要する
- `release-0-1-0` → `main` のマージと正式リリースは明示承認待ち
