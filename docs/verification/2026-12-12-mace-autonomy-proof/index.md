# Unified production 受入条件×verification 証跡の対応分析 — index

Issue [#515](https://github.com/rebuildup/video-editor-concept/issues/515) の成果物ディレクトリ。目的は [`docs/concept/unified-production/spec.md`](../../concept/unified-production/spec.md) の受入条件(UP-01〜10、Integrated acceptance SA-01〜05)と `docs/verification/` 配下の既存検証証跡との対応を整理し、証跡が不足している条件と次に必要な検証を明らかにすること。

## 成果物一覧

| ファイル | 状態 | 内容 |
| --- | --- | --- |
| `spec-criteria.md` | 作成済み | spec の要求・検出する不足・設計達成条件を UP-01〜10 / SA-01〜05 の ID 付きで原文転記し、証跡判定用の要約を付記 |
| `evidence-inventory.md` | 作成済み | `docs/verification/` 全証跡ディレクトリの一覧。対象条件 ID・判定・日付・出典リンク付き |
| `coverage-matrix.md` | 作成済み | UP-01〜10 / SA-01〜05 を行、関連証跡群を列にした対応表。充足 0・部分 9・証跡なし 6 と優先検証を記録 |
| `gap-notes.md` | 作成済み(本ファイルと同時) | spec と実装/証跡のギャップ・矛盾・注意点の記録 |
| `index.md` | 本ファイル | 要約と次に必要な検証の提案 |

## 分析の要点

- UP-01〜10 と SA-01〜05 はすべて**設計段階の要求**であり、spec.md 自身が「製品価値の要求であり、実装済みでも確定 UI/API でもない」「Status: product direction / design pending」と明記している。したがって既存証跡がこれらを直接充足することは構造上あり得ず、判定は「証跡なし」が基本形になる。
- 既存の verification 証跡は visual-control-redesign の FR-xx、modular-foundation の MF-xx/MS-xx、baseline-closure の BL-xx を対象としており、UP-xx / SA-xx を明示的に対象とする証跡は確認できなかった(evidence-inventory.md の対象条件欄参照)。
- ただし UP-09・SA-03 が要求する 4K 実寸 capture や、UP-10 / SA-05 が要求する FC→UP 対応台帳は、今後の設計 phase(D01〜D03、[`plan.md`](../../concept/unified-production/plan.md))の成果物として `docs/verification/` に記録される想定であり、証跡の「置き場」は既に規定されている。
- 基盤品質の保持は SA-03・SA-04 が MF/MS/FR/SC・BL-01〜03 の既存契約を参照する形で要求されており、baseline closure(#454 / `release-0-3-1`)側の証跡がそのまま効く範囲がある。対応の切り分けは coverage-matrix.md で行い、充足 0・部分 9・証跡なし 6(証跡なしは UP-01/02/07/09・SA-01/02)と判定した。

## 次に必要な検証の提案

1. **D01〜D03 の設計証跡の先行整備**: `plan.md` の Phase 順に、代表シナリオ・意味モデル比較・4K 実寸 mockup 探索の成果物を `docs/verification/` 配下へ記録する。特に UP-09 が要求する native 3840×2160 CSS viewport/DPR1 の実寸 capture は現時点で存在しないため、mockup 探索時に capture 手順(manifest・provenance 付き)を最初から組み込む。
2. **FC→UP 対応台帳の作成**: UP-10 / SA-05 が要求する FC-01〜13 の継続・対応記録。`docs/verification/2026-12-09-v030-t07/FC-LEDGER.md` が既存の FC 台帳として再利用可能か確認し、不足分を補う。
3. **証跡 ID の明示規約**: 今後の verification 記録では対象条件 ID(UP-xx / SA-xx / BL-xx 等)をファイル名または本文で明示する。本ディレクトリの evidence-inventory は明示 ID のみを条件欄に採用しており、暗黙の関連付けは判定根拠にしない方針を維持する。
4. **coverage-matrix.md の優先検証を実施する**: マトリクス完成時点の集計は充足 0・部分 9・証跡なし 6。証跡なしの UP-01/02/07/09・SA-01/02 と、部分判定の UP-03〜06/08/10・SA-03〜05 について、coverage-matrix.md 末尾の優先度付き提案(D01 scenario → D02 meaning model/FC→UP 台帳 → D03 4K capture → 局所証跡)に沿って次の検証を作る。
