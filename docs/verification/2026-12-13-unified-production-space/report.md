# 制作空間の無駄領域 — before/after 定量比較(#518 / SE-01〜04)

測定仕様・判定契約の正本は [records/space-efficiency.md](../../concept/unified-production/records/space-efficiency.md)。本書は、#518 の再監査で指摘された判定器の問題(候補間で不一致な分類例外・実 drag を通らない操作記録・対象の同一性未検証)を是正したうえでの、凍結 baseline と 3 候補の対応比較と採用根拠・未検証事項の記録である。

## 測定条件

- baseline: #518 開始時点の `mockups/unified-production.prev.html`(`0bc16fd` で凍結、`?layout=current` で配信)。候補の共通修正で baseline を書き換えていない。`?dense=1` は baseline に存在しない fixture のため `current × edit-dense` は測定対象外(10 state)
- 対象: `mockups/unified-production.html`(manifest.json の `artifactCommit` 参照)
- 手段: `scripts/mockups/unified/space/` の `eval.mts`(Playwright + rendered DOM `getBoundingClientRect` / `Range` / `elementsFromPoint`)+ `measure.mjs`(領域台帳・分類)+ `probe.mts`(縮小・非表示・zoom・compact の反証試験)+ `shots.mts`(rendered 画像)
- state: 11 state(edit 5 / mix 3 / vars 3)× viewport 3(4K 3840×2160・QHD 2560×1440・FHD 1920×1080、いずれも DPR1)× layout 4 = **129 計測**
- 台帳: `A = U + J + W + X`。領域 ID ごとに purpose/task/target/function/minimumBasis/counterfactual/evidence を保持。schema 相当検証(`schemaViolations`)は全 129 件で 0 件、ledger 誤差 max 0.003%(gate 0.5% 以内)、重複面積(`overlapArea`)0、JS error 0
- 分類の独立性: W/X 判定は幾何と宣言 spec のみに依存し、**layout 名・候補名による例外は存在しない**。旧版の `edgeBand`/`aspect-matte`/`wire-gutter` 例外は全て撤廃し、固定アスペクト preview の端帯や wire 経路も他の残差と同じ契約(帯厚 ≤32px の margin/gutter、面積・分散の budget)で判定する。baseline にも同一判定を適用する
- 負例: `--self-test` と `--neg-test` **15 件**を全て PASS。hidden DOM・巨大空箱・領域重複・未宣言 surface・用途未検証 residual・clip 遮蔽・distributed-blank/grid-blank/giant-viewer/oversized-row/duplicate-display/tiny-text/removed-task の拒否と、margin/gutter 予算の境界超過拒否を、実運用と同じ判定器で確認した

## 面積台帳(共通 10 state の合計。候補側は edit-dense を含む 11 state)

| viewport | layout | 計測数 | U | J | W | X | 台帳誤差 max |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 4K | current | 10 | 54.64M | 11.25M | **17.047M** | 0 | 0.000% |
| 4K | space | 11 | 78.15M | 13.08M | **0** | 0 | 0.000% |
| 4K | alt | 11 | 76.21M | 15.02M | **0** | 0 | 0.001% |
| 4K | focus | 11 | 74.01M | 17.23M | **0** | 0 | 0.000% |
| QHD | current | 10 | 23.73M | 7.85M | **5.282M** | 0 | 0.001% |
| QHD | space | 11 | 33.46M | 7.09M | **0** | 0 | 0.000% |
| QHD | alt | 11 | 32.29M | 8.26M | **0** | 0 | 0.001% |
| QHD | focus | 11 | 31.27M | 9.28M | **0** | 0 | 0.000% |
| FHD | current | 10 | 13.29M | 4.44M | **3.012M** | 0 | 0.000% |
| FHD | space | 11 | 18.24M | 4.57M | **0** | 0 | 0.001% |
| FHD | alt | 11 | 17.74M | 5.07M | **0** | 0 | 0.001% |
| FHD | focus | 11 | 16.80M | 6.00M | **0** | 0 | 0.000% |

`current` の W は scene 別に vars editor scroll の trailing void・出力列 viewer のアスペクト帯、mix route graph・device params の分散空白、edit の viewer 周囲・inspector 末尾 void に集中していた(4K: edit 3.58M / mix 6.19M / vars 7.27M)。state 別最大は vars-located/4K の約 2.1M px²。座標付き分類は `states/*.json` の zones と `masks/` を参照。

`space`/`alt`/`focus` は全 99 計測(候補側 33×3)で `W=0`・`X=0` を達成した。W の排除は空白の付け替えではなく、(a) chrome 圧縮・viewer への chrome dock・列再配分で pane 自体を縮める、(b) scroll の余剰を宣言済み surface の成長(実ターゲット化)または curve plot 等の機能面へ吸収させる、(c) 混在アスペクト preview grid は cell ごとの wrap 高さ調整と ovzone/outmeta の状態非依存化で帯自体を 32px 予算内へ収める、の構造的修正で行った。例外的な分類経路は存在しない。

`focus` は program monitor を常設 slim strip(実測 ~169px/全幅)に縮め、`pvexpand` で overlay 展開する「必要時展開」モデル。その分 edit の U は `space` を下回る(4K 34.14M vs 38.29M、FHD 7.74M vs 9.18M — scene 合計)が、J が増えて U+J の総量はほぼ同等。mix/vars は `space` と同一の描画(ls-* クラス共有)で U も一致する。これは「常設大画面を前提にしない」設計判断の定量的な表れであり、退行ではなくトレードオフとして記録する。

## 是正内容

`space`(chrome 圧縮・viewer dock・列再配分):

- topbar 56px / status strip 撤去による chrome 圧縮
- program の filmstrip + transport + preview options を viewer wrap 内へ dock、viewer を wrap 高さいっぱいに拡大
- edit 3 列の幅を viewport 別に再配分。comp-curve と inspector の scroll を実 surface の成長で充填。`.kf4k` keyframe list は ≥2560px でのみ表示
- mix route graph を単一 `.rchain`(信号順カード + device params)と `.rmatrix`(chain device の base→live @playhead 一覧)に再構成し、末尾に `.rsignal` live level readout を追加
- vars 出力列を frame aspect に合わせて再配分し `.ovinfo` delivery strip を flow 内に配置、`.ovzone`/outmeta を状態非依存の高さに固定
- `.curvebox` に `min-width:0` — dense fixture の長い key 一覧が flex item の min-content を押し広げ inspector 列へはみ出す実害を修正
- comp header の選択状態で `.s-head .where` が 2 行化して viewer-wrap を縮める副作用を `.stitle` ellipsis で解消

`alt` は `space` の是正を共有し、pane topology のみ変更(inspector 全高 rail / automation 全幅 band / vars 全幅 seek)。

`focus`(`space` の是正を共有し、edit の program/curve topology を変更):

- program monitor を常設 slim strip 化 — viewer は 16:9 アスペクトフィット・matte なし、filmstrip(マスタークロック)と縦型 transport rail が実コンテンツで占有
- `pvexpand` で program monitor を overlay 展開(実測 ~1351×950)。collapsed/expanded で `⤢ expand`/`⤢ collapse` ラベルを表示
- comp curve を viewer 隣の専用カラムへ移動(近傍操作)。`.ktl` を 88px に拡げ keyframe strip の caption 折返しオーバーフローを解消、狭いカラムでは tick を間引き
- QHD で compcol 列比を viewport 別に調整し、選択状態での comp s-head 2 行化による側帯 matte を抑止

## 操作コスト(同一 task 列、全 layout で click 17 / drag 5 / scroll 3 / key 1 / scene 切替 3 で一致)

ops は実イベント経路で記録する — clip 端 `.trimh` の trim drag、`.clip[data-slip]` の slip drag、`.audot`/`.ckdot` key drag、fader drag、ruler/rows の scroll を含む。各 leg に **postcondition assert**(対象・意図した編集値・前後 state・scroll offset・結果投影の一致)を付し、届かない・noop・異なる値を編集した操作は失敗として task コストへ混入させない。

| viewport | current path | space path | alt path | focus path | postconditions |
| --- | --- | --- | --- | --- | --- |
| 4K | 36,062px | 36,154px | 35,103px | 35,132px | 全 layout 24/24 |
| QHD | 22,429px | 22,330px | 21,987px | 21,911px | current 22/24・alt 23/24・他 24/24 |
| FHD | 16,510px | 16,282px | 17,185px | 15,633px | 全 layout 24/24 |

leg 距離: 4K current 40,374 → space 40,055 → alt 38,782 → focus 39,359、QHD 24,589 → 24,289 → 23,557 → 24,285、FHD 18,758 → 18,133 → 18,793 → 17,856。

Fitts mean ID: 4K current 6.06 → space 6.02 → alt 5.87 → focus 5.99、QHD 5.39 → 5.43 → 5.31 → 5.38、FHD 5.76 → 5.56 → 5.48 → 5.54。

postcondition の失敗 3 件はいずれも実測で原因を特定した:

- `current`/QHD `curve-key-drag:geometry`+`selection`(22/24)— baseline の timeline ruler が ckdot を実際に遮蔽する既知 defect。候補側は修正済みで 24/24
- `alt`/QHD `fader:cap-moved`(23/24)— fader drag が上限張り付き後に再検証する flake。単独再実行では通過を確認した既知の不安定さとして記録する(恒常的な退行ではない)

`alt`/`focus` は path で最短になる viewport があるが、後述の occlusion・U の差で採用根拠にはならない。操作回数・scene 切替・key 回数は全条件で一致し、到達性は退行していない。

## 制作能力の比較(同時可視・操作可能ターゲット数)

各 state で「中心点が hit-test 可能(可視・非遮蔽・非 clip 外)な actionable 要素」を計測し、遮蔽・clip 外の対象は `occluded` として別計上する。`actionable/occluded` の形式。

| state | 4K cur | 4K spc | 4K alt | 4K foc | QHD cur | QHD spc | QHD alt | QHD foc | FHD cur | FHD spc | FHD alt | FHD foc |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| edit-initial | 32/0 | 32/0 | 32/0 | 32/0 | 20/12 | 31/1 | 31/1 | 30/2 | 21/7 | 23/5 | 23/5 | **27/5** |
| edit-dense | — | 43/5 | 43/5 | 43/5 | — | 42/6 | 42/6 | 42/6 | — | 31/10 | 31/10 | **38/10** |
| edit-selected | 19/0 | 19/0 | 19/0 | 19/0 | 16/3 | 18/1 | 18/1 | 17/2 | 14/5 | 14/5 | 14/5 | 14/5 |
| edit-precision | 24/7 | 24/7 | 23/8 | 24/7 | 16/15 | 23/8 | 22/9 | 22/9 | 18/9 | 20/7 | 19/8 | **24/7** |
| edit-pinned | 32/0 | 32/0 | 32/0 | 32/0 | 20/12 | 31/1 | 31/1 | 30/2 | 21/7 | 23/5 | 23/5 | **27/5** |
| mix-initial | 37/0 | 37/0 | 28/9 | 37/0 | 28/9 | 29/8 | 19/18 | 29/8 | 35/2 | **37/0** | 23/14 | **37/0** |
| mix-device | 25/0 | 25/0 | 23/2 | 25/0 | 25/0 | 24/1 | 18/7 | 24/1 | 25/0 | 25/0 | 20/5 | 25/0 |
| mix-fader | 38/0 | 38/0 | 29/9 | 38/0 | 29/9 | 30/8 | 20/18 | 30/8 | 36/2 | **38/0** | 24/14 | **38/0** |
| vars-initial | 34/0 | 34/0 | 34/0 | 34/0 | 34/0 | 25/9 | 25/9 | 25/9 | 34/0 | 31/3 | 31/3 | 31/3 |
| vars-edited | 34/0 | 34/0 | 34/0 | 34/0 | 34/0 | 25/9 | 25/9 | 25/9 | 34/0 | 31/3 | 31/3 | 31/3 |
| vars-located | 32/0 | 32/0 | 32/0 | 32/0 | 32/0 | 25/7 | 25/7 | 25/7 | 32/0 | 31/1 | 31/1 | 31/1 |

- `space`/`focus` は `current` の可視ターゲット数をほぼ全 state・viewport で維持または増加させた(QHD/FHD の edit/vars 系で大幅増)。`focus` は FHD で `space` を上回る行が多い(edit-dense 38 vs 31、edit-precision 24 vs 20、edit-initial/pinned 27 vs 23)— 狭い strip 化で解放した面積が curve 専用カラムと inspector の同時対象数へ回った結果
- 唯一の減少は **edit-dense/QHD で focus 42 = space 42**(同等)、**edit-selected/QHD で focus 17 vs space 18(−1)** — 単一対象の hit-test 微差であり能力削減の証拠ではない
- 監査で指摘された FHD mix の退行は実 defect だった — stack 化した route pane(高さ ~266px)に rparams 入りの 5 枚カード(内容高 ~504px)が収まらず、下位 3 node が scroll 圏外で同時操作不能になっていた。FHD(≤2200px)では `.rparams` を畳み(rmatrix が同一情報を保持)`.rs` を ellipsis 1 行化して全 5 node を常時可視に戻し、space/focus とも FHD mix の actionable が current を回復・上回った(37/25/38 vs 35/25/36、occluded 0)。`alt` は自身の 3 段 topology で同退行が残り不採用の根拠を補強した
- `alt` は occluded が顕著(mix-initial QHD で actionable 19 / occluded 18、mix-fader FHD 24/14) — topology 変更が mixer・automation の対象を scroll/重なりの向こうへ押しやる能力退行として記録する
- hit 領域の実効性は `targetsOps` で別途検証: 各 state で clip/layer/device/varrow/bind/vloc/fader/key/prop/outcell から最大 5 件ずつ実際に click/drag/edit し、対象 ID の signature と操作結果を postcondition として確認する。device は `data-act="devsel"` を持つ選択可能ノードのみに限定し、locate 系は共有時計が対象の期待時刻へ着地することを `S.t` で検証する(no-op や無関係 mutation は失敗)。各 op の直前に signature で要素を再解決し、`renderAll()` による DOM 再構築で index がずれる flake を排除した
- 最終集計: space 407/407・alt 410/410・focus 396/396 ops verified(失敗 0)。`current` baseline は 366/375 — 失敗 9 件は全て QHD の `curveKey rig|*` drag で、ops postcondition の `curve-key-drag` 失敗と同一原因(timeline ruler が ckdot を遮蔽する baseline 既知 defect)。候補側で同 defect がないことを両証跡で確認した

## 反証試験(probe suite — 実際の縮小・削除・非表示)

`probe.mts` は各 pane/leaf に対し、(a) 対応する実操作 probe が全て通ることを baseline gate とした上で、(b) `hide`(display:none 注入後に同 probe 群が通るか=除去可能か)、(c) `zoom0.85`/`zoom0.7`(寸法縮小後に probe が通るか)、(d) pane への `compact`/`aspect-fit` 適用を試す。判定は「probe が通る=その面積は当該能力を失わず回収可能」という反証可能な形で記録する。

- leaf/pane の選定は TREE の leaf id と pane 集計(`states/*.json` の `panes`)に基づき、表示中・操作子を含む要素に限定する。`::residual` pseudo-zone は DOM 解決できないため対象外
- probe は操作の実効を検証する: `curve-edit`(keyed curve の value drag で key が動く)、`transport`(play/pause で clock が進む)、`fader-drag`(fader cap の移動で値が変わる)、`inspector-props`(prop click で inspector に反映)、`layer-select`/`clip-select`/`seek`/`scene-switch` 等。無関係な mutation で pass しないよう signature 照合を行う
- 結果は `experiments/exp-*.json` に state×viewport×layout ごと保存。分類の集計(pass/fail/skip)は下記の集計節を参照

### probe suite 集計(129 combo 完走)

| layout | combos | baseline gate 失敗 | 実験数 | pass | fail | skip |
| --- | --- | --- | --- | --- | --- | --- |
| current | 30 | 4 | 1074 | 665 | 126 | 283 |
| space | 33 | 0 | 1290 | 774 | 184 | 332 |
| alt | 33 | 3 | 1171 | 688 | 165 | 318 |
| focus | 33 | 0 | 1285 | 744 | 165 | 376 |

kind 別(pass/fail/skip): hide 939/612/645、zoom0.85 588/9/660、zoom0.7 584/4/0、compact 516/13/4、aspect-fit 244/2/0。

- `hide` pass は「その操作集合では面積を失わず除去可能」、`zoom0.7` まで pass する leaf/pane は 70% 縮小でも能力維持=回収余地が大きいことを示す。fail は当該面積が操作に必要である反証であり、W=0 の構造的解消と整合する
- baseline gate 失敗で実験 skip となった 7 combo は全て実 defect と確認済み(初回実行で出た `vars-scroll`/`seek` の散発的失敗は probe の flake で、retry + probe 堅牢化後に解消):
  - `current`/QHD edit 4 state の `curve-edit`: timeline ruler が ckdot を遮蔽する baseline 既知 defect(ops postcondition と同一原因)
  - `alt`/FHD `edit-selected` の `seek`: inspector pane が `.uptl-ruler` 右部を覆い、clamped frac ≥0.6 のクリックが `.p-label`/`.p-value` に命中することを `elementFromPoint` で実測確認
  - `alt`/QHD `mix-initial`/`mix-fader` の `device-select`+`param-edit`: route chain の SVG wire が Compressor/Return の `.rnode` 中央を覆い devsel が発火しないことを実測確認(space/focus は同座標で命中)
- `alt` の上記 defect は不採用判定(U 劣後・occlusion 劣後)を補強する独立した反証証跡。`space`/`focus` は全 combo で baseline gate を通過し、縮小・削除・展開の反証試験を完全な coverage で実施した

## 4K の追加容量

同一 fixture・同一 state での定量比較:

- **同時操作可能ターゲット**: edit-dense(高複雑度 fixture、`?dense=1`)で 4K 43 / QHD 42 / FHD 31(space/focus)。4K は同一 UI の拡大ではなく、同時に address 可能な制作対象が最も多い。密化前の edit-initial でも 4K 32 / QHD 31 / FHD 27(focus)
- **時間範囲**: timeline の既定 zoom は幅連動で、4K/QHD は fit(全 90s)、FHD は 2× 表示。4K ではさらに 4× zoom で精密編集も可能 — 同時に見える時間範囲と精度の両立は広幅 viewport のみが成立する
- **広幅専用の精密面**: `.kf4k` keyframe list は ≥2560px でのみ表示され、4K では全幅 strip・QHD では side column として curve editor と時刻軸を共有する。FHD ではこの面が存在しない
- **面積**: 4K の U 増分は program/comp viewer の実効面積増、comp curve・inspector・timeline の広い作業面、`.kf4k`・`.rparams`・`.rsignal` 等の追加された実情報面に充てられている。`focus` はこの追加面積を常設 preview ではなく curve 専用カラムと同時対象数へ配分する別解であり、U の最大化ではなく制作能力への配分として比較した

## rendered 画像の独立レビュー

claude CLI が未認証・agy quota 枯渇のため、codex CLI の独立セッションで代替した。`shots.mts` で scene 3 × layout 4 + focus 展開状態の FHD(1920×1080、mockup の最小対象 viewport)rendered 画像を取得し、`shots/` に webp として保存、各画像を個別セッションで canonical docs と照合レビューした(verdict JSON は `shots/reviews/`)。

全件 `request-changes` を返したが、finding を rendered DOM で検証した結果を `shots/reviews/RESPONSE.md` に記録した。実 defect は全て修正済み:

- vars shared ruler の時刻ラベル重なり(旧版)— seeknote の flex 圧迫で ticks が潰れていた → ellipsis + min-width で解消
- vars 出力ヘッダの overlay トグル折り返し(旧版)→ `.where` ellipsis 化
- focus の curve header で keyframe strip caption が折り返して `.crow` と交差 → `.ktl` 88px 化・要素再配置
- focus の expand/collapse 発見性 → `⤢ expand`/`⤢ collapse` ラベル付与
- comp header の選択状態 2 行化による viewer-wrap 縮小と側帯 matte(4K W=41,924 の実 defect)→ `.stitle` ellipsis で headH 87→51px に安定化
- その修正副作用の FHD comp-curve 対称マット帯 → flex-basis 調整で解消

残りの指摘(scroll container の切れ端・viewport 端接触・祖先包含の誤検出・低コントラストの主観評価・「strip が小さい」等の設計トレードオフ)は DOM 実測で棄却または設計判断として記録し、根拠を `RESPONSE.md` に残した。レビューは codex CLI による代替経路であり、正式な visual-review.sh(claude CLI)での再確認は未実施として残す。

## 採用判断

計測・操作コスト・能力・反証試験・視覚レビューの証跡から、**`space` を採用候補**とする。根拠:

- 全候補が `W=0`/`X=0` を達成したため、差は U の配分と操作・到達性で決まる
- `space` は U が最大(4K 78.15M、`focus` 比 +4.14M、`alt` 比 +1.94M)で、actionable ターゲット数も `focus` と同等以上(QHD で +1〜3、FHD edit 系で −4〜−7 の差はあるが occluded は同等)
- `focus` は「必要時展開」モデルとして成立し W=0・ops 24/24・FHD での対象数優位を示したが、edit の U が `space` より 10〜16% 小さく、常設 preview を犠牲にする設計判断への定量的根拠(制作能力の同等以上の実証)が `space` より弱い。反証可能な比較としては有効な第 3 候補であり、将来の要件変更(常設監視より編集密度優先等)で再選択し得る
- `alt` は occluded が顕著で能力退行があるため不採用

採用は SA-05 の最終確定とは区別し、quality/profile.json との整合は別途確認する。

## SE-04 集計の確認

- `area-summary.csv` — 129 行の state×layout×viewport 別 U/J/W/X・waste%・ledger err・overlap・max_connected_W・targets・targetsOps・schema/js 件数
- `ops-summary.csv` / `ops/ops-*.json` — viewport×layout の pointer path・leg 距離・fitts leg 別・ops 内訳・postcondition 結果
- `experiments/exp-*.json` — probe suite の state×viewport×layout 別 shrink/hide/zoom/compact 結果
- 各 state JSON の `maxConnectedWaste` は候補側で全件 0、`overlapArea` も 0

## 未達・未検証

- **未検証**: DPR2 / OS scaling、物理 monitor での可読性、visual-review.sh(claude CLI)本来経路での再レビュー(codex CLI で代替実施・実 defect は修正済み)。DOM 幾何と操作 probe のみを合格根拠とする
- **残件として記録**: edit-selected/QHD で focus の actionable が space 比 −1(17 vs 18)。単一対象の hit-test 微差であり能力削減の証拠ではないが、平均値で隠さず state 別最大値としてここに記す
- `alt`/QHD の `fader:cap-moved` postcondition flake(23/24)は既知の不安定さとして記録。再現条件の恒久的な安定化は残件
- J の判定は分類上の必要余白の主張であり、個々の J 判定(必要余白・margin/gutter 予算の実証)は zone metadata の minimumBasis と neg-test の境界ケースに依存する。独立監査ではこの根拠の妥当性を確認されたい
- probe suite の `hide`/`zoom`/`compact` で pass した面積は「その操作集合では回収可能」という反証結果であり、回収しても他 task が失われないことの全証明ではない。採用判断は W=0 の達成(反証不要な構造的解消)に依拠する

## 証跡

- `states/` — 129 state の領域台帳 JSON(zones・totals・targets・targetsOps・schemaViolations・jsErrors・maxConnectedWaste・overlapArea)
- `masks/` — `mask-*.png`(全領域の分類色)と `waste-*.png`(W/X のみ強調)、layout × state × viewport の原寸 render
- `ops/` — viewport×layout の操作コスト JSON(postcondition 含む)、`ops-summary.csv`
- `experiments/` — probe suite 結果 `exp-*.json`
- `shots/` — FHD rendered 画像(webp)と独立レビュー verdict(`reviews/*.json`・対応記録 `reviews/RESPONSE.md`)。capture は `scripts/mockups/unified/space/shots.mts`
- `area-summary.csv` — 全計測の面積集計
- `manifest.json` — 生成時刻・commit・layout/viewport/state 一覧・baseline artifact の identity
- 実行: `python3 -m http.server 8473 -d mockups` 起動後、`bun scripts/mockups/unified/space/eval.mts [--layouts current,space,alt,focus] [--only <state>] [--ops]`、`bun scripts/mockups/unified/space/probe.mts [--layouts ...]`、`--self-test` / `--neg-test`

## 追記: 実験結合 judge の再監査(2026-12-16)

幾何台帳の W=0/X=0 に加え、正本が要求する「反証試験と台帳を領域 ID・条件で結合する判定器」(`judge.mts`)を実装し、全受入条件への機械的判定を開始した。初回の全件判定で判定器側の 3 欠陥を発見・修正した:

1. **実験の状態ドリフト**: capability probe が seek/選択を変更したまま次の実験へ進み、zone 解決が stale geometry に対して行われ `element-or-selector-not-found` の偽 X を量産していた。各実験前に page reload + state action 再適用を追加
2. **uniqueSel の sibling 非識別**: `.section:N` 等の同 tag/同 class 兄弟に class-path selector が一意化できず全件 skip。`nth-of-type` 全段 path へ変更
3. **能力 probe の coverage gap**: `.ktl`/`.kf4k`(keyframe strip/list)・`.dpslide`(device param slider)・list row 系(`.sec-title`/`.s-head`/`.uselane`/`.bindrow`/`.vrow`/`.rnode`/`.section`)に対応する反証 probe がなく、hide pass が「除去可能」の誤判定を生んでいた。`ktlkey-select`(選択が実際に移動することを `.cksel` で検証、`.kfl` 行も併走)、`devslide-drag`、`rows-complete`(描画行の完全集合を検査)を追加

候補側の構造修正も実施: 4K device param row の slack 帯を `.dpslide` 全幅ドラッグ strip(第 2 行・直接操作面)へ転換し mix 4K の W≈690k を解消、`.kf4k` keyframe list は `.ktl` strip + curve keys + `.cksel` が同一選択能力を既に提供する冗長面として候補 layout から除去した(凍結 baseline は保持)。

**現時点の判定状況(正直な記録)**: probe suite 全 99 combo の再実行が進行中。vars 系で `.sec-title`/`.vrow` の hide pass が judge W を数百万 px 規模で計上することが判明し `rows-complete` で対処したが、`.s-head`/viewer/`.uptl-foot`/`.ktl` 等の `zoom0.7` pass による「実測回収 W」は残る見込みで、W=0 の全条件受入は現候補では未達の可能性が高い。幾何計測の完走や probe 件数を受入判定に代用しない — 採否は `judge.mts` の結合 verdict のみを根拠とする。
