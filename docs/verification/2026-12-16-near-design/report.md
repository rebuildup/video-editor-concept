# #518 near レイアウト再計測レポート(2026-12-16、第2ラウンド)

`mockups/unified-production.html?layout=near` — causal-chain workbench 候補の再計測記録。
PR #519 再監査を受け、near が共有 logical-scale 契約(>=2560px 密度 ramp)を迂回していた問題を修正し、`body:not(.ls-near)` guard を scale/typography/mix 系から解除して共通契約に統合した。geometry 系 guard(comp/program 列構成・`.prop.dparam` 広幅 grid・`.curvebox`/`ktl` 寸法・`.area-outs`・`.main-vars` 列)のみ near 専用として残置。また timeline zoom 操作を `.uptl-hfoot` から `.uptl-ruler` 内へ移し、zoom→seek→zoom の長距離往復を局所化した。

計測: `scripts/mockups/unified/space/eval.mts`(states/) + `ops`(ops/)。スクリーンショットは `shots/`。全て `jsErrors=0 schema=0`。ops の leg 距離は viewport 内可視ターゲット中心の実 client 座標で計測するよう eval.mts を修正済み(従来は DOM 中心を使い、zoom で画面外へ出た要素が架空の長距離 leg を生んでいた)。

## 面積台帳(U/J/W/X px²)

### 4K edit-initial / edit-dense(幾何は同一)

| layout | U | J | W | targets init / dense |
| --- | --- | --- | --- | --- |
| current(凍結baseline) | 6,728,791 | 699,293 | 866,315 | 32/32 |
| space | 7,747,110 | 404,649 | **142,641** | 33/33 / **49/49** |
| near | 7,490,504 | 208,653 | 595,242 | 33/33 / **49/49** |

near の W は space の約4.2倍。内訳は comp viewer-wrap / program viewer-wrap の 16:9 frame との aspect 差による帯状 matte と topbar residual。inspector を広げて QHD prop target を全回復させた結果、viewer 列が細くなり W は前回(525k)より増加した。dense では near W=569,166(space dense W=550,837)まで接近する。

### 4K vars-initial

| layout | U | J | W | targets |
| --- | --- | --- | --- | --- |
| current | 4,341,456 | 1,538,722 | 2,414,222 | 34/34 |
| space | 6,271,635 | 1,571,203 | **451,562** | 34/34 |
| near | 6,271,635 | 1,571,203 | **451,562** | 34/34 |

vars は共通 ramp 復元により near/space が完全一致。

### QHD edit-initial / edit-dense

| layout | U(init) | W(init) | W(dense) | targets init / dense |
| --- | --- | --- | --- | --- |
| current | 2,904,791 | 261,444 | — | 20/32(12 occluded) |
| space | 3,427,368 | **70,961** | 237,865 | 33/33 / 45/49 |
| near | 3,328,719 | 171,698 | **164,775** | 33/33 / 45/49 |

QHD dense の 4 occluded は audio lane が fold 下に落ちる `laneempty` 起因で space/near 共通の fixture 限界。near は dense では space より W が小さい(164,775 vs 237,865)。

### QHD vars-initial / mix

vars・mix ともに near/space の U/J/W が全て一致(vars W=70,961、mix W=70,961)。mix-device QHD は rparams 非表示化により両 layout で 25/25 に回復。

## 操作コスト(3 scene 合成、同一操作系列、実 client 座標 leg)

| viewport | layout | pointer path | leg 距離 | postconditions |
| --- | --- | --- | --- | --- |
| 4K | current | 36,062px | 37,179px | 24/24 |
| 4K | space | 30,996px | 31,503px | 24/24 |
| 4K | **near** | **30,088px** | **29,572px** | 24/24 |
| QHD | current | 22,429px | 22,491px | **22/24**(既知 baseline 欠陥) |
| QHD | space | 20,884px | 20,689px | 24/24 |
| QHD | **near** | **20,279px** | **19,618px** | 24/24 |

scene 別 leg 内訳(4K): edit near=9,801 / space=10,016 / current=12,010、mix near=10,939 / space=11,632 / current=12,302、vars near=6,069 / space=6,396 / current=9,181。QHD も同順。**near が両 viewport で最短の操作経路**かつ postconditions 全達成。前回まで worst だった zoom→seek→zoom 往復(leg#9=7,501px 等)は ruler 内 zoom 移設で解消。

## 設計上の判断と既知の残課題

- **共有 ramp の統合**: `body:not(.ls-near)` guard を scale/typography/mix 系から解除し、>=2560px の共通 logical-scale 契約を near にも適用。これにより vars/mix は space と完全同一の面積・target を実現し、QHD mix の route node 圧縮(`body.ls-space` スコープの rparams 非表示)も near に効くようになった。残した guard は near 固有 geometry のみ。
- **inspector prop 行**: `.s-body` に `overflow-y:auto`、`.prop`/`.lrow` に `min-height:max-content` を与え、QHD で prop 行が 10.7px に潰れて target を失う問題を解消(near QHD prop 6/8→8/8)。4K では `.main-edit` 4カラム grid を `1.4fr/1.05fr/1.2fr/0.9fr` に調整。
- **timeline zoom の局所化**: zoom in/out を `.uptl-hfoot` から `.uptl-ruler` の `.seg.uptl-zoom` へ移動。ruler 直下の seek 操作と同一行に収まり、leg 距離が実距離どおりに短縮された。
- **eval.mts leg 計測の修正**: クリック記録を `visRect()`(viewport クリップ後の可視中心/サイズ、`tc` フィールド)へ変更。zoom で画面外へ出た要素を DOM 座標で計ると実在しない数千 px の leg が出ていた問題を解消。leg の始点は実ポインタ座標のまま。
- **残 W**: near edit-initial の W=595k は viewer 列の aspect matte が主因。space の 143k には及ばない。これは causal-chain 単一行(topbar+viewer+curve+inspector+program を同時表示)の構造的コストで、dense/ops での優位とトレードオフ。
- **未検証**: 4K での物理可読性(実ディスプレイでの視認)は契約上未検証。probe/judge の falsification 計測は本ラウンドでも未実施(eval の ledger/targets/ops のみ)。

## 結論(正直な評価)

第2ラウンドの修正により near は監査指摘の全項目を解消した:

- waste-fill chrome 拡大を near から除去し、共通 scale 契約へ統合 → vars/mix が space と数値一致
- QHD vars 34/34・QHD edit 33/33・4K dense 49/49 を維持・回復
- ops pointer path が current/space を下回る最短を達成(4K 30,088px / QHD 20,279px、postconditions 24/24)

残る差は edit-initial/dense の W のみ(space 143k vs near 595k@4K、ただし QHD dense では near 164k vs space 237k で逆転)。**総合では space が面積効率で第一、near は操作経路最短・dense capability 同等の代替**という結論は維持するが、near の「探索レイアウト」ではなく「共通契約を満たす実装済み候補」としての地位は確立した。proof 用実画面は `shots/`(4K edit-initial space/near、4K edit-dense space/near、4K/QHD vars、QHD edit、near pv-open、FHD sanity)。
