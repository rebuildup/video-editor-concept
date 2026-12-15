# MF-01〜12 × 証跡対応表

[modular-foundation spec](../../concept/modular-foundation/spec.md) / [acceptance](../../concept/modular-foundation/acceptance.md) の各 ID に対し、`docs/verification/` の記録・contract script・関連 PR/Issue を対応付けた。判定は「証跡の状態」であり、要求の達成宣言ではない。基準は各証跡が記録された SHA 時点のもので、現行 HEAD での再実行は本分析では行っていない(詳細は [index.md](index.md))。

状態の定義:

- **実測済み** — contract test / DOM 実測 / 実画像比較など、要求の Proof に対応する記録済み証跡がある
- **部分的** — 証跡はあるが、要求・達成条件の一部をカバーしていない、または明示された未実装の残課題がある
- **未検証** — 実装は存在するが対応する検証記録が見つからない
- **証跡なし** — 証跡そのものが見つからない

## 対応表

| ID | 状態 | 主な証跡 | 備考 |
| --- | --- | --- | --- |
| MF-01 | 実測済み | `scripts/quality/foundation-contract.mts` MF-01.*(valid-def / rejects / unitless-ok / parse-clamp / parse-reject / registry-clean / native-def / parent-explicit / missing-id-rejected / rename-reorder-stable)。B01 native typed def 化は #433/#439、strict schema は #434/#440。記録: [M06-ACCEPTANCE](../2026-12-10-v030-m06/M06-ACCEPTANCE.md)、[RELEASE-CANDIDATE](../2026-12-09-v030/RELEASE-CANDIDATE.md) | 正例・負例(未知型/duplicate/NaN default/成分不足)を contract で検証。unitless は `unit:null` 明示で許容 |
| MF-02 | 実測済み | foundation-contract MF-02.*(distinct-instances / curve-vs-static / single-eval / same-name-distinct-id / label-not-id)。#424 で Inspector/Timeline/Graph/catalog を channel-id 経路へ移行(PR #430、commit `ab1ce08`)。B03b で `evaluateChannel`/`displayParam` の一貫性を契約化 | 「3 surface の同一 ID と値・time 対応」は single-eval + channel-id consumer 移行の組合せで実測。rename/reorder 不変は MF-01.rename-reorder-stable が兼ねる |
| MF-03 | 実測済み | foundation-contract MF-03.*(scalar/vec commit・reject・clamp・scrub-commit・dom-commit)。B02 strict commit parser(#434/#440、旧実装が受理した `12abc3`/`1.2.3`/NaN を拒否)。B03 で `.pv-e` NumberField 統一(#435/#441)。B03a で値面 1 面化・link slot 分離 | clamp/reject 方針は B02 で定義・検証済み。実モック代表操作(scrub/直接入力/commit/cancel)は contract が DOM 上で実測 |
| MF-04 | 実測済み | foundation-contract MF-04.*: full/narrow/dense × ecw 320(既定)/240/520 の 6 条件で numeric anchor spread ≤1px・clip 0、narrow-reflow/full-inline。geometry-check `prop-anchor`/`value-clip`/`prop-axis` 等 + geometry-negative 負例(anchor-shift/unit-num-shift/val-clip)。B03 実寸 before/after shots、B06 param shots | 幅は 240/320/520px の 3 段。「通常300px級」は既定 320px が相当。負例は anchor 保持の clip(val-clip)と unit-only の数字移動(unit-num-shift)を個別に拒否確認済み |
| MF-05 | 実測済み | foundation-contract MF-05.*(linked-commit/unlink-independent/relink-invariant/state-axes)。B02 で ratio/match 区別、B03 `setLinked`、B03b で「同期は編集連動であり評価依存ではない」意味契約を確定し toggle 不変を実測([B03B-ACCEPTANCE](../2026-12-11-v030-b03b/B03B-ACCEPTANCE.md)、`b03b-toggle-diff.json`) | state matrix(keyed/animated/editable/reference の区別)は MF-05.state-axes + MF-01.parent-explicit。未決の expression/3D は実装対象外のまま |
| MF-06 | 実測済み | modules-contract MF-06.*(dup/invalid/unregistered fallback、camera/effect def、生成 UI)。#422 で layer.camera + effect.directional-blur を module+fixture のみで追加。B04(#436/#442)で builtins/camera/blur を `mockups/features/` 独立 file 化し、未登録の `effect.wave-wrap` を注入して inspector/timeline/graph/catalog 全投影を実測(B04.* 14 check、[B04-ACCEPTANCE](../2026-12-10-v030-b04/B04-ACCEPTANCE.md)) | layer type(camera)と effect(blur/wave-wrap)の両方で module+fixture のみの追加を実証。依存グラフは B04-ACCEPTANCE に記録 |
| MF-07 | 実測済み | modules-contract MF-07.*(angle-dial 登録・popover・commit・cancel、editor-missing-fallback)。B04.no-partial-register で editor id 衝突時の module 全体拒否 | 特殊 editor 例は angle-dial。未知 renderer は標準 cell + diagnostic に局所 fallback |
| MF-08 | 部分的 | panels-contract MF-08.*(registry 拒否/compose/unknown-panel diagnostic/canvas・dock 配置/instance view-state/shared-time/panel-removal/panel-swap)。B05(#437/#443)で current 4 stage + catalog を `compose()` 経路へ移行、B05a layout 6 面、B05b state-match 5 面([B05-ACCEPTANCE](../2026-12-10-v030-b05/B05-ACCEPTANCE.md)、[REREVIEW-ACCEPTANCE](../2026-12-11-v030-rereview/REREVIEW-ACCEPTANCE.md)) | 複数 Viewer の zoom 独立・time/selection 共有は実測済み。ただし **viewer の pan/視点 per-instance 独立は未実装**(B05-ACCEPTANCE 残課題に明示)。acceptance の「独立 zoom/view」の view 側が未充足 |
| MF-09 | 部分的 | foundation/commands.js の CommandDef registry(id/target/enabled/run/projections 一箇所)。modules-contract MF-09.*(registry/enabled-single-source/disabled-rejected/keyboard-projection/context-projection/keyboard-hide/menu-hide-same-result/disabled-no-side-effect)。棚卸しは audit.md §1、依存グラフは B04-ACCEPTANCE | menu・keyboard・context menu の投影一致は実測済み。**toolbar 投影は `PROJECTIONS` に宣言があるが、toolbar を駆動する command の DOM 実測は modules-contract に存在しない**(app.html の toolbar は variant 固定 markup)。acceptance の「menu/toolbar/keyboard 投影一致」の toolbar 分が未検証 |
| MF-10 | 実測済み | panels-contract MF-10.*(theme-swap/structure-unchanged/ops-unchanged)。B06 で `theme=paper` を同一 spec で差替([B06-ACCEPTANCE](../2026-12-10-v030-b06/B06-ACCEPTANCE.md)、`theme-paper-composite.png`(shots/))。T05 の theme 比較([R01-THEME.md](../2026-12-05-v030-t05/R01-THEME.md)) | 構造・操作不変は contract で実測。FR-01/04/09 の視覚判断は別証明として扱う記述が B06/M06 に明記 |
| MF-11 | 実測済み | B06-ACCEPTANCE MF-11 行: system.html の catalog が `STRATA_MODEL.build`+`STRATA_ROWS` 経由、`GRAPH_PROPS`/`propValueAt`/`pgVec`/`pvVec`/`EC_UNITS`/`EC_PAIRS`/`inspPropParts`/`TL_PROP_KEYS` は現行経路から撤去(grep 0 件)。panels-contract B05.catalog-compose-path。旧経路は非 current variant の `else` に隔離 | 「全 property/control/panel inventory と共通経路対応」の網羅性は B05 の stage inventory(4 stage)+ catalog compose で確認。個別 property 単位の全件一覧表は存在しない |
| MF-12 | 実測済み | geometry-negative 15/15 → B05a で 16/16(shell-collapse 追加、意味保存)。geometry-check 全 variant/stage PASS。M06 で 25 画面 freeze 原寸比較([M06-ACCEPTANCE](../2026-12-10-v030-m06/M06-ACCEPTANCE.md))、最終 freeze は [2026-12-11-v030-final](../2026-12-11-v030-final/manifest.json)。FR/SC/FC ledger は M06-ACCEPTANCE・[FC-LEDGER](../2026-12-09-v030-t07/FC-LEDGER.md)。負例の意味保存は [COVERAGE.md](../2026-12-06-v030-t06/COVERAGE.md) + `negative-results.json` | 追加/削除・交換 challenge は B04 で回帰なしを確認。freeze 原寸比較は M06 時点(f10eaa6)と最終候補の 2 時点。**所有者の visualAcceptance/freeze 宣言は PENDING のまま**(MS-05 側の未達であり MF-12 の機械証跡の欠落ではない) |

## 集計

| 状態 | ID |
| --- | --- |
| 実測済み | MF-01, MF-02, MF-03, MF-04, MF-05, MF-06, MF-07, MF-10, MF-11, MF-12 |
| 部分的 | MF-08(viewer pan/視点の instance 独立が未実装)、MF-09(toolbar 投影の個別実測なし) |
| 未検証 | なし |
| 証跡なし | なし |

## 注意

- 「部分的」は**未達の断定ではなく**、記録済み証跡が要求の一部をカバーしていないことを示す。MF-08 の pan 独立未実装は B05-ACCEPTANCE の残課題として明示済み。
- 全証跡は modular foundation の実装時点(#420〜#438、再レビュー契約 B01〜B06/B03b)の SHA に対する記録。現行 HEAD はその後の unified-production(#451 系)作業を含むため、現時点の状態を保証するには contract script の再実行が必要。
