# MF 受入条件 × 証跡対応分析(#525)

[coverage-matrix.md](coverage-matrix.md) の索引。GitHub Issue [#525](https://github.com/rebuildup/video-editor-concept/issues/525)(Refs #418 #454)の一部成果物。

## 目的

`docs/concept/modular-foundation/spec.md` の MF-01〜12 と `acceptance.md` の Fail/達成条件を、`docs/verification/` の既存証跡・関連 PR/Issue と対応付け、各項目の証跡状態を一覧化する。#515(unified-production)・#516(baseline-closure)と同形式。

## 範囲

- 対象: MF-01〜12 の 12 項目。MS-01〜05 は受入条件の上位目標であり、本対応表では MF 各行の備考として言及するに留める
- 対象外: 実装・モックの変更、既存 verification 記録・正本の改変、contract script の再実行による現行 HEAD での再検証

## 方法

1. `gh issue view 525` で要求と成果物を確認
2. `docs/concept/modular-foundation/`(spec/acceptance/audit/contracts/plan)を読み、MF ID と受入条件を把握
3. 並行 worker の `mf-criteria.md`(本 dir)を参照し、ID ごとの原文対応を利用
4. `docs/verification/` から modular foundation 関連の記録を特定。主な出典:
   - [M06-ACCEPTANCE](../2026-12-10-v030-m06/M06-ACCEPTANCE.md) — MF→proof 対応表、freeze 原寸比較、FR/SC/FC ledger
   - [B03](../2026-12-10-v030-b03/B03-ACCEPTANCE.md)/[B03B](../2026-12-11-v030-b03b/B03B-ACCEPTANCE.md)/[B04](../2026-12-10-v030-b04/B04-ACCEPTANCE.md)/[B05](../2026-12-10-v030-b05/B05-ACCEPTANCE.md)/[B06](../2026-12-10-v030-b06/B06-ACCEPTANCE.md) 各受入記録
   - [REREVIEW-ACCEPTANCE](../2026-12-11-v030-rereview/REREVIEW-ACCEPTANCE.md)(B01〜B05 系再レビュー契約)
   - [COVERAGE.md](../2026-12-06-v030-t06/COVERAGE.md) + `negative-results.json`(検出契約・負例)
   - [RELEASE-CANDIDATE](../2026-12-09-v030/RELEASE-CANDIDATE.md)/[RELEASE-NOTES](../2026-12-09-v030/RELEASE-NOTES.md)(freeze 候補・公開面)
   - `scripts/quality/{foundation,modules,panels}-contract.mts`・`geometry-check.mts`・`geometry-negative.mts` の check ID
   - Git log / `gh pr list` で ticket 対応(#420〜#425 → PR #426〜#431、#432〜#438 → PR #439〜#446)を確認
5. 各 MF について「要求の Proof に対応する記録済み証跡があるか」を判定し、coverage-matrix に記録

## 入力の状態

- `mf-criteria.md`: 分析中に並行 worker により作成済みとなり、ID 対応の参照に使用した
- `evidence-inventory.md`: **分析時点で未作成**だったため、証跡収集は本 worker が上記の一次記録から直接行った。その後 inventory が追加され、突合済み。両文書の状態語彙は異なる: inventory の「実測済み」は証跡記録の存在を示し、coverage-matrix の「部分的」(MF-08/09)は証跡が要求の一部をカバーしないことを示す判定であり、矛盾ではない

## 制約・前提

- 証跡は各記録が対象とした SHA 時点の結果。coverage-matrix の「実測済み」はその時点の記録の存在を意味し、現行 HEAD(`525` branch、`origin/release-0-4-0` 系)での再現性を保証しない。foundation 関連 commit(#420〜#438 系)は HEAD の祖先であることを `git merge-base` で確認済みだが、unified-production(#451 系)以降の変更が contract 結果へ影響する可能性は排除していない
- 「証跡が見つからない」ことと「未達である」ことを区別した。本分析では証跡なし・未検証の項目はなかったが、これは達成の証明ではない
- contract script の PASS 件数は各記録時点の値(foundation 61/61、modules 34/34、panels 41/41、geometry-negative 16/16 等)。本分析では再実行していない

## 未達・部分的項目の明示

- **MF-08(部分的)**: 複数 Viewer の zoom 独立・time/selection 共有・panel 交換/除去は実測済みだが、acceptance の「独立 zoom/view」に対し viewer の pan/視点 per-instance 独立は未実装。B05-ACCEPTANCE の残課題に明示されている
- **MF-09(部分的)**: command の menu/keyboard/context 投影一致は実測済み。toolbar は `PROJECTIONS` に宣言があるが toolbar を駆動する command の DOM 実測がなく、app.html の toolbar は variant 固定 markup で command 投影経路を通っていない
- **MS-05 側の未達(参考)**: 造形刷新・theme/topology 最終採用の所有者受入、freeze 宣言、visualAcceptance、`release→main` は全記録で PENDING/未承認のまま。本分析は MF 証跡の対応のみを扱い、受入宣言は行わない

## 再現・参照

- 対応表: [coverage-matrix.md](coverage-matrix.md)
- 要求原文一覧: [mf-criteria.md](mf-criteria.md)
- 関連 Issue: #418(要求)、#420〜#425(M01〜M06)、#432/#433〜#438(B01〜B06・再レビュー契約)、#454(baseline-closure)、#451(unified-production)
