# #518 near 第4ラウンド — 先行 proof(現行 93680b7 の実測)

監査の先行 proof 要求に対応: 4K の原寸 PNG と構成領域・必要寸法・余剰寸法の実測を、全数 eval に先立って記録する。PNG は `shots/`(93680b7 時点の再撮影、jsErrors=0)。寸法は Playwright `getBoundingClientRect` の実測値。

## 4K edit-initial(`shots/edit-initial-4k-near.png`)

| 領域 | rect | 面積 px² | 判定 |
| --- | --- | --- | --- |
| topbar | 3840×56 | 215,040 | J chrome |
| row1 panes(comp/curve/insp/program) | 3840×720 | 2,764,800 | U/J(16:9 viewer + curve + props) |
| `.uptl-ruler` | 3840×35 | 134,400 | U seek 面 |
| `.uptl-heads` | 230×1348 | 310,090 | **大部分が余剰**(後述) |
| `.uptl-rows` | 3610×1348 | 4,867,070 | **U 認定を棄却対象** |
| `.uptl-hfoot` | 229×29 | 6,641 | J |

`.uptl-rows` 内訳: 6 lanes(V1/V2 clip 42px、V3 vacant 26px、A1/A2 aud 34px、A4 vacant 26px)の実コンテンツは y=812→1016 の **204px**。残り y=1016→2160 の **約1,144px × 3,610px ≈ 413万 px² が最終 lane 以降の空白**。HTML コメントの「declared lane surface」「scroll room」は存在理由の証明ではない。

必要寸法の根拠: lane 高は制作に必要な行高(clip 名・trim・key が読める 26–42px)として既に固定済み。add/drop に必要な領域は「トラック追加 drop target 1 行 ≈30px」のみ。ruler 35 + heads/rows 204 + add 30 + foot 29 ≈ **timeline 必要高 ≈300px**(dense は 10 lanes で content 364px → ≈460px)。現行 1,384px に対し **約1,080–1,120px × 3,840px ≈ 415–430万 px² が回収可能余剰**。

## 4K edit-dense(`shots/edit-dense-4k-near.png`)

同構造。10 lanes の content は rows 上端から **364px**(実測)。blank は y≈1176→2160 の約984px ≈ **378万 px²**。必要高 ≈460px。

## 4K mix-initial(`shots/mix-4k-near.png`)

| 領域 | rect | 面積 px² | 判定 |
| --- | --- | --- | --- |
| `.area-route` | 922×1824 | 1,680,987 | pane の約2/3が余剰 |
| `.rgraph` 内 content(rchain 244 + rmatrix 218 + rsignal 58 + legend) | ~905×570 | ~516,000 | U/J 実コンテンツ |
| `.rgraph` residual | 905×1211 | **1,095,463** | 既知 W(監査済) |
| `.area-dev .eqwrap` | 1228×1599 | **1,963,247** | U 認定は過大 — EQ plot が pane 余剰を全吸収 |
| `.area-dev .scroll`(params) | 1228×99 | 121,552 | **過小** — param 行 ~3 行のみ、残り scroll 強制 |
| `.alwrap > .ovzone` | 1690×1194 | **2,017,948** | J 認定は過大 — overview 6 行が flex:1 で各 ~199px に引き伸ばし |
| `.autolanes`(5×92) | 1690×460 | 777,220 | U 妥当 |
| `.mixer` | 3840×279 | 1,071,360 | U/J fader 帯 |

必要寸法の根拠: route の chain+matrix+signal+legend ≈570px が実コンテンツ。dev は param 実効値+関連 automation の近接表示が目的 — params に実作業高さ ~300px、EQ/COMP plot は精度面として ~340px が必要寸法(1,599px は不要)。auto の overview は 1 行 ~28px × 6 = ~170px が必要(overviewRowsHTML の auc-row を flex:none 化)。

## 4K vars-initial(`shots/vars-initial-4k-near.png`)

| 領域 | rect | 面積 px² | 判定 |
| --- | --- | --- | --- |
| `.area-vars` | 900×2104 | 1,893,600 | content ~1,160px、余剰 ~950px |
| `.scroll` residual(usage 以降) | 899×969 | **871,131** | 既知 W — uselane 22 行 ~600px の後に ~950px の空白 |
| `.area-outs` | 2940×2074 | 6,097,560 | 3 preview が巨大 |
| outcell:0 wrap | 1719×869 | 1,493,372 | 16:9 frame + matte |
| outcell:1 wrap | 1220×1866 | 2,275,616 | 同上(縦長 cell が frame を引き伸ばし) |
| outcell:2 wrap | 1719×891 | 1,531,201 | 同上 |
| preview 合計(frame+matte) | | **~5.3M(画面の ~64%)** | 監査値 4.63M(55.77%)と整合 |

必要寸法の根拠: vars editor の content(vrows 4 + binds 6 + usage 22 + overrides + onscreen)≈1,160px。3 出力は「同時識別・比較」が目的 — 比較に必要な寸法は各 ~360px 高のサムネイル+ovzone ~90px+meta ≈ **450px/セル**で十分。詳細確認は必要時展開(既存の展開 affordance を利用)。現行 ~2,074px に対し **約1,600px × 2,940px ≈ 470万 px² が回収可能余剰**。

## 設計方針(必要寸法先行)

1. **作業面を内容サイズに**: `.uptl-rows`/heads、`.rgraph`、`.eqwrap`、`.cmpwrap`、`.area-dev .scroll`、`.autolanes`/`.ovzone`、`.area-vars .scroll`、`.area-outs` を全て内容サイズ化し、余剰高を既存 pane に配分しない。
2. **`.upapp` を内容高さ化**: near では `height:100vh` をやめ、scene+topbar+dock の内容高のみ占有。画面下端の残りはアプリ外の自由領域(他作業へ回収可能)とする。
3. **`.wsdock` workspace dock**: scene 下端に実在する縮小・再配置可能な workspace。collapsed = 40px の操作 strip、expanded = scene 別の実コンテンツ(edit: 派生 sequence lanes、mix: 全 device automation context、vars: propagation instances)。>=3000px では自動展開(配置の viewport 依存は許可、内容 px は同一)。
4. **Mix の近接化**: grid を route|dev|auto の順に並べ替え、node→device→automation の leg を短縮。
5. **4K dense の能力実証**: timeline が内容高でも 10 lanes/25 clips が scroll なしで同時可視であることを維持。

## 維持する受入要素

usage 22/22(QHD も)、dense 55/55(同一 fixture)、既存制作機能、出力比較、必要時展開、同一制作目標の postconditions、30s 同一 seek(frame 許容・実 scroll 込み)。
