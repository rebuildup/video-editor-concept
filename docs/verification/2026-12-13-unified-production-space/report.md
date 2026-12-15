# 制作空間の無駄領域 — before/after 定量比較(#518)

測定仕様・判定契約の正本は [records/space-efficiency.md](../../concept/unified-production/records/space-efficiency.md)。本書は同一 fixture・同一 state・同一 viewport における `current`(探索履歴 baseline、`?layout=current`)と 2 つの是正候補 `space`(既定)・`alt`(別 topology)の対応比較と、採用根拠・未検証事項の記録である。

## 測定条件

- 対象: `mockups/unified-production.html`(manifest.json の `artifactCommit` 参照)
- 手段: `scripts/mockups/unified/spaceEval.mts` + `spaceMeasure.mjs`(Playwright + rendered DOM `getBoundingClientRect` + `elementsFromPoint` による同時可視ターゲット計数)
- state: 10 state(edit 4 / mix 3 / vars 3)× viewport 3(4K 3840×2160・QHD 2560×1440・FHD 1920×1080、いずれも DPR1)× layout 3 = 90 計測
- 台帳: `A = U + J + W + X`、領域 ID ごとに purpose/task/target/function/minimumBasis/counterfactual/evidence を保持。schema 相当検証は `schemaViolations`、全 90 件で 0 件
- 負例: `--self-test`(合成 DOM で W 検出・台帳一致)と `--neg-test` 6 件(hidden DOM・巨大空箱・領域重複・未宣言 surface・用途未検証 residual・clip 遮蔽)を全て PASS
- `alt` は `space` の chrome 圧縮・viewer chrome dock・scroll 配分を共有し、pane topology のみを変更する(inspector 全高 rail / automation 全幅 band / vars 全幅 seek)。「既存 topology を前提にしない」候補比較の要件に対応する

## 面積台帳(10 state の合計)

| viewport | layout | U | J | W | X | 台帳誤差 max |
| --- | --- | --- | --- | --- | --- | --- |
| 4K | current | 56.75M | 16.86M | **9.333M** | 0 | 0.000% |
| 4K | space | 60.62M | 22.32M | **0** | 0 | 0.009% |
| 4K | alt | 57.64M | 25.30M | **0** | 0 | 0.010% |
| QHD | current | 24.00M | 10.23M | **2.632M** | 0 | 0.001% |
| QHD | space | 25.86M | 10.99M | **0** | 0 | 0.020% |
| QHD | alt | 24.22M | 12.63M | **0** | 0 | 0.020% |
| FHD | current | 13.46M | 5.56M | **1.714M** | 0 | 0.000% |
| FHD | space | 13.53M | 7.21M | **0** | 0 | 0.001% |
| FHD | alt | 11.99M | 8.74M | **0** | 0 | 0.001% |

`current` の W は scene 別に vars editor scroll の trailing void(最大単一領域 1.22M px²/4K)、vars 出力列の viewer matte band(1 件あたり約 100–200k px²)、edit viewer 周囲、inspector body の末尾 void に集中していた。state 別最大 W は vars-located/4K の 2.096M px²。座標付き分類は `states/*.json` の zones と `masks/` を参照。

`alt` も全計測で W=0/X=0 を達成した — topology を変えても同じ是正手法(chrome dock・scroll 配分・frame aspect への列配分)で無駄を回収できることを確認した。ただし U は全 viewport で `space` を下回る(4K −2.98M、QHD −1.64M、FHD −1.54M)一方 J が増え、inspector 全高化と timeline 狭幅化が有効面積を食っている。

## 是正内容(space 構成)

- topbar 56px / status 36px の compact chrome(現行は約 2 倍高で chromeResidual が W 判定)
- program の filmstrip + transport を viewer wrap 内へ dock(`.upv-stack`/`.upv-main`)、viewer を wrap 高さいっぱいに拡大し matte band を消去
- edit 3 列の幅を viewport 別に再配分(4K `4.8/3/2.2fr`、QHD `4.2/2.5/3.3fr`、FHD `3.3/2.9/3.4fr`)し、comp-curve と inspector の scroll を `space-between` で充填
- vars 出力列を frame aspect に合わせて再配分(16:9 cell ≈ wrap 高 × 16/9、9:16 cell は縦長列を維持)。吸収した面積は vars editor 列へ移し、`.ovzone` を 80–110px に短縮
- QHD では 300px keyframe list(`.kf4k`)を 240px へ縮小し `--kflw` を追随(4K の 300px は維持)
- FHD では comp-curve の flex-basis を 32% に下げ、comp frame を width-limited 化して側面 band を sub-control サイズへ

`alt` は上記に加えて `.main-edit` の inspector を全高 rail 化(timeline は program+compcol の 2 列分)、`.main-mix` を route|dev 上段・automation 全幅中段・mixer 下段の 3 段構成、`.main-vars` の shared seek ruler を全幅下段へ変更した。

## 操作コスト(同一 task 列、36 click / 2 key / scene 切替 6 / drag 0 / scroll 0 で全 layout 一致)

| viewport | current path | space path | alt path | space−current | alt−space |
| --- | --- | --- | --- | --- | --- |
| 4K | 25,744px | 26,726px | 27,476px | +982px (+3.8%) | +750px (+2.8%) |
| QHD | 15,884px | 16,233px | 17,608px | +349px (+2.2%) | +1,375px (+8.5%) |
| FHD | 11,122px | 11,773px | 13,669px | +651px (+5.9%) | +1,896px (+16.1%) |

Fitts mean ID: 4K current 0.376 → space 0.399 → alt 0.449、QHD 0.337 → 0.360 → 0.338、FHD 0.421 → 0.300 → 0.299。

leg 別の距離差は両候補とも散在的で、最大の単一増分は `SPAN.nm`(clip 名)の +52px×2 件のみ。click/key/drag/scroll/scene 切替回数は全条件一致し、操作列の到達性・回数は退行していない。pointer path は中心点近似の代理指標であり、視線・首の実測ではない(仕様どおり)。

`alt` は topology 変更で複数 target の中心座標が大きく移動し、全 viewport で `space` より path が長い — 特に FHD で +16%。面積・操作コストの両面で `space` が優位なため採用候補は `space` とする。

## 制作能力の比較(同時可視・操作可能ターゲット数)

各 state で「中心点が hit-test 可能(可視・非遮蔽・非 clip 外)な actionable 要素」の数を計測した。clip / layer row / routing node / 変数 row / binding row / locate / fader / key diamond / keyframe list / prop / outcell / curve key / automation dot が対象。

| state | 4K space | QHD space | FHD space | 4K current | QHD current | FHD current |
| --- | --- | --- | --- | --- | --- | --- |
| edit-initial | 32 | 28 | 23 | 32 | 20 | 21 |
| edit-selected | 19 | 18 | 14 | 19 | 16 | 14 |
| edit-precision | 24 | 20 | 20 | 24 | 16 | 18 |
| edit-pinned | 32 | 28 | 23 | 32 | 20 | 21 |
| mix-initial | 37 | 28 | 35 | 37 | 28 | 35 |
| mix-device | 25 | 25 | 25 | 25 | 25 | 25 |
| mix-fader | 38 | 29 | 36 | 38 | 29 | 36 |
| vars-initial | 34 | 34 | 34 | 34 | 34 | 34 |
| vars-edited | 34 | 34 | 34 | 34 | 34 | 34 |
| vars-located | 32 | 32 | 32 | 32 | 32 | 32 |

- `space` は `current` の可視ターゲット数を全 state・全 viewport で維持または増加させた(QHD の edit 系で +4〜8)。能力の削減は `.kf4k` の QHD 幅 300→240px のみで、機能自体は維持される
- U(有効制作面積)は `space` で全 viewport 増加: 4K +3.87M(+6.8%)、QHD +1.86M(+7.7%)、FHD +0.07M(+0.5%)。回収面積は viewer 拡大・editor への再配分・chrome 圧縮へ振り向けられ、空白のまま残っていない
- J(必要余白)の増分は scroll の `space-between` 配分と docked chrome の再分類であり、面積的な「無駄の移動」ではない。個々の J 判定は zone metadata の minimumBasis に依存し、独立監査の対象とする
- scene/state/action の操作列は全 layout で完走し、JS error 0。shared store・選択・時刻の伝播は layout に依存しない(単一 `S` の投影)

## 4K の追加容量

同一 fixture・同一 state での定量比較:

- **同時操作可能ターゲット**: edit-initial で 4K 32 / QHD 28 / FHD 23、mix-fader で 38 / 29 / 36。4K は同一 UI の拡大ではなく、同時に address 可能な制作対象が最も多い
- **時間範囲**: timeline の既定 zoom は幅連動で、FHD(≤2200px)は 2×(90s 中の約半分)に対し 4K/QHD は fit(全 90s)を表示する。4K ではさらに 4× zoom で精密編集も可能 — 同時に見える時間範囲と精度の両立は 4K のみが成立する
- **4K 専用の精密面**: `.kf4k` keyframe list は ≥2560px でのみ表示される設計で、4K では 300px のキー一覧が curve editor と時刻軸を共有する。FHD ではこの面が存在しない
- **面積**: 4K の U 増分(+3.87M vs current)は program/comp viewer の実効面積増、comp curve・inspector・timeline の広い作業面、`.kf4k` の維持に充てられている

## 未達・未検証

- **未検証**: DPR2 / OS scaling、物理 monitor での可読性、rendered 画像の独立評価(visual-review)。DOM 幾何と操作 probe のみを合格根拠とする
- **トレードオフ**: `space` の pointer path 集計値は +2.2〜5.9% 悪化、Fitts mean ID も 4K/QHD で微増(FHD は 0.421→0.300 に改善)。leg 別の最大増分は +52px×2 件で、他は ±17px 未満に分散し、操作回数・到達性は非退行。ただし集計距離の増分を「悪化なし」とは記録しない。`alt` はさらに悪化するため、この増分は topology 変更ではなく列再配分由来であることが比較から裏付けられる
- J の増分は分類上の再配分であり、個々の J 判定(必要余白の実証)は zone metadata の minimumBasis に依存する。独立監査ではこの根拠の妥当性を確認されたい

## 証跡

- `states/` — 90 state の領域台帳 JSON(zones・totals・targets・schemaViolations・jsErrors)
- `masks/` — `mask-*.png`(全領域の分類色)と `waste-*.png`(W/X のみ強調)、layout × state × viewport の原寸 render
- `ops/` — viewport×layout の操作コスト JSON(fitts leg 別含む)、`ops-summary.csv`
- `manifest.json` — 生成時刻・commit・layout/viewport/state 一覧
- 実行: `python3 -m http.server 8473 -d mockups` 起動後、`bun scripts/mockups/unified/spaceEval.mts [--layouts current,space,alt] [--only <state>]`、`--self-test` / `--neg-test`
