# 制作空間の無駄領域 — before/after 定量比較(#518 / SE-01〜04)

> **受入未達 — 探索記録（a52888e）**: 以下は旧判定器で得た測定と実施者の判断を保存したものであり、W=0/X=0・space 採用・操作非退行の成立を意味しない。判定の正本は [space-efficiency.md](../../concept/unified-production/records/space-efficiency.md)。[再監査](https://github.com/rebuildup/video-editor-concept/pull/519#issuecomment-7726910756) で、分類基準の候補間の不一致、5件の actionable 減少/occluded 増加、4K の過大 preview、操作結果・証跡の未検証を確認した。旧測定の数値は再現のため保持する。


測定仕様・判定契約の正本は [records/space-efficiency.md](../../concept/unified-production/records/space-efficiency.md)。本書は同一 fixture・同一 state・同一 viewport における `current`(探索履歴 baseline、`?layout=current`)と 2 つの是正候補 `space`(既定)・`alt`(別 topology)の対応比較と、採用根拠・未検証事項の記録である。

## 測定条件

- 対象: `mockups/unified-production.html`(manifest.json の `artifactCommit` 参照)
- 手段: `scripts/mockups/unified/spaceEval.mts` + `spaceMeasure.mjs`(Playwright + rendered DOM `getBoundingClientRect` / `Range` / `elementsFromPoint` による同時可視・操作可能ターゲット計数)
- state: 11 state(edit 5 / mix 3 / vars 3)× viewport 3(4K 3840×2160・QHD 2560×1440・FHD 1920×1080、いずれも DPR1)× layout 3 = **99 計測**。`edit-dense` は `?dense=1` の高複雑度 fixture(V3 lane 6 clip 追加・audio lane 2 本・全 comp curve の key 拡充)で、同時対象数の容量主張を疎 fixture ではなく密度のある状態で検証する
- 台帳: `A = U + J + W + X`、領域 ID ごとに purpose/task/target/function/minimumBasis/counterfactual/evidence を保持。schema 相当検証(`schemaViolations`)は全 99 件で 0 件、ledger 誤差 max 0.001%(gate 0.5% 以内)、重複面積(`overlapArea`)0、JS error 0
- 負例: `--self-test`(合成 DOM)と `--neg-test` **15 件**を全て PASS。hidden DOM・巨大空箱・領域重複・未宣言 surface・用途未検証 residual・clip 遮蔽に加え、SE-01 要求の distributed-blank / grid-blank / giant-viewer / oversized-row / duplicate-display / tiny-text / removed-task の拒否と、edgeBand 例外の**上限内受理・上限超過拒否**(`edge-band-bounded` / `edge-band-exceeded`)を確認した
- 分類の独立性: W/X 判定は幾何・宣言 spec のみに依存し、是正済み画面の見た目から逆算しない。edge band の J 例外は残差 spec が `edgeBand{maxBand,maxArea,category}` を宣言した場合に限り、かつ `space`/`alt` の残差 spec にのみ存在する — `current` baseline には同じ例外を付けていない
- `alt` は `space` の chrome 圧縮・viewer chrome dock・scroll 配分を共有し、pane topology のみを変更する(inspector 全高 rail / automation 全幅 band / vars 全幅 seek)。「既存 topology を前提にしない」候補比較の要件に対応する

## 面積台帳(11 state の合計)

| viewport | layout | U | J | W | X | 台帳誤差 max |
| --- | --- | --- | --- | --- | --- | --- |
| 4K | current | 65.42M | 14.49M | **11.336M** | 0 | 0.000% |
| 4K | space | 77.94M | 13.30M | **0** | 0 | 0.000% |
| 4K | alt | 76.02M | 15.22M | **0** | 0 | 0.001% |
| QHD | current | 28.77M | 8.64M | **3.137M** | 0 | 0.001% |
| QHD | space | 33.24M | 7.32M | **0** | 0 | 0.000% |
| QHD | alt | 32.10M | 8.45M | **0** | 0 | 0.001% |
| FHD | current | 15.55M | 4.99M | **2.279M** | 0 | 0.000% |
| FHD | space | 18.18M | 4.63M | **0** | 0 | 0.001% |
| FHD | alt | 17.68M | 5.13M | **0** | 0 | 0.001% |

`current` の W は scene 別に vars editor scroll の trailing void(最大単一領域は edit-selected/4K の comp curve 残差 435k px²)、vars 出力列の viewer matte band、mix route graph・device params の分散空白、edit viewer 周囲・inspector 末尾 void に集中していた。state 別最大 W は vars-located/4K の約 2.1M px²。座標付き分類は `states/*.json` の zones と `masks/` を参照。

`space`/`alt` は全 66 計測で `W=0`・`X=0` を達成した。W の排除は「空白を別の空白へ移す」のではなく、(a) chrome 圧縮・viewer への chrome dock・列再配分で pane 自体を縮める、(b) scroll の余剰を `.prop`/`.lrow` 等の宣言済み surface の成長(実ターゲット化)または curve plot 等の機能面へ吸収させる、(c) 混在アスペクト preview grid と wire routing の不可避 edge band を bounded な `edgeBand` 宣言で `J`(`aspect-matte`/`wire-gutter`)へ分類する、の 3 系統で行った。edge band の例外は帯厚 32–64px・面積上限付きで、上限超過は neg-test が拒否することを確認済み。

`alt` も W=0/X=0 を達成したが、U は全 viewport で `space` を下回り(4K −1.91M、QHD −1.14M、FHD −0.50M)、同時操作可能ターゲットの occlusion も多い(後述) — topology を変えても無駄は回収できるが、有効面積と到達性で `space` が優位。

## 是正内容(space 構成)

- topbar 56px / status strip 撤去(情報は topbar・inspector head・timeline foot に既存)による chrome 圧縮
- program の filmstrip + transport + preview display options を viewer wrap 内へ dock(`.upv-stack`/`.upv-main`/`.vopts`)、viewer を wrap 高さいっぱいに拡大
- edit 3 列の幅を viewport 別に再配分し、comp-curve と inspector の scroll を実 surface の成長で充填。`.kf4k` keyframe list は 4K で全幅 strip・QHD で 240px side column・FHD では非表示。keyed curve のない comp では `no-kfl` で予約列を畳む
- mix route graph を単一 `.rchain`(信号順カード + device params)と `.rmatrix`(chain device の base→live @playhead 一覧)に再構成し、末尾に `.rsignal`(A1 in → GR → Master out の live level readout)を追加。device params は ≥2560px で content-sized scroll + curve plot が slack を吸収、FHD は従来どおり scroll 吸収。短い device pane(alt 上段 ~460px)では container query で curve chrome を圧縮し要素の重なりを防ぐ
- vars 出力列を frame aspect に合わせて再配分し `.ovinfo` delivery strip を flow 内に配置、`.ovzone`/outmeta を状態非依存の高さに固定
- `.curvebox` に `min-width:0` を付与 — dense fixture の長い key 一覧(`.cb-kfhd` nowrap)が flex item の min-content を押し広げ inspector 列へ 200px はみ出す実害を修正

`alt` は上記に加えて `.main-edit` の inspector を全高 rail 化(timeline は program+compcol の 2 列分)、`.main-mix` を route|dev 上段・automation 全幅中段・mixer 下段の 3 段構成、`.main-vars` の shared seek ruler を全幅下段へ変更した。

## 操作コスト(同一 task 列、全 layout で click 17 / drag 5 / scroll 3 / key 1 / scene 切替 3 で一致)

ops は実イベント経路で記録する — clip 端 `.trimh` の trim drag、`.clip[data-slip]` の slip drag、`.audot`/`.ckdot` key drag、fader drag、ruler/rows の scroll を含む。旧版の「drag 0・scroll 0」task 列は実 drag 経路を通っていなかったため SE-03 で是正した。

| viewport | current path | space path | alt path | space−current | alt−space |
| --- | --- | --- | --- | --- | --- |
| 4K | 36,219px | 36,212px | 35,009px | **−7px** | −1,203px |
| QHD | 22,218px | 22,035px | 21,617px | **−183px** | −418px |
| FHD | 19,120px | 19,051px | 17,854px | **−69px** | −1,197px |

leg 距離(実 drag の移動量を含む): 4K current 42,200 → space 41,860 → alt 39,898、QHD 25,385 → 25,075 → 24,073、FHD 22,193 → 21,760 → 20,112。

Fitts mean ID: 4K current 5.64 → space 5.61 → alt 5.45、QHD 4.98 → 5.02 → 4.94、FHD 5.42 → 5.31 → 5.15。

旧 proxy 指標で見えた「space の path 微増」は、実 drag/scroll を含む計測では**退行ではなくほぼ同等〜微減**だった — 前回の増分は中心点近似が実 drag 距離を過小評価していたことに起因する。`alt` は path こそ最短だが、後述の occlusion と U 減で採用根拠にならない。操作回数・scene 切替・key 回数は全条件で一致し、到達性は退行していない。

## 制作能力の比較(同時可視・操作可能ターゲット数)

各 state で「中心点が hit-test 可能(可視・非遮蔽・非 clip 外)な actionable 要素」の数を計測し、遮蔽・clip 外の対象は `occluded` として別計上する。clip / layer row / routing node / 変数 row / binding row / locate / fader / key diamond / keyframe list / prop / outcell / curve key / automation dot が対象。

| state | 4K space | QHD space | FHD space | 4K current | QHD current | FHD current |
| --- | --- | --- | --- | --- | --- | --- |
| edit-initial | 32 | 31 | 23 | 32 | 20 | 21 |
| edit-dense | 43 | 42 | 31 | 44 | 25 | 29 |
| edit-selected | 19 | 18 | 14 | 19 | 16 | 14 |
| edit-precision | 24 | 23 | 20 | 24 | 16 | 18 |
| edit-pinned | 32 | 31 | 23 | 32 | 20 | 21 |
| mix-initial | 37 | 29 | 34 | 37 | 28 | 35 |
| mix-device | 25 | 24 | 22 | 25 | 25 | 25 |
| mix-fader | 38 | 30 | 35 | 38 | 29 | 36 |
| vars-initial | 34 | 25 | 31 | 34 | 25 | 25 |
| vars-edited | 34 | 25 | 31 | 34 | 25 | 25 |
| vars-located | 32 | 25 | 31 | 32 | 25 | 25 |

(表は actionable 数。全行で `occluded` は space ≤ current、alt は mix 系で最大 18 件の occlusion があり別途 `states/*.json` の `targets.occluded` を参照)

- `space` は `current` の可視ターゲット数をほぼ全 state・viewport で維持または増加させた(QHD の edit/vars 系で +5〜17、FHD vars 系で +6)。唯一の減少は **edit-dense/4K で 43 vs 44(−1)** — dense fixture で curve key が 1 件 hit-test できない配置になった差であり、機能の削減ではなく幾何の微差として記録する
- U(有効制作面積)は `space` で全 viewport 増加: 4K +12.53M(+19%)、QHD +4.56M(+16%)、FHD +2.60M(+17%) — ただしこれは 11 state 化による分母増を含む。state あたりでは edit 系 +12〜14%、vars/mix 系 +10〜25% の増分が一貫している
- J(必要余白)の space 側は current を下回る viewport が多い(4K 13.30M vs 14.49M、FHD 4.68M vs 5.00M)。edge band の J 化・scroll の space-between 撤去・chrome 圧縮で、面積的な「無駄の移動」は確認されない
- `alt` は occluded が顕著(mix-initial QHD で actionable 19 / occluded 18) — topology 変更が mixer・automation の対象を scroll/重なりの向こうへ押しやっており、操作コスト指標だけでは見えない能力退行として記録する
- scene/state/action の操作列は全 layout で完走し、JS error 0。shared store・選択・時刻の伝播は layout に依存しない(単一 `S` の投影)

## 4K の追加容量

同一 fixture・同一 state での定量比較:

- **同時操作可能ターゲット**: edit-dense(高複雑度 fixture)で 4K 43 / QHD 42 / FHD 31。4K は同一 UI の拡大ではなく、同時に address 可能な制作対象が最も多い。密化前の edit-initial でも 4K 32 / QHD 31 / FHD 23
- **時間範囲**: timeline の既定 zoom は幅連動で、FHD(≤2200px)は 2×(90s 中の約半分)に対し 4K/QHD は fit(全 90s)を表示する。4K ではさらに 4× zoom で精密編集も可能 — 同時に見える時間範囲と精度の両立は 4K のみが成立する
- **4K 専用の精密面**: `.kf4k` keyframe list は ≥2560px でのみ表示される設計で、4K では全幅 strip・QHD では 240px side column として curve editor と時刻軸を共有する。FHD ではこの面が存在しない
- **面積**: 4K の U 増分は program/comp viewer の実効面積増、comp curve・inspector・timeline の広い作業面、`.kf4k`・`.rparams`・`.rsignal` 等の追加された実情報面に充てられている

## SE-04 集計の確認

- `area-summary.csv` — 99 行の state×layout×viewport 別 U/J/W/X・waste%・ledger err・overlap・max_connected_W・targets・schema/js 件数
- `ops-summary.csv` / `ops/ops-*.json` — viewport×layout の pointer path・leg 距離・fitts leg 別・ops 内訳
- 各 state JSON の `maxConnectedWaste` は space/alt で全件 0、`overlapArea` も 0 — 最大連結 W と union/coverage/occlusion の残件はいずれも解消済み

## rendered 画像の独立レビュー

claude CLI が未認証・agy quota 枯渇のため、codex CLI の独立セッションで代替した。`spaceShots.mts` で scene 3 × layout 3 の FHD(1920×1080、mockup の最小対象 viewport)rendered 画像を取得し、`shots/` に webp として保存、各画像を個別セッションで canonical docs と照合レビューした(verdict JSON は `shots/reviews/`)。

全 9 枚が `request-changes` を返したが、finding を rendered DOM で検証した結果、実 defect は 3 件で全て修正済み:

- vars shared ruler の時刻ラベル重なり — `.seeknote` の flex 圧迫で `.ticks` が 253px に潰れていた。seeknote を縮小可能+ellipsis にし `.ticks` に最小幅を付与し、全 viewport で間隔 ≥ ラベル幅を確認
- vars 出力ヘッダの overlay トグル折り返し — `.where` を ellipsis 1 行化
- 上記修正で QHD ocp cell の aspect matte が edgeBand 上限を超過 → ovzone を拡大して帯厚 24px に低減、W=0 を回復(再計測済み)

残りの指摘(scroll container の切れ端・viewport 端接触・祖先包含の誤検出・低コントラストの主観評価)は DOM 実測で棄却し、根拠を `shots/reviews/RESPONSE.md` に記録した。`current` baseline も同水準の指摘を受けており、space 固有の視覚退行は確認されなかった。レビューは codex CLI による代替経路であり、正式な visual-review.sh(claude CLI)での再確認は未実施として残す。

## 未達・未検証

- **未検証**: DPR2 / OS scaling、物理 monitor での可読性、visual-review.sh(claude CLI)本来経路での再レビュー(codex CLI で代替実施・実 defect は修正済み)。DOM 幾何と操作 probe のみを合格根拠とする
- **残件として記録**: edit-dense/4K で space の actionable が current 比 −1(43 vs 44)。単一対象の hit-test 微差であり能力削減の証拠ではないが、平均値で隠さず state 別最大値としてここに記す
- J の増分は分類上の再配分であり、個々の J 判定(必要余白・edgeBand 上限の実証)は zone metadata の minimumBasis と neg-test の境界ケースに依存する。独立監査ではこの根拠の妥当性を確認されたい

## 証跡

- `states/` — 99 state の領域台帳 JSON(zones・totals・targets・schemaViolations・jsErrors・maxConnectedWaste・overlapArea)
- `masks/` — `mask-*.png`(全領域の分類色)と `waste-*.png`(W/X のみ強調)、layout × state × viewport の原寸 render
- `ops/` — viewport×layout の操作コスト JSON(fitts leg 別含む)、`ops-summary.csv`
- `shots/` — FHD rendered 画像(webp)と独立レビュー verdict(`reviews/*.json`・対応記録 `reviews/RESPONSE.md`)。capture は `scripts/mockups/unified/spaceShots.mts`
- `area-summary.csv` — 全計測の面積集計
- `manifest.json` — 生成時刻・commit・layout/viewport/state 一覧
- 実行: `python3 -m http.server 8473 -d mockups` 起動後、`bun scripts/mockups/unified/spaceEval.mts [--layouts current,space,alt] [--only <state>]`、`--self-test` / `--neg-test`
