# STRATA v0.3.0 B05 — current 全 surface の panel descriptor/host 移行の検証記録

Issue #437(親 #432、Refs #418 #433)の証跡。app.html の `stageCanvas*`/`stageDockwin*` global markup closure を撤去し、composite/animate/finish/review の current surface を `STRATA_PANELS` の panel descriptor / shell / spec 経路(`compose()`)へ移行した。catalog(system.html)の appframe workspace specimen も同一経路に載せた。

## Scope 対応

| 要求 | 実施 |
| --- | --- |
| canvasStages/dockStages 等の global markup closure を panel descriptor/host/context/placement へ移行。Composite/Animate/Finish/Review と catalog を同一経路に | `stageCanvasComposite` 等 8 関数を削除。`CANVAS_STAGE_SPECS`/`DOCKWIN_STAGE_SPECS` が slot→panel instance の spec を持ち、`canvas`/`dockwin` shell の `wrap` が geometry のみを担う。catalog は `cat-*` panel 5 件 + `cat-workspace` shell で appframe specimen を compose |
| feature content は topology/兄弟/global DOM に依存しない | panel の `render(inst, ctx)` は自身の内容だけを返す。shell は slot 幾何のみ。stage 差分は spec のみで、panel/shell 登録は不変 — `?wsdrop`/`?wsswap`/`?ws`/`?wsaux` が spec だけを書き換える proof modifier として全 stage に効く |
| 複数 Viewer で zoom/視点の独立変更と time/selection 共有を実際に操作して検証 | viewer zoom を view-local 化(`data-vinst`/`data-zoom`、`.mag` click が instance の DOM のみ更新)。`?stage=composite&ws=dock&wsaux=viewer` で 2 viewer を実操作: mag click で 50%/200% に分岐、`.tc` は一致、comp-art svg は一致(B05.viewer-*) |
| 独立 theme・shell 交換・panel 追加/除去で host/兄弟変更不要 | MF-10 theme swap は不変で PASS。shell 交換は `?ws=canvas|dock`、panel 除去/交換は `?wsdrop=`/`?wsswap=` が current stage でも有効(B05.stage-panel-removal/swap) |
| stage=workspace 試験面だけの成功を current の達成に数えない | current 4 stage 全てが compose 経路であることを B05.*-inventory で実測。workspace は同一路の追加 spec 面として残る |
| panels-contract を current surface へ拡張 | B05.* 11 check を追加(stage inventory×4 / stage drop / stage swap / multi-viewer setup / zoom 独立 / time 共有 / selection 共有 / catalog compose path) |

## Stage → slot 対応(current/canvas shell)

| stage | media | stage | inspect | time |
| --- | --- | --- | --- | --- |
| composite | project | viewer(authoring,chrome) | inspector(EC) | timeline(graph:false, collapsed:!TLOPEN) |
| animate | project | viewer(authoring,chrome) | inspector(EC) | timeline(graph:true) |
| finish | project | viewer(non-authoring,chrome) | render | scopes |
| review | project | viewer(non-authoring,chrome) | review(preview+review) | review-timeline |

`?variant=dockwin` は同一 spec を `dockwin` shell で compose する。baseline/workbench/rails/deck は評価済み再現 variant として従来の markup 関数を維持(凍結対象・B05 範囲外)。

## 変更ファイル

- `mockups/app.html` — stage 関数 8 本削除、panel `review-timeline` 追加、`render` panel 修正(重複 head 解消)、`dockwin` shell 登録、`withSpecMods`/`stageSpec`/`CANVAS_STAGE_SPECS`/`DOCKWIN_STAGE_SPECS`/`composeStage`/`specStages` 追加、viewer に `instId`/`data-vinst`/`data-zoom`、`.mag` per-instance zoom
- `mockups/system.html` — appframe specimen の `.dock` 内部を `cat-project`/`cat-tabs`/`cat-viewer`/`cat-timeline`/`cat-inspect` panel + `cat-workspace` shell の compose へ置換、`foundation/panels.js` を読込
- `scripts/quality/panels-contract.mts` — B05.* 11 check 追加

## 操作証跡(実測)

- `?stage=composite&ws=dock&wsaux=viewer`: viewer 2 台、mag `Fit`/`200%`、tc `0:00:01:20`×2。先頭 mag click → `50%`/`200%` に分岐、tc は一致のまま、両 frame の comp-art svg は一致
- `?stage=finish&wsdrop=inspect`: `.canvas-inspect` が空、scopes/viewer は不変
- `?stage=composite&wsswap=time:scopes`: time slot が scopes に置換、inspect の EC は不変
- system.html: `#cat-ws-host .dock` が compose で生成、`cat-ws-pbody` 11 children、`.tl-row` 10 行

## Gate 結果

| gate | 結果 |
| --- | --- |
| panels-contract | 23/23 PASS(B05.* 11 check 含む) |
| foundation-contract | 52/52 PASS |
| modules-contract | 34/34 PASS |
| geometry-check | 全 variant/stage PASS |
| geometry-negative | 15/15 拒否 |
| `mise run check` | PASS |

## 残課題・境界

- viewer zoom は instance-local の DOM 状態で、URL(`?vzoom=`)は初期値のみを担う。statusbar の `Preview:` 表示は global `VZOOM` を読むため in-place zoom 後は初期値のまま(mockup 範囲の既知差分)
- 視点(pan/scroll)の per-instance 独立は未実装 — viewer-scroll の pan 状態は現状 mockup でも静的
- legacy variant(baseline/workbench/rails/deck)は凍結再現のため descriptor 経路へは移行していない
- visualAcceptance・freeze 宣言は引き続き所有者承認待ち
