# 制作空間の無駄領域 — before/after 定量比較(#518)

測定仕様・判定契約の正本は [records/space-efficiency.md](../../concept/unified-production/records/space-efficiency.md)。本書は同一 fixture・同一 state・同一 viewport における `current`(探索履歴 baseline、`?layout=current`)と `space`(是正後の既定構成)の対応比較と、採用根拠・未検証事項の記録である。

## 測定条件

- 対象: `mockups/unified-production.html`(manifest.json の `artifactCommit` 参照)
- 手段: `scripts/mockups/unified/spaceEval.mts` + `spaceMeasure.mjs`(Playwright + rendered DOM `getBoundingClientRect`)
- state: 10 state(edit 4 / mix 3 / vars 3)× viewport 3(4K 3840×2160・QHD 2560×1440・FHD 1920×1080、いずれも DPR1)× layout 2 = 60 計測
- 台帳: `A = U + J + W + X`、領域 ID ごとに purpose/task/target/function/minimumBasis/counterfactual/evidence を保持。schema 相当検証は `schemaViolations`、全 60 件で 0 件
- 負例: `--self-test`(合成 DOM で W 検出・台帳一致)と `--neg-test` 6 件(hidden DOM・巨大空箱・領域重複・未宣言 surface・用途未検証 residual・clip 遮蔽)を全て PASS

## 面積台帳(10 state の合計)

| viewport | layout | U | J | W | X | 台帳誤差 max |
| --- | --- | --- | --- | --- | --- | --- |
| 4K | current | 56.75M | 16.86M | **9.333M** | 0 | 0.000% |
| 4K | space | 60.62M | 22.32M | **0** | 0 | 0.009% |
| QHD | current | 24.00M | 10.23M | **2.632M** | 0 | 0.001% |
| QHD | space | 25.86M | 10.99M | **0** | 0 | 0.020% |
| FHD | current | 13.46M | 5.56M | **1.714M** | 0 | 0.000% |
| FHD | space | 13.53M | 7.21M | **0** | 0 | 0.001% |

`current` の W は scene 別に vars 出力列(4K で 6.29M・全 W の 67%)、edit viewer 周囲(4K で 2.74M)、mix(4K で 0.31M)に集中していた。最大の単一領域は vars の `.upviewer-wrap::residual`(16:9 cell の上下 matte band、1 件あたり約 100k px²)と `.scroll::residual`(変数 editor の trailing void、約 3.7M px²/4K)。座標付き分類は `states/*.json` の zones と `masks/` を参照。

## 是正内容(space 構成)

- topbar 56px / status 36px の compact chrome(現行は約 2 倍高で chromeResidual が W 判定)
- program の filmstrip + transport を viewer wrap 内へ dock(`.upv-stack`/`.upv-main`)、viewer を wrap 高さいっぱいに拡大し matte band を消去
- edit 3 列の幅を viewport 別に再配分(4K `4.8/3/2.2fr`、QHD `4.2/2.5/3.3fr`、FHD `3.3/2.9/3.4fr`)し、comp-curve と inspector の scroll を `space-between` で充填
- vars 出力列を frame aspect に合わせて再配分(16:9 cell ≈ wrap 高 × 16/9、9:16 cell は縦長列を維持)。吸収した面積は vars editor 列へ移し、`.ovzone` を 80–110px に短縮
- QHD では 300px keyframe list(`.kf4k`)を 240px へ縮小し `--kflw` を追随(4K の 300px は維持)
- FHD では comp-curve の flex-basis を 32% に下げ、comp frame を width-limited 化して側面 band を sub-control サイズへ

## 操作コスト(同一 task 列、36 click / 2 key / scene 切替 6 で一致)

| viewport | current path | space path | 差 | clicks | Fitts mean ID(current→space) |
| --- | --- | --- | --- | --- | --- |
| 4K | 25,744px | 26,726px | +982px (+3.8%) | 36 = 36 | 0.376 → 0.399 |
| QHD | 15,884px | 16,233px | +349px (+2.2%) | 36 = 36 | 0.337 → 0.360 |
| FHD | 11,122px | 11,773px | +651px (+5.9%) | 36 = 36 | 0.421 → 0.300 |

差分は特定操作の退行ではなく、列再配分で全 target の中心座標が数十 px ずれた累積である。fitts leg 別の比較では最大の単一増分が `SPAN.nm` の +52px(128→180px)2 件のみで、他は ±15px 未満に分散する。click/key/drag/scroll/scene 切替回数は全 viewport で一致し、操作列の到達性・回数は退行していない。ポインタ経路は中心点近似の代理指標であり、視線・首の実測ではない(仕様どおり)。

## 制作能力の比較

- U(有効制作面積)は全 viewport で増加: 4K +3.87M(+6.8%)、QHD +1.86M(+7.7%)、FHD +0.07M(+0.5%)。回収した面積は viewer 拡大・editor への再配分・chrome 圧縮へ振り向けられ、空白のまま残っていない
- J(必要余白)は 4K +5.46M、FHD +1.65M、QHD +0.76M 増。scroll の `space-between` 配分と docked chrome が「実証された必要余白」として再分類されたもので、能力根拠は各 zone の minimumBasis/counterfactual に記録
- 能力の削減は `.kf4k` の QHD 幅 300→240px のみで、keyframe list 機能自体は維持される。FHD では current/space ともに `.kf4k` は非表示(≥2560px のみの既存仕様で、space 固有の退行ではない)
- scene/state/action の操作列は全て完走し、JS error 0。shared store・選択・時刻の伝播は layout に依存しない(単一 `S` の投影)

## 4K の追加容量

4K の U 増分は同一 UI の拡大ではなく、program/comp viewer の実効面積増(各約 +300–400px 幅)、comp curve・inspector・timeline の広い作業面、`.kf4k` keyframe list(4K のみ)の維持に充てられている。QHD/FHD は比較条件として同一 ledger で W=0 を確認した。

## 未達・未検証

- **未検証**: DPR2 / OS scaling、物理 monitor での可読性、rendered 画像の独立評価(visual-review)。DOM 幾何と操作 probe のみを合格根拠とする
- **トレードオフ**: pointer path の集計値は +2.2〜5.9% 悪化、Fitts mean ID も 4K/QHD で +0.02 程度悪化(FHD は 0.421→0.300 に改善)。操作回数・到達性は非退行だが、距離系指標の増分を「悪化なし」とは記録しない。頻繁往復操作の leg 別では実質的な退行は確認されなかったものの、採用判断ではこの増分を織り込むこと
- J の増分は分類上の再配分であり、面積的には「無駄の移動」ではないが、個々の J 判定(必要余白の実証)は zone metadata の minimumBasis に依存する。独立監査ではこの根拠の妥当性を確認されたい

## 証跡

- `states/` — 60 state の領域台帳 JSON(zones・totals・schemaViolations・jsErrors)
- `masks/` — `mask-*.png`(全領域の分類色)と `waste-*.png`(W/X のみ強調)
- `ops/` — viewport×layout の操作コスト JSON(fitts leg 別含む)、`ops-summary.csv`
- `manifest.json` — 生成時刻・commit・layout/viewport/state 一覧
- 実行: `python3 -m http.server 8473 -d mockups` 起動後、`bun scripts/mockups/unified/spaceEval.mts [--layouts current,space] [--only <state>]`、`--self-test` / `--neg-test`
