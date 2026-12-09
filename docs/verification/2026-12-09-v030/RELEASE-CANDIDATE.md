# STRATA v0.3.0 release-candidate 検証記録

Issue #393(親)の T05–T08 を統合した freeze 候補の記録。#399/#400/#401 の各 ticket PR(#407/#408/#413)と T08 証跡 PR(#412)、および統合後の修正 #414/#415(PR #414/#416)を `release-0-3-0` へ依存順に merge した。

## 対象 SHA の区別

| 区分 | 値 |
| --- | --- |
| freeze candidate | `release-0-3-0` @ `b4fa295c111746f43227cb6e70baa7bfb92a2496`(PR #416 の merge commit) |
| T08 撮影 source | `159618344a46791be7dddd0ba666eb55d658630e`(branch `415` の fix head。merge 後の tree と mockup 内容は同一) |
| v0.2.0 baseline | tag `v0.2.0` @ `20ce6eb0fc0b2a2abd6ac5b714ce0cb395f86929` |
| 統合状態 | ticket PR 全件 merge 済み。`release→main` は未実施(所有者承認待ち) |
| visualAcceptance | **PENDING** — 所有者の実画像受入待ち |

## 構成 ticket と証跡

| ticket | issue | PR | 証跡 |
| --- | --- | --- | --- |
| T05 canonical docs + 全 current surface 刷新 | #399 | #407 | `docs/verification/2026-12-05-v030-t05/`(manifest.json, r-measurements.json, webp 13 枚, R01-THEME.md) |
| T06 検出契約差分 + 負例 | #400 | #408, #414 | `docs/verification/2026-12-06-v030-t06/`(COVERAGE.md, negative-results.json) |
| T07 future concepts 引継ぎ | #401 | #413 | `docs/verification/2026-12-09-v030-t07/FC-LEDGER.md` |
| T08 freeze proof・公開面 | #402 | #412, 本記録の PR | `docs/verification/2026-12-09-v030-t08/`(manifest.json, shots/ 25 枚, before/ 19 枚) |
| freeze blocker 修正 | #415 | #416 | 同上(T05/T08 証跡を fix head で再生成) |

## ゲート結果(candidate `b4fa295` 相当の tree で実測)

| gate | 結果 | 証跡 |
| --- | --- | --- |
| `mise run check`(check:skills) | PASS | vendored-skills-contract |
| `bun run check:geometry` | PASS | variant default / current / canvas / dockwin / signal 全 stage(composite/animate/finish/review/catalog 含む) |
| negative fixtures | 15/15 PASS | `docs/verification/2026-12-06-v030-t06/negative-results.json` — 全 defect が期待 rule ID で reject。`val-clip` は anchor を保持したままの値欠けを `value-clip` が検出し `prop-anchor` が沈黙することを確認(両 rule 独立) |
| T05 実測 | PASS | `r-measurements.json` — anchorSpreads 全て 0px、unitAuxConflicts=0、durRows/durEdge/projRows Range overflow=0、tcSync 同期確認 |
| T08 画像 integrity | PASS | 25 shots 全て宣言 viewport と一致(PIL 寸法検証)、20 unique images / 5 parity alias pair |

## SC 対応状況

| SC | 状態 | 根拠 |
| --- | --- | --- |
| SC-01 FR-01〜12 追跡・客観欠陥ゼロ | 機械検出・証跡は揃った。**FR-01/FR-09 は所有者未受入**(下記 owner review) | acceptance.md の M/V/S/O 区分に従い機械検出不能項目は V/S review へ委譲済み(COVERAGE.md) |
| SC-02 新 theme/control family の全 current surface 適用 | 実装・検証済み。テーマ最終受入は PENDING | variant=current 全 surface + catalog、T05/T08 証跡 |
| SC-03 整列崩れ/重なり/見切れゼロ + 負例拒否 | PASS | geometry-check 全 variant、15/15 負例、value-clip 含む |
| SC-04 情報削減後の経路維持 | PASS(経路の存在を確認) | Item Info / pselect card / title tooltip で全文到達可能。pinfo metadata clipping と tlops 層名省略は既知の視覚制限として記録 |
| SC-05 全画面実画像の所有者受入 | **PENDING** | T08 25 画像 + owner の b4fa295 中間レビュー(下記)。最終受入は未実施 |

## 所有者レビュー記録

`b4fa295` candidate review(issue #402 comment、2026-12-09):

- #415 accepted and closed。20 distinct image cases + inspector crop を検査
- numeric-only anchors と値の完全表示の両立、Finish scope layout の current/canvas/dockwin 維持、PROJECT names/durations・ruler modes の保持を確認
- 15/15 negative results を記録(test は独立再実行されていない)
- reviewed primary surfaces に新規 blocking regression なし
- **受入れなかった項目**: FR-01/FR-09、SC-05 — 視覚言語が v0.2.0 slate に近く、topology は固定 panel の canvas variant であり Figma 的 freeform ではない
- 既知の視覚制限: pinfo detail metadata clipping、optional layer name truncation — 最終 owner 判断のため全文アクセス経路の確認を要求
- 結論: candidate は owner 判断へ提示可能。README/release notes/final proof の整備を指示。main merge/publication なし

## 既知の制限・未検証

- テーマは暫定無彩色 role 構成(`R01-THEME.md` の受入待ち)
- topology は canvas 暫定採用、dockwin は `?variant=dockwin` に fallback 保持(ADR-0008 provisional)
- `?pinfo=1` の詳細 metadata clipping、`tlops` layer 名の省略表示 — 全文は Item Info / pselect card / title 属性で到達可能だが、視覚品質としては未解消。最終 owner 判断事項
- 視覚言語は v0.2.0 slate に近い評価 — FR-01/09 の完全な差異化は本候補では未達の可能性。所有者の方向判断が必要
- 独立視覚レビューの agent 側実施は pixel 評価を acceptance の代替にしていない
- `main` への統合・GitHub Release/tag 発行は全て未実施

## 公開面の更新

- `docs/media/` 10 枚を現行モックアップ(variant=current)から再生成(`scripts/mockups/capture-readme.mts`)
- README の掲載画像出典記述を v0.3.0 候補へ更新し、本記録へリンク
- `docs/verification/2026-12-09-v030/RELEASE-NOTES.md` を GitHub Release 本文の正本とする(発行は承認後)

## 境界

freeze 宣言・テーマ/topology の最終採用・`release→main`・GitHub Release/tag は全て所有者の明示承認まで実施しない。本記録は候補提示のための最終 proof であり、受入の宣言ではない。
