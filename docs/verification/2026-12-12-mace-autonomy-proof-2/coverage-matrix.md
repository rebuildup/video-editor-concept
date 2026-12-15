# Baseline closure 受入条件 × 証跡

対象は [要求正本](../../concept/baseline-closure/spec.md) の達成条件 BL-01〜03 と Proof / delivery、および [受入・証跡](../../concept/baseline-closure/acceptance.md)。原本に独立した枝番号はないため、集計単位は原 ID の３条件とし、条件内の要素を省略せず以下に記す。`docs/verification/` のファイル一覧と BL ID・baseline closure を含むテキストを検索し、直接関連する次の証跡を照合した。既存画像の独立した目視評価や検査の再実行は行っていない。

- **E1**: [baseline closure manifest](../2026-12-11-baseline-closure/manifest.json) — 対象、撮影条件、ゲート結果の記録。
- **E2**: [before 計測](../2026-12-11-baseline-closure/before/measurements-before.json)・[after 計測](../2026-12-11-baseline-closure/after/measurements-after.json) と同ディレクトリの BL-01/02/03 画像。
- **E3**: [受入・証跡の検証状況](../../concept/baseline-closure/acceptance.md) — geometry と負例の実行結果の記述。これは `docs/verification/` 外の補助記録であり、生ログではない。

「充足」は対象・状態・閾値と鮮度が要求全体を直接裏付ける場合のみ。「部分」は一部の証跡、記述のみ、間接的・過去の証跡、または未確認の範囲を含む場合。「証跡なし」は関連証跡を確認できなかった場合。判定は証跡の充足度であり、実装の不合格を意味しない。

| 受入条件（原 ID） | E1 | E2 | E3 | 総合 |
| --- | --- | --- | --- | --- |
| BL-01 | 部分 — ３採用 surface と geometry PASS を記録するが、個々の slot・状態の結果は示さない。 | 部分 — 1600×900 の before/after と selected、unselected、soloed、solo-muted を保持するが、全状態・幅を示さない。 | 部分 — ２幅・３ surface の head/track/名前と負例を報告するが、各操作・focus・複数選択を含む全 x/y/w/h と視覚確認を証明しない。 | **部分** |
| BL-02 | 部分 — バッジ撤去と Preview panel の値移設を記録するが、全 readout の配置 inventory や到達経路の証明はない。 | 部分 — Viewer の before/after と crop はあるが、開示状態・全 surface の inventory を網羅しない。 | 部分 — Size、Resolution、Frame Rate、時刻と statusbar の保持を記述するが、操作経路や警告の網羅を実証しない。 | **部分** |
| BL-03 | 部分 — 修正内容と geometry PASS を記録するが、全状態・hit region・視覚品質は示さない。 | 部分 — Transform / Source Text の画像と box・radius・padding の計測があるが、全状態・狭幅・軸数・桁数を網羅しない。 | 部分 — full/dense の同心契約と負例を報告するが、全 hit region・数値 anchor・clip/overlap と視覚評価を示さない。 | **部分** |

## 条件の範囲と不足

- **BL-01**: 行と内部 slot のレイアウトを状態描画から分離し、同条件の x/y/w/h 偏差 ≤1 CSS px、head/track 対応、数値・名前・操作の clip/overlap なし。現行 margin/width 移動を負例で拒否し、全採用 surface、複数選択、展開、オプション列、狭幅、selected/unselected/hover/focus/solo/solo-muted を対象とする。E3 の負例報告はあるが、全 slot の４座標と状態の直接記録は不足。
- **BL-02**: `.res` の既定浮遊バッジ撤去、解像度/fps の完全値に hover 以外で到達可能、Viewer/Timeline/Inspector/status の readout を常設・文脈・要求時に棚卸しし、時刻入力・警告・操作に必要な情報を保持。既定と開示の画像・配置 inventory・到達経路を証明する。E1/E2/E3 は撤去と移設の一部を示すが、全棚卸しと到達経路の記録は不足。
- **BL-03**: 面の理由を group/editor/操作状態に対応させ、意図した同心円弧で `R_outer = R_inner + inset` を実寸で満たし、異方 inset 等は別契約を明示。family の spacing/size/radius・hit region を標準化し無意味な入れ子をなくす。数値 anchor ≤1 CSS px、全桁・単位・操作の clip/overlap 0、sync/animated/focus/hover/readonly、1–3軸、桁数、狭幅を検証し、原寸 crop・computed geometry・既存欠陥の負例を揃える。E2/E3 は一部の計測と負例を示すが、網羅と視覚判断は不足。

## Proof / delivery の横断条件

E1 は before を「release-0-3-1 baseline before edits」と記載し、要求の **v0.3.0 tag** から同一 viewport/fixture で撮り直したことを特定していない。E2 に before/after 画像と計測はあるが、tag・fixture の同一性、全局所状態と統合候補の全体確認は別途確認が必要。E3 に局所負例と geometry PASS の報告はあるが、既存 geometry/contract の意味保存全体をこれだけでは証明できない。E1 は visual-review を **UNVERIFIED** と記録しており、外見品質の合格証跡ではない。最新正式 aude/design-skills の適用、#409 の Tab family との整合も確認できていない。#451 は本受入の対象外であり、release→main の承認は別途必要。

## 集計

原 ID ３条件：**充足 0、部分 3、証跡なし 0**。横断条件は独立 ID がないためこの件数に含めない。
