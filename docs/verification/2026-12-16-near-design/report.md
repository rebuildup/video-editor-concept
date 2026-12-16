# #518 near レイアウト再計測レポート(2026-12-16、第3ラウンド)

`mockups/unified-production.html?layout=near` — causal-chain workbench の収束ラウンド。
監査の最新実行条件「near を単一の改修対象とし、viewport 依存の寸法拡大を廃止する(同一 UI scale で同一 CSS px、配置のみ viewport 依存)」に従い、>=2560px ramp が near に与えていた全てのサイズ拡大を撤去し、type token・control 高・timeline 行高・mixer トラック高・panel head を FHD 実測値へ固定した。

計測: `scripts/mockups/unified/space/eval.mts --layouts near` (states/) + `--ops` (ops/)。スクリーンショットは `shots/`(jsErrors=0)。ops の seek は同一目的時刻(30s)・frame 単位許容(1/24s)・scroll 込みで計測するよう eval.mts を拡張済み。

## 今ラウンドの主な変更

- **viewport 非依存 px 契約**: `body.ls-near` 配下で `--text-*` / `--control-h:24px` / `--panel-head-h:32px` / `.tbtn` 10px を FHD 値に固定。>=2560px の font/padding/行高 ramp は near に適用しない。
- **timeline**: `.uptl-head` 42px / `.uptl-lane` 34px(audio `.aud`)/ `.vacant` 26px に内容サイズ化。`main-edit` 行を `minmax(0,0.52fr) minmax(0,1fr)` へ。
- **dense fixture 拡張**: 10 トラック / 25 clips(V4 B-roll + A6 Foley 追加)。4K dense で clip 25 + curveKey 15 を同時 actionable。
- **mixer**: `.main-mix` 2 行目を >=2201px で 280px に固定(FHD 3 行 topology の実測値。以前の 230px pin は 2201–2559px base 値の誤適用だった)。
- **mix dev pane**: `.area-dev .scroll` を内容サイズ化(inline `style="flex:1"` が CSS を上書きしていたため markup から除去。非 near は `flex:1 1 0%` を CSS で復元し描画不変)。pane の余剰高は `.eqwrap`/`.cmpwrap`(U plot)へ流れる。
- **automation**: `.autolanes` 内容サイズ化、`.aulane` 92px 固定、`.ovzone` flex 吸収。
- **vars**: `.main-vars` を `900px minmax(0,1fr)` に固定、`.area-outs .ovzone` を flex 化、`.usgrouplist` の flex 吸収で 22 usage windows を QHD/4K で同時表示。
- **route pane**: `.rchain .rparams` 非表示・`.rs` 単一行 ellipsis を near 全域へ、`.rmatrix` と重複する per-card params copy を抑制。

## 面積台帳(U/J/W/X px²)

### 4K edit-initial / edit-dense(幾何は同一、dense は scroll 内に追加分)

| layout | U | J | W | targets init / dense |
| --- | --- | --- | --- | --- |
| current(凍結baseline) | 6,728,791 | 699,293 | 866,315 | 32/32 |
| space | 7,747,110 | 404,649 | **142,641** | 33/33 / 49/49 |
| near | 7,800,872 | 314,843 | 178,666 | 33/33 / **55/55** |

near の W は第2ラウンド(595k)から 70% 減。残りは viewer aspect matte と topbar residual。dense fixture 拡張により near は space より 6 target 多い 55/55 を同時 actionable にする(clip 25・curveKey 15 を含む)。

### 4K vars-initial

| layout | U | J | W | targets |
| --- | --- | --- | --- | --- |
| current | 4,341,456 | 1,538,722 | 2,414,222 | 34/34 |
| space | 6,271,635 | 1,571,203 | **451,562** | 34/34 |
| near | 5,479,312 | 1,132,651 | 1,682,437 | 34/34 |

### 4K mix-initial

| layout | W | targets |
| --- | --- | --- |
| near | 1,352,084 | 37/37 |

(dev scroll 内容サイズ化で前回計測 2,168,835 から 38% 減。残 W の主因は `.rgraph` residual 約1.10M — route pane 922×1824 に対し chain+matrix+signal+legend の内容が約560px しかなく、縦方向の構造的余白。rparams 非表示は `.rmatrix` との重複抑制であり、復活させると duplicate-display に該当する)

### QHD / FHD

| state | QHD W | FHD W | targets(QHD/FHD) |
| --- | --- | --- | --- |
| edit-initial | 135,551 | 71,146 | 33/33, 33/33 |
| edit-dense | 135,551 | 71,146 | 54/55, 39/55 |
| vars-initial | 579,359 | 71,146 | 34/34, 34/34 |
| mix-initial | 444,340 | 169,532 | 37/37, 37/37 |

edit-dense の occluded は timeline scroll window 内の clip/curveKey(QHD 1件・FHD 16件、`.uptl-rows` が viewport 高に対し fixture 行数を収めきれない構造的限界。4K では scroll 不要で 55/55)。

## 操作コスト(3 scene 合成、同一操作系列、実 client 座標 leg)

| viewport | layout | pointer path | leg 距離 | postconditions |
| --- | --- | --- | --- | --- |
| 4K | current | 34,760px | 35,877px | 24/24 |
| 4K | space | 31,611px | 32,118px | 24/24 |
| 4K | **near** | **30,945px** | **30,314px** | **24/24** |
| QHD | current | 21,466px | 21,529px | 21/24 |
| QHD | space | 21,331px | 21,135px | **23/24**(autoruler seek err=0.083s) |
| QHD | **near** | **20,346px** | **19,600px** | **24/24** |
| FHD | near | 13,893px | 14,342px | 24/24 |

**near は全 viewport で最短の操作経路かつ、計測した全 layout 中唯一 QHD でも postconditions 24/24 を達成**(space は autoruler seek が frame 許容を 1 frame 超過、current は curve-key drag と seek で 3 件失敗)。seek postcondition は `seek:ruler:same-time` / `seek:autoruler:same-time` とも hit=true・目標 30s 到達・err ≤ 1/24s を確認済み(ops/*.json の detail 参照)。

## 設計上の判断と既知の残課題

- **px 固定契約と W のトレードオフ(正直な評価)**: viewport 非依存 px 契約の下では、pane が viewport と共に大きくなる一方で内容は FHD と同じ CSS px のままなので、4K の W は構造的に増える(vars.scroll residual 約871k、mix.route.graph residual 約1.10M が主因)。space の >=2560px ramp は内容自体を拡大するため W を抑えられるが、それは監査が near に禁じた viewport 依存寸法拡大そのものである。near の W 増は契約の正直なコストであり、配置の viewport 依存化(例: route pane の 2 カラム化)でさらに削減する余地は残る。
- **dev param scroll 99px**: 内容サイズ化の結果、選択 device の param 行は約3行分が即見えで残りは scroll 内。全 target は actionable(37/37)だが、行数の多い device では scroll 操作が増える。U plot(eqwrap 1,599px)への高さ集中と引き換えの判断。
- **edit-precision の occluded 7件**: `.uptl-rows` scroll window 下の clip/curveKey で space/near 共通の fixture 限界(scrollWindows 記録あり)。
- **未検証**: 4K 物理可読性、probe/judge falsification 計測は本ラウンドでも未実施。

## 結論

near を単一改修対象とした収束ラウンドで、監査の実行条件を全て実装・計測した:

- viewport 依存の寸法拡大を全廃止し、同一 CSS px 契約を >=2201px 全域で成立させた
- dense fixture を 10 lanes/25 clips へ拡張し、4K dense 55/55・QHD vars 34/34・mix 37/37 を同時 actionable に
- ops pointer path が current/space を下回る最短を維持・更新(4K 30,945px / QHD 20,346px / FHD 13,893px)
- postconditions は near のみ全 viewport 24/24(space QHD 23/24、current QHD 21/24 に対し)

残る W 差(vars/mix の 4K residual)は px 固定契約の構造的帰結であり、次の削減候補(route pane の内部 2 カラム化、vars editor の列分割)を上記に記録した。証拠画面は `shots/`、全状態 JSON は `states/`、操作証跡は `ops/`。
