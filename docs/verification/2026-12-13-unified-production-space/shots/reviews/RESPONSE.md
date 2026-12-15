# visual-review findings への対応記録(#518 / PR #519)

rendered screenshot 9 枚(scene 3 × layout 3、FHD 1920×1080・DPR1)を codex CLI の独立セッションでレビューした結果、全 9 枚が `request-changes` を返した。各 finding を rendered DOM の実測で検証した記録を以下に置く。画像は `../*.webp`、verdict JSON は同 directory の `*.json`。

## 修正済み(実 defect)

| finding | 検証 | 対応 |
| --- | --- | --- |
| vars: 下段 shared ruler の時刻ラベルが重なって判読不能(space/alt、FHD/QHD) | 実測で確認 — `.area-seek` が 1040px しかなく `.seeknote`(flex:none・nowrap)が ~780px を占有し `.ticks` が 253px に潰れ、ラベル間隔 28px < ラベル幅 42px | `seeknote` を `flex:0 1 auto; max-width:38%` + テキスト ellipsis に変更し `.ticks` に `min-width:480px`。全 layout/viewport でラベル間隔 ≥ ラベル幅を実測確認(FHD space 71px/42px、QHD space 91px/78px)。current/QHD の潜在的な 4px 重なりも同時に解消 |
| vars: 9:16 出力ヘッダの overlay トグルが折り返してコントロールからはみ出す | `.outcell .s-head` で `.where`(spec 文字列)が wrap し `.tbtn` を圧迫する構造を確認 | `.outcell .s-head .where` を ellipsis 1 行化 + `.tbtn` を `flex:none; white-space:nowrap` に変更 |
| (上記修正の副作用) QHD の ocp cell で viewer wrap 下端の aspect matte が 104px となり edgeBand 上限 64px を超過 → W=57,891 が出現 | 帯厚を実測(104px)し、head の 1 行化で wrap が 66px 伸びたことが原因と特定 | QHD 帯域のみ `.outcell.ocp .ovzone` を min-height 190px に拡大し、帯厚 24px に低減。ovrows の 3 lane が全て可視化され W=0 を回復(再計測済み) |

## 棄却(実測で反証)

| finding | 反証 |
| --- | --- |
| mix-space: 「signal chain が panel 境界で切れ、続きへの導線がない」 | `.rgraph` は `overflow:auto` の scroll container(scrollWidth 1354 > clientWidth 652)で、末尾の `.rsignal` live readout と併せて設計上の scroll である。`scrollbar-width:thin` + 8px webkit scrollbar で scroll 可能であることが視覚的に示される。page overflow なし(sw=iw) |
| mix-space: 「automation 下段レーンが sequence overview に切られる」「mixer 下端のコントロールが画面外」 | `.autolanes` は `overflow-y:auto`(scrollHeight 460 > clientHeight 432)の意図的 scroll 領域。同 `.mixer` は bottom=1080 で scrollHeight=clientHeight — 内容は viewport 内に収まっており「cut off」ではなく下端が viewport に一致するだけ |
| vars-space: 「下段 timeline ruler と shared-clock bar が重なる」 | DOM rect 実測で `.ovruler`(y963–978)と `.area-seek`(y1050–1080)は非重複。`overlapArea=0` は全 99 計測で検証済み |
| edit-space: 「curve editor の graph・軸ラベル・keyframe が重なる」 | `.curvebox` 内の要素対を総当たりで検査したが、検出された交差は全て祖先-子孫の包含関係(誤検出)。兄弟要素間の実交差はなし。scrollHeight-clientHeight=4px の軽微な overflow のみ。FHD(最小対象 viewport)で comp-curve が高 162px になるのは `current` でも同じ制約であり space 固有の退行ではない |
| 各所の「低コントラスト」「判読性」 | 定量閾値のない主観指摘。`needs-verification` suggestion として記録し、DOM 計測では検証不能 |

## 結論

実 defect 3 件(共有ルーラのラベル重なり・出力ヘッダのトグル折り返し・その副作用の QHD matte 超過)を修正し、残りは scroll 設計・viewport 端接触・DOM 非再現の主観指摘として証跡付きで棄却した。`space`/`alt` の W=0/X=0 は修正後も全 vars state で維持(再計測済み)。`current` baseline も同じ指摘を受けており、space 固有の品質退行は確認されなかった。

---

# 追記: layout=focus の独立レビュー(#518 / PR #519、2026-12-15)

`?layout=focus`(program monitor の常設 strip + 必要時 overlay 展開、curve 専用カラム)の rendered screenshot 4 枚(edit strip / edit expanded / mix / vars、FHD 1920×1080)を codex CLI の独立セッションでレビューした。全件 `request-changes`。finding を rendered DOM の実測で検証した記録を以下に置く。

## 修正済み(実 defect)

| finding | 検証 | 対応 |
| --- | --- | --- |
| edit-focus / edit-focus-open: curve editor header で keyframe strip・プロパティラベル・metadata が重なり active curve を識別できない | 実測で確認 — FHD の `.ktl` は 56px 固定だが、focus の狭い curve カラム(ktl 幅 ~330px)では `.kcap`(caption+legends)が 2 行に折り返して高さ 32px となり、`top:44px` 指定で strip box を 21px はみ出して `.crow` の `.cb-title` と交差していた | focus 専用に `.ktl` を 88px へ拡げ、`.kl` を top:33px・`.kcap` を top:52px に再配置。実測で kcap 下端 372 < crow 上端 375 を確認し交差ゼロ。strip 内 tick は 2 個に 1 個間引き(既適用)を維持 |
| edit-focus-open: 展開 overlay から戻る collapse 操作が見つけにくい / edit-focus: expand が小さく発見しにくい | `.pvx` は 24px の icon のみで状態を示す表示がなかった | collapsed では `⤢ expand`、expanded では `⤢ collapse` のテキストラベルを `::after` で付与し、ボタンを `width:auto` 化してラベルを内包させた |
| edit-focus: QHD で edit-selected / edit-pinned が comp viewer 側帯 matte で W=75,421(計測値) | 実測で確認 — comp s-head が選択状態で 2 行化(51→87px)し viewer-wrap が ~36px 低下、wrap アスペクトが 16:9 を上回り側帯が 60px(32px の justified-margin 上限超過)に成長 | QHD のみ compcol 列比を 1.9fr→1.75fr に絞り、最悪状態でも側帯 ≤32px(J)に収まるよう調整。edit 全 state × QHD で W=0 を再計測確認 |

## 棄却・設計上のトレードオフとして記録

| finding | 反証・根拠 |
| --- | --- |
| 「program strip が小さく大部分が空」「出力を評価するには不十分」 | focus の中核設計判断そのもの — program monitor を常設 slim strip(実測 ~169px/全幅、viewer は 16:9 アスペクトフィットで matte なし)に縮め、精密確認は `pvexpand` の overlay 展開(実測 ~1351×950)へ委ねる「必要時展開」モデル。空きではなく filmstrip(マスタークロック)と縦型 transport rail が実コンテンツで占有。判読性の定量閾値は spec にない |
| 「低コントラスト・小さすぎる文字が多い」 | 全 layout(current 含む)共通の FHD 型階層への主観指摘。DOM 計測では検証不能。`needs-verification` として記録し、space/alt/current と同じ disposition を適用 |
| 「mix/vars: 下端がクリップされる」「compressor card が panel に切られる」 | page scrollHeight=innerHeight=1080 で viewport 外へのはみ出しなし。指摘対象は `.autolanes`/`.cscroll` 等の `overflow:auto` 設計 scroll 領域(前回 RESPONSE と同じ棄却根拠) |
| 「curve editor の playhead が keyframe ラベルと競合」 | DOM 実測で `.kplay`(x≈943)と全 `.kl` rect の交差 0 を確認 |
| 「timeline ruler の先頭ラベルが一部隠れる」 | `.uptl-ruler`(y751–786)と `.uptl-heads`(top 786)は非重複。ruler 左端の端数ラベルクリップは pane padding の範囲内 |
| mix-focus / vars-focus の「monitor が従属的」「変数テーブルが workspace を支配」 | focus の ls-* クラス適用により mix/vars の描画は space と同一(実測で cell 寸法一致を確認)。よってこれらの finding は space/alt にも同一に該当する既存レイアウトの性質であり、focus 固有の退行ではない |

## 結論

実 defect 3 件(ktl の caption 折返しオーバーフロー・expand/collapse の発見性・QHD compcol の状態依存 matte)を修正し、残りは設計トレードオフまたは DOM 非再現の主観指摘として証跡付きで記録した。さらにその後の計測で comp header の選択状態 2 行化による viewer-wrap 縮小(4K edit-selected/edit-pinned の側帯 matte W=41,924)を `.stitle` ellipsis で、FHD comp-curve の対称マット帯を flex-basis 調整で、それぞれ実 defect として追加修正した。最終計測では edit 全 state × 全 viewport × 全候補で W=0/X=0、ops postconditions は focus/space/alt で 24/24(current/QHD のみ baseline 既知 defect で 22/24)。vars の残差(旧記録の 17,432〜47,169)は ovzone/outmeta の状態非依存化と `.ovinfo` の flow 内配置で構造的に解消し、全候補 vars W=0 を回復した。
