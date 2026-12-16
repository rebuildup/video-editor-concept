# #518 near レイアウト計測レポート(2026-12-16)

`mockups/unified-production.html?layout=near` — causal-chain workbench 候補の計測記録。
`space`/`alt`/`focus` に続く第4候補として、edit 作業面を `comp viewer | curve | inspector | program` の単一 near 行に再構成し、timeline に高さの主 share を割いた構成。type scale は FHD 論理(>=2560px の密度 bump を edit/mix では中和、vars のみ ramp を維持)。

計測: `scripts/mockups/unified/space/eval.mts`(states/) + `ops`(ops/)。スクリーンショットは `shots/`。全て `jsErrors=0 schema=0`。

## 面積台帳(U/J/W/X px²)

### 4K edit-initial / edit-dense(幾何は同一)

| layout | U | J | W | W率 | actionable targets |
| --- | --- | --- | --- | --- | --- |
| current(凍結baseline) | 6,728,791 | 699,293 | 866,315 | 12.9% | 32/32 |
| space | 7,747,110 | 404,649 | 142,641 | 1.8% | 33/33 init, **48/49 dense(1 occluded)** |
| near | 7,483,577 | 285,378 | 525,412 | 7.0% | 33/33 init, **49/49 dense(0 occluded)** |

near の W 内訳: comp viewer-wrap matte ~206k + program viewer-wrap matte ~187k + topbar residual ~178k。4カラム化で viewer 列が細くなり 16:9 frame との aspect 差が帯状 matte として残る。space の積層構成より W は悪いが、dense 状態で唯一全ターゲットを同時 actionable にする。

### 4K vars-initial

| layout | U | J | W | W率 | targets |
| --- | --- | --- | --- | --- | --- |
| current | 4,341,456 | 1,538,722 | 2,414,222 | 35.7% | 34/34 |
| space | 6,266,796 | 1,576,042 | 451,562 | 6.7% | 34/34 |
| near | 6,236,253 | 1,570,560 | 487,587 | 7.3% | 34/34 |

### QHD edit-initial

| layout | U | J | W | targets |
| --- | --- | --- | --- | --- |
| current | 2,904,791 | 520,125 | 261,444 | **20/32 actionable(12 occluded)** |
| space | 3,427,368 | 188,072 | 70,961 | 33/33 |
| near | 3,309,732 | 197,658 | 178,949 | 33/33 |

### QHD vars-initial

| layout | U | J | W | targets |
| --- | --- | --- | --- | --- |
| current | 1,682,491 | 1,058,369 | 945,540 | 34/34 |
| space | 2,408,322 | 1,207,117 | 70,961 | 34/34 |
| near | 2,381,724 | 1,197,690 | 106,986 | 34/34 |

## 操作コスト(3 scene 合成、同一操作系列)

| viewport | layout | pointer path | ops | postconditions |
| --- | --- | --- | --- | --- |
| 4K | current | 36,062px | click17 drag5 scroll3 key1 | 24/24 |
| 4K | space | 40,354px | 同上 | 24/24 |
| 4K | near | ~39,501px | 同上 | 24/24 |
| QHD | current | 22,429px | 同上 | 22/24(curve-key-drag 既知 baseline 欠陥) |
| QHD | space | 26,764px | 同上 | 24/24 |
| QHD | near | ~26,310px | 同上 | 24/24 |

pointer path は current が最短だが、canvas 面積が大きいことに起因する見かけ上の短さ。postconditions は near/space が全シーンで baseline の既知欠陥を解消。

## 設計上の判断と既知の残課題

- **vars の密度 ramp**: `body.ls-near` の小 scale リセットは `ui.css` の `body{line-height:var(--text-xs-lh)}` 経由で全行の継承 leading を 16px に潰し、vars editor の余剰高が usage list 内部の blank として 1.7M px² 残った。`.main-vars` スコープで bump token + `font-size`/`line-height` を復元して解消(W 1.72M→488k)。vars はフォーム的 surface なので ramp 維持が正しい判断と判断した。
- **`.area-outs` grid areas**: 共有の `"m p"/"l p"` areas 規則が `body:not(.ls-near)` スコープのため near では未定義化し、portrait cell が潰れていた。near 側で areas を再宣言して修復。
- **残 W**: edit の viewer matte(計 ~393k)は列幅と 16:9 frame aspect の構造的差。さらなる改善には program 列の更なる幅確保か chrome の縮小が必要で、inspector/curve の simultaneous target 数とのトレードオフ。
- **未検証**: 4K での物理可読性(実ディスプレイでの視認)は契約上未検証。probe/judge の falsification 計測は本ラウンドでは未実施(eval の ledger/targets/ops のみ)。

## 結論(正直な評価)

near は `current` baseline に対して全面で大幅改善(U増・W激減・QHD occlusion 解消・dense 49/49)を示すが、**総合では space が依然優位**(edit W 143k vs 525k、vars W 同等)。near の固有価値は dense 編集での唯一の全ターゲット同時 actionable と、causal-chain 単一行 topology + `pv-open` 展開。採用候補としては space を第一、near を dense-workload 向けの代替として併記するのが正直な結論。
