# Baseline closure の受入条件と検証証跡

[要求正本](../../concept/baseline-closure/spec.md) と [受入・証跡](../../concept/baseline-closure/acceptance.md) の BL-01〜03 を、`docs/verification/` に保持された証跡と照合した。判定の根拠と条件の範囲は [条件×証跡マトリクス](coverage-matrix.md) に記す。画像の独立目視や検査の再実行は実施していない。

原 ID ３条件の結果は **充足 0、部分 3、証跡なし 0**。既存の before/after 画像・計測と geometry PASS・負例の報告は有用だが、対象状態の網羅や直接的な結果の記録は十分に確認できない。visual-review は認証期限切れにより UNVERIFIED であり、外見品質の合格には使えない。before 撮影元も要求される v0.3.0 tag と同一 fixture であることを manifest から確認できない。

次の検証を優先する。

1. **横断の再現性と視覚評価**: v0.3.0 tag と統合候補を同一 viewport/fixture で再撮影し、各原寸 crop と provenance を記録。visual-review の認証を回復して再実行し、統合候補の画面全体も評価する。既存契約の意味保存、最新正式 aude/design-skills 適用と #409 の整合を確認する。
2. **BL-01 / BL-03 の状態網羅**: 全採用 surface、狭幅、指定状態で各 slot の x/y/w/h、hit region、radius/inset、数値 anchor、clip/overlap を直接記録し、要求の負例を再実行する。複数選択・focus・軸数・桁数など既存資料から確認できない範囲を含める。
3. **BL-02 の情報と経路**: Viewer/Timeline/Inspector/status の readout を常設・文脈・要求時に分類し、既定／開示画像と hover 以外の完全値への操作経路、時刻入力・警告・操作情報の保持を記録する。

#451 の価値設計は今回の受入範囲に含めない。release→main の承認は別途扱う。

成果物: `docs/verification/2026-12-12-mace-autonomy-proof-2/coverage-matrix.md`、`docs/verification/2026-12-12-mace-autonomy-proof-2/index.md`。
