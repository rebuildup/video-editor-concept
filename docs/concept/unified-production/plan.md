# Unified production — 設計・delivery plan

[要求正本](spec.md) / [#451](https://github.com/rebuildup/video-editor-concept/issues/451) の D01〜D06 を追跡する実行計画。製品価値の要求と受入条件は spec.md が正本であり、本書は phase の分割・成果物の置き場・判断の記録先だけを定める。status は design pending のまま。

## Phase と成果物

| Phase | 内容 | 主な成果物(予定) |
| --- | --- | --- |
| D01 | 制作シナリオ・代表データ・既存プロ製品の参照調査 | `scenario.md`(代表作品の編集→合成→音/処理→再利用→出力の一連操作)、`research.md`(Affinity / AE / Premiere / Ableton / Figma variables の観察記録) |
| D02 | 意味モデル・制作方法統合案の比較と ADR | `meaning-model.md`(clip/track/layer/comp/asset の関係案)、`docs/adr/` への採否記録 |
| D03 | 4K 実寸 mockup 探索と証跡 | `mockups/unified.html?ws=` の実寸案、`workspace-comparison.md`(同条件比較)、`docs/verification/` の capture |
| D04 | 採用範囲の正本化 | spec 追補・独立 specs/tickets・ADR |
| D05 | 採用範囲の mockup 実装と局所証跡 | mockup 変更 + verification |
| D06 | 統合シナリオ・全画面・所有者受入 | 統合証跡・受入記録 |

## 原則

- #454 baseline closure と並行可能だが、#454 の完了を D01〜D03 の前提にしない(spec.md Plan 参照)。
- FC-01〜13 の台帳を保持し、UP への対応を設計記録へ残す(UP-10 / SA-05)。
- 判断は `docs/adr/` と本 directory の doc に記録し、Git を正本とする。main 統合は所有者の明示承認まで行わない。
- 各 phase の完了条件は spec.md の Integrated acceptance(SA-01〜05)に対応付け、未検証を検証済みと報告しない。
