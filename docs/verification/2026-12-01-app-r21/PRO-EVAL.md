# r21 プロツール比較評価 — STRATA vs 実制作環境 baseline(更新版)

対象: `docs/verification/2026-12-01-app-r21/`(release-0-1-0 @ `0177bf0` 時点の mockups から再撮影。評価本文は `5dc50b7` 時点の画像に基づく。r21 中盤以降の scopes 追加・parade 3 レーン化・catalog 標本整合は REVIEW.md ラウンド 10-14 を参照)
比較基準: `docs/research/pro-tool-ui-baseline.md`(AE / Figma / Blender / Cavalry)
前版: `docs/verification/2026-11-30-app-r12/EVALUATION.md`(@ r12 時点)

r12 評価の残課題が r21 までにどう解消されたかを、同じ構造ルールで再判定する。

## r12 残課題の解消状況

| r12 の残課題 | r21 の状態 | 判定 |
| --- | --- | --- |
| 1. graph の色と layer の対応なし | graph は `--gcol:var(--label-N)` で対象 property の layer label 色を curve/handle に適用。layer bar の `--lb` と同じ token を共有 | 解消 |
| 2. snap の視覚化なし | playhead ドラッグに snap guide(橙の縦線)を実装。整数秒・work area 端・layer in/out・keyframe が対象で、commit 時刻は frame 量子化 | 解消 |
| 3. interpolation が linear/bezier/hold の3種 | `ease`(Ease Ease)を追加し 4 種。spatial / roving keyframes はモーションパス概念を持たない現行モデルの範囲外 | 概ね解消(範囲外は据え置き) |
| 4. speed graph の direction handle なし | speed mode で各 keyframe に接線 handle(line)を描画。実測 speed 曲線の傾きと一致 | 解消 |
| 5. ops 列の icon に tooltip がない | 6 op すべてに `title`(Show layer / Solo / Lock / Shy / Parent / Track Matte)を付与 | 解消 |
| 6. catalog の複合コンポーネント分類ずれ | design-system.md の一覧を実配置に同期済み(PR #128 系) | 解消 |

## baseline 構造ルールへの適合(r21 再確認)

| baseline のルール | STRATA の対応 | 判定 |
| --- | --- | --- |
| AE property row: stopwatch 左・label 左・値は右端固定幅・強調色 | `--prop-value-w` 固定スロット、`.p-value.keyed` 強調。keyframe を持つ prop の値は graph/timeline/inspector で同一評価器(`propValueAt`)から供給 | 適合 |
| AE timeline: 操作列 + type icon + name、track に bar + keyframe | head/track は共有行モデル `ROWS` から生成。prop row は値・keyframe を同一行に内包 | 適合 |
| AE graph editor: value/speed 2 mode、補間 shape、layer 色 | `?gmode`、`.gpt` shape、`--gcol` layer 色、speed direction handle | 適合 |
| Figma property panel: disclosure section、右寄せ値 | `.section`/`.s-head`/`.s-body`、Effect Controls 構造 | 適合 |
| keyframe diamond、選択強調 | `.kfd` + `.sel`、graph `.gpt.sel` | 適合 |
| work area 帯 + playhead 線 | `.workarea` + `.playhead`(ruler/track/graph で連続) | 適合 |
| snap 時の視覚ガイド | `.snap-guide`(橙)を playhead drag 中に表示 | 適合(AE の orange line に相当) |

## 意図的な差異(据え置き)

- viewer の timecode/resolution overlay 配置(r12 と同じ独自判断)
- ops 列の 1 列 6 icon 集約(AE の複数列を簡略化。tooltip で意味は補完)
- spatial / roving keyframes: モーションパスを持たない概念モデルの範囲外

## 判定

r12 で「操作の深さ」「状態の豊かさ」に集中していた残差は、snap・direction
handle・ease・layer 色対応・ops tooltip の実装により解消した。baseline の
構造ルールへの適合は全項目で維持されており、残る差はモーションパス系の
概念拡張(範囲外判断)のみ。造形品質については r21 の codex レビュー
4 ラウンド + suggestion 級一括対応に加え、agy/MiniMax による第9–10
ラウンド(PR #165)で DOM 検証済みの指摘を修正した。自動レビューアーは
収束せず新規の主観的指摘を生成し続けたため、測定可能な不具合の解消を
もって反復を打ち切り、最終判定と棄却理由を `REVIEW.md` に記録した。
人間受入と codex 再レビュー(quota 回復後)は未実施。
