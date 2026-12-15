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
