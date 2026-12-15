# Baseline closure の要求・受入条件一覧

対象は `docs/concept/baseline-closure/spec.md` と `acceptance.md`。原本に節番号はなく、条件 ID は BL-01、BL-02、BL-03。以下は番号・条件・関連節を失わないよう原文を全文収録する。受入文書の「結果」は記録時点の報告であり、要求そのものとは区別する。

## 条件 ID と関連節

| 条件ID | 内容（原文の番号・節を保持） | 関連節 |
| --- | --- | --- |
| BL-01 | Timeline 行の状態切替に伴う位置・寸法の不変性 | spec.md の ID 表、Proof / delivery；acceptance.md の ID 表、検証状況 |
| BL-02 | Viewer の浮遊 metadata と readout の整理・到達性 | spec.md の ID 表、Proof / delivery；acceptance.md の ID 表、検証状況 |
| BL-03 | Inspector の面・寸法・同心角・状態別契約 | spec.md の ID 表、Proof / delivery；acceptance.md の ID 表、検証状況 |
| ID なし | 既存契約の保持、証跡・負例・視覚確認・対象範囲・別スコープ・承認 | spec.md 冒頭、Proof / delivery；acceptance.md 冒頭、検証状況、残件 |

## spec.md 原文

# Baseline closure — v0.3.1
Tracking [#454](https://github.com/rebuildup/video-editor-concept/issues/454). Baseline: v0.3.0 / 4adce63. 2026-12-11 所有者レビュー（添付3枚）の指摘。Anti-Slop の当初目的は大筋達成したとの評価。残存欠陥の解消後を制作環境設計の baseline とする。新しい製品価値は [unified production](../unified-production/spec.md) / #451 の別スコープ。旧 FR/SC/MF/MS/FC、特に数値完全表示・同期意味・独立 module の契約を保持する。

| ID | 観察・要求 | 検出条件 | 達成条件 |
| --- | --- | --- | --- |
| BL-01 | Timeline で Title を選択すると chevron・種別・名前・右の操作列が隣行とずれる。ui.css の .tl-row.selected/soloed .head が margin:0 var(--space-1) と width:calc(100% - var(--space-2)) を追加している。 | 同一 row ID の selected/unselected/hover/focus/solo/solo-muted 切替前後の head/track/chevron/type/name/各操作/時間軸開始座標・寸法を比較。意図しない移動、再flow、行対応崩れ、テキスト省略変化を FAIL。階層・展開そのものの意図的変更は別状態。 | 行・内部 slot のレイアウトと状態の描画を分離。同条件で x/y/w/h の偏差≤1 CSS px、head/track 対応維持、数値/名前/操作の clip/overlap なし。選択面は背景レイヤー等で表現してよい。現在の margin/width による移動を負例で拒否。全採用 surface・複数選択/展開/オプション列/狭幅を適用対象とする。 |
| BL-02 | Viewer 上の 1920×1080 · 30 fps の浮遊バッジ（app.html .res）は非本質情報の常設。情報の存在と常設の必要性は別。 | 既定作業面に操作対象と無関係な常時浮遊 metadata、重複した情報、背景付き説明ラベルが存在し、常設理由・対象・文脈が明示されない場合 FAIL。 | .res の既定浮遊バッジ撤去。解像度/fps 等は composition settings、Info、文脈開示等に移し、必要時に完全値へ到達可能（hover のみを必須経路にしない）。他の Viewer/Timeline/Inspector/status の readout も常設/文脈/要求時に棚卸し。時刻入力・警告・操作に必要な情報は保持。既定と開示状態の画像・配置 inventory・到達経路を Proof。 |
| BL-03 | Inspector の .pu 外面と .p-value 内面の角丸・余白・高さが不整合。画像では外面と入力面が近接し、右端の丸みが二重に見え、同じベクトル行の面構造にばらつき。 | 共通 family の outer/inner bbox、実寸 radius、上下左右 inset、間隔、row/field/control hit region と軸/値/単位/aux の基準を計測。平行な inset を意図する角では外内円弧中心が不整合、意図しない接触・微小隙間・二重面・半端な角丸・非状態依存の形状差を FAIL/視覚 finding。色や値の有無のみで形状が変わるのも FAIL。 | 面を持つ理由を group/editor/操作状態に対応付け、不要な親面は撤去可能。意図した同心角では R_outer = R_inner + inset（円弧の場合、等方 inset。異方 inset/接続面等は別形状契約で明示）を実寸で満たす。単一 family の spacing/size/radius と hit region を標準化し、無意味な入れ子面をなくす。数値のみの anchor ≤1 CSS px、全桁・単位・操作の clip/overlap 0、sync/animated/focus/hover/readonly/1–3軸/桁数/狭幅の各状態で成立。原寸 crop と computed geometry、既存欠陥を再現する負例で確認。 |

## Proof / delivery
- 添付画像は所有者の観察起点。原本は会話添付であり、Git には未格納。v0.3.0 tag の該当状態を同一 viewport/fixture で撮影し直し、before/after を Git に保持。実際の座標は拡大画像の pixel 値から推定しない。
- BL-01〜03 の局所検証・負例、対象箇所の原寸画像、既存 geometry/contract の意味保存。外見の品質は機械数値だけで合格にしない。全体確認は統合候補に集約。最新正式 aude/design-skills を適用。
- #409 は関連する独立 Tab family 要求。今回の BL-03 を理由にすべてのタブへ folder 形状を強制しない。採用時は別契約との整合を確認。
- #454 は baseline 是正。#451 の価値設計・新規制作機能の実装を本 ticket の完了条件としない。v0.3.1 は提案する patch 区分。release→main の承認は別途取得する。

## acceptance.md 原文

# 受入・証跡

[要求正本](spec.md) の BL-01〜03 を追跡する。局所の実寸計測と描画証跡を [docs/verification/2026-12-11-baseline-closure/](../../verification/2026-12-11-baseline-closure/manifest.json) に保持する。対象は採用 surface(`variant=current` / `canvas` / `dockwin`)。旧 variant は再現対象として変更しない。

| ID | 検証 | 結果 |
| --- | --- | --- |
| BL-01 | 同一 layer row の selected / unselected / soloed / solo-muted で head・内部 slot の x/y/w/h を before/after 計測。状態・track 網羅は `geometry-check.mts` の state-invariance pass が担う | 適用後 head は全状態で x=248・w=208 に一致(修正前 selected/soloed は x=252・w=199)。状態面は head 内側 inset の `::after` chip が担い、margin/width は状態で変えない。geometry-check は reselect / soloed / selected+dimmed / options-off / expanded / hover を 1600px・1280px の 2 viewport で index 対応計測し、head・track・`.lname` の x/w と head/track 行対応(y/h)を検査する。採用 variant(current/canvas/dockwin)全てが対象。証跡: `before/`・`after/` の `measurements-*.json` と `bl01-tl-*-*.png` |
| BL-02 | `.res` 浮遊バッジの撤去と metadata の到達経路の棚卸し | 採用 IA では `.res` を描画しない。解像度/fps/frame rate は Preview panel の常設行(Size を追加、Resolution/Frame Rate は既存)、時刻は `.tc`、statusbar の readout を保持。catalog の `.res` 標本も撤去。死んでいた `infoPanel` 定義を削除。証跡: `bl02-viewer-*.png` |
| BL-03 | `.pu` 外面と `.p-value` 内面の実寸 radius・padding・inset・高さの計測。数値契約は `geometry-check.mts` の radius-contract pass が担う | `.pu` は padding `--space-1`・radius `--radius-md`、内側 `.prop` の横 padding を除去し label 列位置を通常行と一致(label x=1304 で不変)。`pv-vec` の min-height を scalar と同じ 18px に統一(修正前 20px)。同心角は数値契約 `R_outer = R_inner + inset` で結び、`.pu`→`.p-value`(full: inset 6px / dense: inset 4px)と `.p-value`→`.pv-v`(inset 1px)の両段で calc 指定し、実測 inset との一致を full/dense で検査する(narrow は label 専有行の別配置契約)。証跡: `bl03-*.png`、`measurements-*.json` の pu box/radius/pad |

## 検証状況

- `mise run check`(check:skills): PASS
- `bun run check:geometry`: PASS — all structural contracts hold。BL-01/BL-03 の state/track coverage と radius-contract pass を含む
- negative fixture(再現可能な反例): `bun scripts/quality/geometry-check.mts --only composite --defect bl01-head-shift` は bl01-head-shift / bl01-label-shift 計 12 件で FAIL(1600px/1280px 両 viewport)、`--defect bl03-double-radius` は bl03-concentric 計 6 件で FAIL することを確認済み
- `scripts/quality/visual-review.sh`: **UNVERIFIED** — reviewer session(claude CLI)が login 期限切れで全件失敗。quality/profile.json の failure policy に従い未検証として記録し、合格扱いしない。実寸計測と DOM geometry は上記の通り取得済み。

## 残件

- visual-review は claude CLI の再認証後に `docs/verification/latest-shots/`(再 capture)へ実行して追補する。
- #451 Unified Production の設計・実装は本 ticket の完了条件に含めない(spec.md 参照)。

## 成果物

- `docs/verification/2026-12-12-mace-autonomy-proof-2/spec-criteria.md`
- `docs/verification/2026-12-12-mace-autonomy-proof-2/evidence-inventory.md`
