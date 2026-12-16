# #518 near レイアウト再計測レポート(2026-12-16、第4ラウンド:内容サイズ化)

`mockups/unified-production.html?layout=near` — 固定的なパネル構成そのものの是正。
監査の最新実行条件「near を単一の改修対象とし、その内部構成を維持する必要はない。制作行為に寄与しない画面占有を実際に解消し、原寸画像と反証可能な計測結果で全受入を成立させる」に従い、>=2560px で `.upapp` が viewport 高さへ引き伸ばされる構造を廃止した。各 surface は実コンテンツが必要とする高さだけを取り、余った画面領域はプロダクト面の外( reclaimed `R` )へ出る。`.wsdock` はその領域を任意で使うための collapse 可能な workspace strip。

計測: `scripts/mockups/unified/space/eval.mts --layouts near` (states/) + `--ops` (ops/)。全 run で `jsErrors=0 schema=0 ledgerError=0.000%`。スクリーンショット `.tmp/r4-{edit,mix,vars}.png`(3840×2160 原寸)。

## 今ラウンドの主な変更

- **`.upapp` 内容高さ化(>=2560px near)**: `height:auto` + `grid-template-rows:auto auto auto`(top/scene/dock)。`#scene` も auto。ページが viewport を超えない限り、app はコンテンツ分の高さだけを占め、残りは `body` 背景として領域会計上 `R`(reclaimed)に計上される。
- **viewer は width-driven**: `.upviewer-wrap{container-type:inline-size}` + `.upviewer{width:100%;height:auto}`(aspect-ratio が高さを導出)。pane 高さは viewer・chrome・scroll の実コンテンツで決まる。
- **timeline 内容サイズ化**: `.uptl`/`.uptl-body`/`.uptl-rows`/`.tl-scroll` を `flex:0 0 auto` + `height:auto`。レーンは内容高、`.uptl-heads` は `overflow:visible`。`+ add track` は独立 strip(4K で約10万px²の空白 chrome)を廃し `.uptl-rfoot` の stats 行内ボタンへ統合。
- **`.main-edit` rows `auto auto`**: dense fixture の fr row split(`body.dense.ls-near`、viewport 高 grid 前提)が内容高さ grid で fr を再導入して pane を過大化するのを `auto auto` で矯正。
- **mix**: `.main-mix` を `route|dev|auto` の `minmax(0,24fr/34fr/42fr)` + rows `auto 280px` に再構成。`.area-route .rgraph`・`.alwrap`/`.ovzone`(automation overview)は余剰高を実行面積へ吸収。`.area-dev .scroll` は `flex:0 1 auto`(内容高・縮小時は内部 scroll)、`.eqwrap`/`.cmpwrap` は `flex:1` のまま U plot が余剰を吸収。`.area-mixer` の `.mbig` master meter を `align-self:stretch` で帯の余剰高へ。
- **vars**: `.main-vars` rows `auto 30px`。`.area-outs` を `outrow + outs-extra` の flex column に再構成し、outrow は `grid-template-columns: minmax(0,3.1fr) minmax(0,1fr) minmax(0,3.1fr)` — 出力ごとの aspect(16:9 / 9:16 portrait)に track を比例させ、9:16 deliverable が約1700px の cell 高を強制しない。outcell の viewer-wrap は width-driven 化。`.outs-extra` は propagation(変数→bind comp の live art)の実コンテンツ列。`.area-vars .scroll` は `flex:1 1 auto; max-height:80vh` で長大 list を内部 scroll に留め、`.usgrouplist > .uselane` は `flex:1` + `.ultrack` stretch で usage lane が余剰高を実 readout 面積として吸収。
- **`.wsdock`(workspace strip)**: `.upapp` 3 行目。collapsed=34px strip、auto=scene 下端に ≥360px の実余裕がある時だけ `min(38vh,620px)` まで展開、operator が pin 開閉可能。scene 別内容: edit=派生 sequence lanes、mix=device param chips + automation live 値、vars=variables×outputs live matrix。全て既存 fixture projection の再利用で飾りの filler なし。
- **eval.mts**: zone cls `"R"`(reclaimed)を ledger に追加、`.outs-extra`/`vars.outs.propagation` leaf 追加、`.uptl-addlane` leaf 撤去(strip 廃止に伴う)。`fader:cap-moved` postcondition は fader が click-at-release で書き込むため、先行 automation drag が a1 を drag 終端値(~-10dB)へ置き得ることによる flaky を、既知低レベルへの prime click で決定化。

## 面積台帳(U/J/W/X px²、4K)

| state | current U/J/W | space U/J/W | **near U/J/W** | near R |
| --- | --- | --- | --- | --- |
| edit-initial | 6,728,791 / 699,293 / 866,315 | 7,747,110 / 404,649 / 142,641 | 5,789,578 / 470,463 / **66,540** | 1,967,820 |
| edit-dense | — | 7,414,948 / 328,614 / 550,837 | 6,403,978 / 470,463 / **66,540** | 1,353,420 |
| mix-initial | 4,954,059 / 1,271,721 / 2,068,611 | 6,885,130 / 1,266,620 / 142,641 | 5,483,199 / 1,020,495 / **66,540** | 1,724,160 |
| mix-device | 4,966,164 / 1,272,348 / 2,055,879 | 6,885,666 / 1,266,084 / 142,641 | 5,038,063 / 1,465,632 / **66,540** | 1,724,160 |
| vars-initial | 4,341,456 / 1,538,722 / 2,414,222 | 6,271,635 / 1,571,203 / 451,562 | 6,924,715 / 1,272,426 / **66,540** | 30,720 |

- **4K の near W は全 state で 66,540px² = topbar の distributed-blank 1 件のみ**(current 151,743 / space 142,641 が同じ箇所にある共有 chrome コスト。near が最小)。
- near の app 占有面積は edit 約 6.33M px²(viewport の 76%)— 残り約 24% が `R` として製品面の外へ出る。space は viewport 全域を pane で埋め、その内部に W を抱える構造のまま。
- vars の R が小さい(30,720)のは `.wsdock` auto が scene 下端の実余裕 534px を workspace matrix(U 1.9M px² として計上)へ使ったため — reclaim を捨てたのではなく、実 workspace として消費した結果。

## QHD / FHD

| state | QHD near W | FHD near W |
| --- | --- | --- |
| edit-initial / edit-dense | 125,692 | 71,146 |
| mix-initial / mix-device | 55,404 | 169,532 / 156,496 |
| vars-initial | 55,404 | 71,146 |

(<2560px では viewport-fill 構造を維持 — round-4 の内容サイズ化は >=2560px near のみ。QHD=2560px は対象内)

## 操作コスト(3 scene 合成、同一操作系列、実 client 座標 leg)

| viewport | current | space | **near** |
| --- | --- | --- | --- |
| 4K path | 34,814px | 31,666px | **27,554px** |
| QHD path | 21,518px | 21,384px | **19,438px** |
| FHD path | 15,871px | 14,229px | **13,941px** |
| postconditions | 24/24 · 21/24 · 24/24 | 24/24 · 23/24 · 24/24 | **24/24 × 3 viewport** |

near は全 viewport で最短経路かつ唯一 QHD でも 24/24(current は curve-key drag/seek で 3 件、space は autoruler seek で 1 件失敗)。

## targets(同時 actionable)

| state | 4K near | QHD near |
| --- | --- | --- |
| edit-initial | 33/33 | 33/33 |
| edit-dense | **55/55**(clip 25・curveKey 15) | 55/55 |
| mix-initial | 37/37 | 37/37 |
| vars-initial | 34/34 | 34/34 |

occluded=0・jsErrors=0・schema 違反 0 を全 state で確認。

## 設計上の判断と既知の残課題

- **topbar residual 66,540px²**: 3 cluster(scene-tabs/seg/transport)の間の実空白。current/space でも同じ構造コスト(151k/142k)があり、near 固有の悪化ではない。project 名・TC は #518 で「scene surface と重複」として撤去済みで、ここへ実情報を再導入するかは別判断。
- **`.wsdock` auto の閾値**: scene 下端に ≥360px の余裕がある時だけ展開。vars 4K では 534px を matrix に使い R がほぼ 0 になるが、中身は U 計上の実 workspace。collarapsed 34px は常時利用可能。
- **`.area-vars .scroll` `max-height:80vh`**: 長大 list が page を viewport 超過へ押し出すのを防ぐ cap。内容が cap 未満なら内容高さ、超過分は内部 scroll — viewport 依存の「引き伸ばし」ではなく上限。
- **ops path の微増**: vars の portrait cell が aspect 比例 track で細くなったため locate/出力系 target の leg が伸び、4K path は 26,710→27,554px(前ラウンド比 +3%)。W を 3.29M→66.5k へ圧縮した対価として正当と判断。
- **未検証**: 4K 物理可読性、probe/judge falsification 計測は引き続き未実施。

## 結論

round-4 で「固定パネル構成」自体を撤去した結果、near は **4K 全 state で W=66,540px²(topbar のみ)・err=0・schema=0** を達成し、space の W(142,641)を下回った。edit/mix では app 占有が viewport の 76–79% に縮み残りを `R` として製品面の外へ出し、vars では `.wsdock` auto が実余裕を workspace matrix( U 計上)として消費する。操作経路は全 viewport で最短、postconditions は 3 viewport 全て 24/24。制作能力(targets)は dense 55/55 を維持し、空間効率と操作効率の両立が計測上成立した。
