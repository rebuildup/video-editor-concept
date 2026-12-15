# Gap notes — unified-production spec × verification 証跡

Issue [#515](https://github.com/rebuildup/video-editor-concept/issues/515) の分析中に確認した、spec と実装/証跡のギャップ・矛盾・注意点。事実のみを記し、各項目に根拠パスを付す。

## ギャップ

1. **UP-01〜10 / SA-01〜05 に対応する検証証跡が存在しない。** spec.md は全要求を「設計達成条件」として記述し、status を design pending と明記している(`docs/concept/unified-production/spec.md` 2 行目、Requirements 表 24〜40 行目、Integrated acceptance 36〜40 行目)。`docs/verification/` 配下で UP-xx / SA-xx を対象条件として明示する証跡は evidence-inventory.md の対象条件欄上確認できない。これは欠陥ではなく設計未着手の反映だが、「証跡なし」判定の大半を占める。

2. **unified-production に対応する mockup が存在しない。** `mockups/` は `index.html` / `app.html` / `system.html` と `foundation/`・`features/` のみで、unified-production の制作環境案(UP-01 の往復編集、UP-06/07 の track、UP-08 の複数作業面等)を示す画面はない。`docs/verification/2026-12-12-mace-goal-proof/gap-notes.md` も同旨を記録済み。

3. **UP-09 が要求する 4K 実寸 capture の記録がない。** 設計達成条件は native 3840×2160 CSS viewport/DPR1 の実寸 capture を主設計比較とするが(`docs/concept/unified-production/spec.md` 32 行目)、既存 verification の capture は v0.3.0/baseline closure 向けであり、この viewport 条件の記録は見当たらない。

4. **FC→UP 対応台帳が未作成。** UP-10 / SA-05 は FC-01〜13 の対応を設計記録に残すことを要求するが(`spec.md` 33・40 行目)、現時点でその対応表は `docs/concept/unified-production/` に存在しない(`plan.md` の D02〜D04 成果物として予定)。既存の `docs/verification/2026-12-09-v030-t07/FC-LEDGER.md` は v0.3.0 時点の台帳であり、UP 対応付けは未実施。

## 注意点・矛盾

5. **「UP」接頭辞が二つの異なる ID 集合で使われている。** spec.md の UP-01〜10 は unified-production の要求 ID だが、Issue #518(baseline closure 実行)側でも UP-08/09・SA-05 が tracking ID として参照されている(`docs/verification/2026-12-12-mace-goal-proof/spec-map.md` Term correspondence 節)。同じ文字列が別の項目を指し得るため、証跡や issue を横断する際は出典 spec/issue の確認が必要。

6. **SA-05 の「所有者受入」はファイル証跡だけでは判定できない。** 設計達成条件が所有者の価値・視覚方向の受入を含むため(`spec.md` 40 行目)、verification 記録の存在だけでは充足と判定できない。coverage-matrix での扱いに注意。

7. **類似名の proof ディレクトリが複数ある。** `docs/verification/2026-12-12-mace-autonomy-proof-2/` は baseline-closure(BL-01〜03)向けの同種分析、`docs/verification/2026-12-12-mace-goal-proof/` は #513 の spec-map/gap-notes、`docs/verification/2026-12-12-mace-bearer-proof/` は bearer 証跡。ディレクトリ名が似ており対象範囲が異なるため、証跡を引用する際は対象 Issue と条件 ID を確認すること。

8. **evidence-inventory の「記録のみ」判定は成功/失敗を意味しない。** inventory は本文中に明示された条件 ID のみを対象条件欄に採用する方針(`evidence-inventory.md` 3 行目)であり、多くの証跡は「記録のみ」となっている。これらを unified-production の間接証拠として扱う場合は、条件 ID の明示がないため個別に内容を読む必要がある。

9. **spec が参照する先行契約との関係は未整理。** SA-03・SA-04 は MF/MS/FR/SC・BL-01〜03 の基盤品質保持を要求するが(`spec.md` 39 行目)、どの既存証跡が「保持」の判定に使えるかの対応付けは coverage-matrix.md 側の作業であり、本 gap-notes の時点では未確定。
