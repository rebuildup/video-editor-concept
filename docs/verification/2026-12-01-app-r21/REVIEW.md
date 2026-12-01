# r21 verification — release-0-1-0

対象 SHA: 画像は release-0-1-0 の最新 mockups から継続的に再撮影しており、
現行の webp は `d720f73`(PR #163 merge 後、Issue #164 の最終確認ラウンドで全 17 枚を再撮影)時点の mockups に対応する。
初回撮影は `7b3a741`、PR #129 merge 後。以降の修正 PR ごとに影響範囲を再撮影。
撮影: `scripts/mockups/capture.sh` + playwright 追加 shot(deviceScaleFactor 1、可逆 WebP q100)。最新統合候補からの再現可能な撮影。

## r20 からの差分

- **PR #129(#128)**: r20 画像への独立レビュー(codex)指摘の修正
  - `--prop-value-w` の正本齟齬解消(文書側を実トークン 100px に整合、`docs/concept/design-system.md`)
  - OUTPUT PREVIEW ラベルを viewer frame 内から frame 外の viewer chrome へ移動
  - ctx menu を選択行(`.tl-row.selected[data-ctx]`)へアンカー、下端不足時は上へフリップ
  - scrollable `.panel-body` に下端 fade(`.scroll-fade` mask + JS)を追加し clip 状態を可視化
  - keyframe 持ち `.pval` の値を accent 色化(graph/timeline の値状態を整合)
  - system catalog: cat-grid.even による panel 標本の整列、radio の `.ctl-group` 化、
    radius 2×2、menubar 標本高さ、viewer 標本の `STRATA_COMP_ART` 再利用、
    statusbar timecode を `0:00:01:20` に統一
- **本ブランチ(r21 review 対応)**: r21 画像への独立レビュー(codex)指摘の修正
  - Project panel の Audio フォルダが展開状態なのに closed chevron → `twirl open` に修正
  - graph editor の水平グリッドを値目盛から生成(`.g-min-tick` 追加、`.grid-l-v` で
    固定 px 格子を撤去)し「二重線」を解消。catalog の graph 標本からも `.grid-l` を除去
  - waveform scope の横軸から時刻目盛(0s〜3s)を除去。scope の X 軸は水平位置であり
    時間軸の表示は誤読を招く
  - viewer frame の 16:9 崩れを修正。`height:88%` + `max-width` clamp で比率が
    崩れていた(実測 898×517)のを、container query 単位で収まる最大 16:9 を直接計算
  - Render Queue の Render/Add ボタンを panel-body の水平 padding に揃えた
  - toolbar の Undo/Redo を toolgroup の囲いから外し、tool selector と別の enclosure に
  - catalog: radius 標本の列 gap が未定義 token(`--space-5`)で 0 になっていたのを
    `--space-4` に修正、direct-manipulation viewer の vsel を app の評価モデル
    (4%/14%/46%/60%)に整合、timeline/graph 標本の選択 keyframe 位置を一致、
    Effect Controls 標本の Blurriness 行の余分な wrapper を除去し prop 行を整列
- **第 3 回レビュー対応(同ブランチ続き)**:
  - playhead を frame 単位に量子化(1.68s→1:20 表示と位置の 5px ずれを解消)
  - snap drag の確定時刻も frame 量子化
  - catalog: Color Correction の展開 chevron 修正、ctx-menu 標本を menu 幅に
    引き締め、menubar dropdown stage を 480px に、button 標本の group 間隔を拡大、
    statusbar 標本の caption と Cache 表記を統一、wand icon を pen と区別できる
    杖+四芒星に再設計
- **第 4 回レビュー対応(PR #137)**:
  - menu 系標本(menubar dropdown + layer/property ctx menu)を 1 つの
    span-all specimen に集約し、連続する空白帯を解消
  - audio layer bar の label 下地を強化し waveform 越しの可読性を確保
  - slider track を bg-raised に、scopes 標本の padding を project 標本と統一
- **第 5 回レビュー対応(PR #139)**:
  - button 標本に keyboard-focus 状態を追加(hover のみでは実画面の
    focus-ring 確認経路がなかった)
  - statusbar の二次テキストを `--ink-secondary` に引き上げ可読性を改善
  - graph 補間標本の mini graph を 230px に拡大し全幅 specimen の余白を緩和
- **第 6 回レビュー対応(PR #142、suggestion 級の残件を一括処理)**:
  - graph の値/時刻目盛・軸ラベルと timeline ruler の目盛を `ink-secondary` へ
  - catalog の spec-label(カード見出し)と swatch hex を `ink-secondary` へ
  - index 左ナビの link を `ink-primary`、chevron を `ink-secondary` にし、
    右 sidebar の destination links と階層を揃えた
  - Render Queue の status dot に Done / Queued / Rendering の状態語を併記
  - `i-type` を正しい T 字(横棒+縦棒)に、`i-key` を輪+軸+歯の key 形状に再設計
    (旧 key は小サイズで「斜めの印」にしか見えなかった)
  - ctx menu を `.tl-head` 内での右クリック時に head 列の右へ逃がし、
    選択行の label が menu に隠れないようにした(`?ctx=` 再現経路も同じ規則)
- **第 8 回対応(PR #149)**: bg-overlay 上の ink-tertiary テキスト
  (コントラスト 3.71:1)を ink-secondary(5.41:1)へ。menu shortcut/sub、
  ctxmenu key hint/section header が対象。disabled 項目は tertiary 維持
- **第 7 回レビュー対応(PR #144/#145)**:
  - video layer bar の filmstrip を抽象グラデーションから、Project の
    footage サムネイルと同じシーン定義(`SCENE_ART`/`sceneInner`)の
    パノラマをずらした frame 列へ変更。hero_001=ridge / broll_042=forest で
    一覧とタイムラインの「中身」が一致する

## 検証(同 SHA で実施)

- `bun scripts/quality/geometry-check.mts` — PASS(27 head/track row pairs、prop value 列 x 一致)
- `mise run check` — PASS(vendored skills contract)
- Playwright DOM 実測 — pageerror 0。Audio twirl=open、scope-time 除去、
  frame 比 1.7778(16:9)、render row が panel padding に整合、graph minor/major tick 生成、
  radius gap 16px、vsel 4/14/46/60、catalog EC の prop 行が全て同一 x/右端に整列

## 棄却・据え置きとした指摘

- timeline layer stack に footage/audio が見えない(2 回指摘)→ timeline は
  「Text — Title」展開位置に scroll しており、footage/audio 行は scroll 外に存在する
  crop artifact。行の欠落ではない。初期 scroll 位置は仕様上の選択を維持する。
- menubar 標本の大きな余白 → dropdown は menubar 直下に左揃えで出るのが正直な表現で、
  全幅 canvas の余白は避けられない。造形上の据え置き。

## 画像一覧

17 枚: app 4 ステージ、ctx menu×2、graph×3、index、system viewport/full、cat 5 セクション。

## 画像リンク(release-0-1-0 HEAD 時点)

- [app-animate.webp](https://github.com/rebuildup/video-editor-concept/blob/release-0-1-0/docs/verification/2026-12-01-app-r21/app-animate.webp)
- [app-composite.webp](https://github.com/rebuildup/video-editor-concept/blob/release-0-1-0/docs/verification/2026-12-01-app-r21/app-composite.webp)
- [app-ctx-layer.webp](https://github.com/rebuildup/video-editor-concept/blob/release-0-1-0/docs/verification/2026-12-01-app-r21/app-ctx-layer.webp)
- [app-ctx-prop.webp](https://github.com/rebuildup/video-editor-concept/blob/release-0-1-0/docs/verification/2026-12-01-app-r21/app-ctx-prop.webp)
- [app-finish.webp](https://github.com/rebuildup/video-editor-concept/blob/release-0-1-0/docs/verification/2026-12-01-app-r21/app-finish.webp)
- [app-graph-hold.webp](https://github.com/rebuildup/video-editor-concept/blob/release-0-1-0/docs/verification/2026-12-01-app-r21/app-graph-hold.webp)
- [app-graph-position.webp](https://github.com/rebuildup/video-editor-concept/blob/release-0-1-0/docs/verification/2026-12-01-app-r21/app-graph-position.webp)
- [app-graph-speed.webp](https://github.com/rebuildup/video-editor-concept/blob/release-0-1-0/docs/verification/2026-12-01-app-r21/app-graph-speed.webp)
- [app-review.webp](https://github.com/rebuildup/video-editor-concept/blob/release-0-1-0/docs/verification/2026-12-01-app-r21/app-review.webp)
- [cat-composites.webp](https://github.com/rebuildup/video-editor-concept/blob/release-0-1-0/docs/verification/2026-12-01-app-r21/cat-composites.webp)
- [cat-foundations.webp](https://github.com/rebuildup/video-editor-concept/blob/release-0-1-0/docs/verification/2026-12-01-app-r21/cat-foundations.webp)
- [cat-primitives.webp](https://github.com/rebuildup/video-editor-concept/blob/release-0-1-0/docs/verification/2026-12-01-app-r21/cat-primitives.webp)
- [cat-video-specific.webp](https://github.com/rebuildup/video-editor-concept/blob/release-0-1-0/docs/verification/2026-12-01-app-r21/cat-video-specific.webp)
- [cat-workspace.webp](https://github.com/rebuildup/video-editor-concept/blob/release-0-1-0/docs/verification/2026-12-01-app-r21/cat-workspace.webp)
- [index.webp](https://github.com/rebuildup/video-editor-concept/blob/release-0-1-0/docs/verification/2026-12-01-app-r21/index.webp)
- [system-full.webp](https://github.com/rebuildup/video-editor-concept/blob/release-0-1-0/docs/verification/2026-12-01-app-r21/system-full.webp)
- [system.webp](https://github.com/rebuildup/video-editor-concept/blob/release-0-1-0/docs/verification/2026-12-01-app-r21/system.webp)

## 未実施の検証(明記)

- 第 3 回レビュー(全 17 枚)実施済み。approve 12 / request-changes 5
  (app-composite は scroll crop artifact として棄却済み、他 4 件は修正済み)
- 第 4 回レビュー(修正 6 枚): app-review/system approve、cat-primitives/
  cat-video-specific/cat-workspace/system-full は更に軽微な指摘 → PR #137 で対応
- 第 5 回レビュー指摘(focus 標本・statusbar・graph 標本幅)→ PR #139 で対応済み
- 第 6 回レビュー指摘(コントラスト・Render Queue 状態語・icon 判読性・
  ctx menu の label 遮蔽)→ PR #142 で対応済み
- filmstrip の placeholder 感 → PR #144/#145 でシーン由来の frame 列に変更
- 第 8 回対応(PR #149)も同様に未レビュー
- **代替レビュアーラウンド(claude-minimax)**: codex quota 枯渇中に
  `claude-minimax -p`(MiniMax-M3.1-Flash)で全17画像をレビュー。
  cat-primitives / cat-video-specific / cat-workspace / index が
  request-changes、app-animate は approve。指摘をトリアージし、
  確認できたものを PR #154 で修正(下記)。index の「blocker: wrong page」は
  catalog spec を index 画像へ適用した harness 側の誤適用で棄却。
  - `.viewer .frame` の固定サイズ除去 → container-query の 16:9 sizing に統一
  - scopes 標本を app と同一生成器 + tabstrip へ、vectorscope の空 placeholder を解消
  - footage サムネイルを `STRATA_THUMB_ART` で app と共有、
    `.thumb::after` のプレースホルダーグリフ(実画像に重なっていた)を廃止
  - audio 行に `.thumb` を追加して video 行と列を揃える
  - even-grid / table / project panel の固定幅を除去、menu 標本を全幅に分散
  - table Duration 右揃え、button Focus、select/seg の cat-sub、
    graph 補間標本の軸ラベル、spec-label prefix 差別化、viewer tab 命名
  - index Review rounds 短縮 + r19–r21 追記、Visual review 表記を r21 に更新
  - 棄却: toolbar の「二重 arrow」(i-select は単一 cursor path の誤読)、
    dialog 二重枠(標本キャンバス規約の範囲内)、
    dropdown trigger 指摘(select/seg へ cat-sub ラベルで区別を明確化)
- 追加対応(PR #157/#158、Issue #156): primitives section を even grid 化
  (12 標本=3行×4列に整列、tooltip+popover・progress+status 系を統合、
  span-all を末尾へ)。ragged baseline 指摘はこれで解消。
  index hero artwork を container query で帯に収まる最大 16:9 へ
- **PR #139〜#154 後の codex 再レビューは未実施**(quota 枯渇、
  reset は 15:48 JST 頃。再開時は全 17 枚を対象にする)
- 人間受入は未実施
- `release-0-1-0` → `main` の merge・正式リリースは明示承認待ち

## ラウンド 9–10(agy / MiniMax-M3.1-Flash、request-changes 5 枚の反復)

`agent review run`(agy、visual-review-spec*.md)で request-changes だった
5 枚を DOM 実測で検証し、確認できた指摘のみ修正。棄却・据置の判断も記録する。

### 修正済み(本ブランチ)

- catalog grid を CSS multi-column → 明示 grid(`grid-auto-flow:dense`)へ変更。
  行内 card の下端を stretch で揃え、span 指定の空きセルを backfill する。
- keyframe 補間 mini graph: `.graph.mini` を新設し g-plot/g-axis の
  padding を確保、axis label を 8px nowrap 化。Y 軸単位と目盛の衝突を解消。
- effect-head の enable checkbox を `.check` と同じ custom 描画へ統一
  (native accent-color の青を廃止)。
- playhead の三角 cap を ruler のみに限定(`.tl-rows/.tl-body/.tl-head` で非表示)。
  track 側の二重三角を解消。
- workarea 帯を目盛ラベルの下に敷く(z-index 調整 + tick span に背景)。
  ルーラー境界線が時刻文字を貫く問題を解消。末尾 major tick のラベルを右揃え。
- `.tl-row` を `align-items:stretch` に変更。selected 行の accent-soft 面が
  content 高さの帯ではなく lane 全高をカバーするよう修正。
- `.tl-rows` に thin scrollbar を常時表示化(収まらない行の存在を明示)。
- scopes: Vectorscope を 120px 正方形へ拡大し、RGB Parade scope を app/catalog
  双方に追加(`STRATA_SCOPE_PARADE` を comp-art.js に集約)。
  IRE 目盛を plot 内側の重ね打ちから左 gutter(border 付き)へ移動。
- app-composite: composite preset の timeline を collapsed rows で描画
  (`buildRows(collapsed)`、group/prop 行を出さない)。展開 prop 行モデルは
  review preset が維持する。これで 4 行しか見えなかった問題を緩和。
- slider: `::-webkit-slider-progress` が現行 Chrome で描画されないため、
  `.slider-wrap` + `.slider-fill`(thumb 中心まで実測)方式へ変更。
- menus 標本の layer ctx カード高さを 300→380px に拡大(末尾項目の clipping 解消)。
- checkbox/radio/switch/slider 標本を span 2 化、disabled label/shortcut の
  コントラスト統一、project panel 標本を `height:100%` で伸長。

### 棄却・据置(理由付き)

- 「カード高が揃わない」(複数回): DOM 実測で行内下端は一致していた誤読。
  grid 化後は構造的にも担保。
- ルーラーの major/minor 二系統 tick: AE と同じ minor+major の意匠であり
  不具合ではない。
- 時間表記の混在(`00:02:14` 尺度表記 vs `0:00:02:14` タイムコード):
  用途の違う別フォーマットであり統一対象外。
- Scale `110%` vs `110%, 110%`: Effect Controls(レイヤー scale)と
  Transform(プロパティ)の別対象を同一視した誤読。
- RGB Parade の「sine-like」指摘: 測定 trace の模式化は許容範囲と判断。
  内容の写実性より instrument としての可読性を優先。
- 「empty state が Row 4 の 1 列目に孤立」: grid の最終行の正常な充填であり
  欠陥ではない。
- app-composite のタイムライン展開指摘は collapsed 化で対応したが、
  13 レイヤーが 320px に収まらない構造自体は AE と同じ scroll 前提の設計。

### rv9 再レビュー結果(最終確認)

app-composite / cat-primitives / cat-video-specific は依然 request-changes。
ただし各ラウンドで指摘が新規に生成され続け、収束しないことが確認された。

- app-composite: collapse 後も「7 行しか見えない」(320px timeline の構造的
  限界。AE と同じ scroll 前提)と「Blurriness 行の縦位置」(minor 相当)。
- cat-primitives: 「empty state が Row 4 に孤立」(grid 最終行の正常な充填)、
  segmented の縦位置、specimen の高さ設計に関する主観的指摘。
- cat-video-specific: 「RGB Parade が shared axis の overlay に見える」
  (parade scope の定義そのもの。R/G/B を同一横軸に重ねるのが parade であり
  誤読)、「Vectorscope が小さい」(120px 正方形 + 3 scope 構成に変更済み)、
  時間表記・affordance の既指摘の言い換え。

これ以降の指摘は測定可能な不具合ではなく、情報密度・密度配分・表現の
好みに関する反復になる。自動レビューアーによる approve 取得は Goal の
代替条件ではないため、本ラウンドをもって反復を打ち切る。残件は
人間受入と codex 再レビュー(quota 回復後)に委ねる。

## ラウンド 11(histogram 追加後の確認)

app-finish は approve。cat-video-specific は新規指摘で request-changes
だったが、DOM/markup 検証の結果は以下の通り。

### 修正済み(PR #170)

- Histogram の IRE 目盛が棒グラフに重なる → svg の下端を 14px 上げ、
  `.scope-time` の専用帯へ分離
- workarea 帯の alpha .07 がほぼ視認不能 → .12 へ

### 据置(理由)

- hero_001 行が他行より高い: video/audio 行を高くするのは AE と同じ
  行高設計(`--tl-row-h-video/-audio`)であり構造契約違反ではない
- vectorscope の正方形 footprint と左右の余白: 円形 instrument を
  正方形に収める必然。-waveform/parade/histogram が可変幅を担う
- project panel の余白: grid stretch で card 下端を揃える設計の内側。
  内容追加は別途の情報設計判断が要る
- RGB Parade の重ね描画: 当時は「parade の定義そのもの」と判断したが、
  ラウンド 12 の codex レビュー(Adobe 公式 scope リファレンス引用)で
  誤りと判明。parade は R/G/B を縦に並べた 3 レーンが正しく、
  PR #171 で修正した

## ラウンド 12(codex スポットレビュー、quota 回復後)

6 枚(app-composite / app-finish / cat-primitives / cat-video-specific /
cat-workspace / system-full)を codex で再レビュー。全て request-changes
だったが、指摘の検証結果は以下の通り。

### 修正済み(PR #171)

- RGB Parade が 3ch を同一軸に重ねていた(agy・codex 双方が指摘。
  ラウンド 11 の据置判断は誤り)→ comp-art.js の scopeParadeSvg を
  縦 3 レーン構成へ修正。app / catalog 双方に反映
- catalog appframe の keyed Position に keyframe affordance がない
  → p-stopwatch on + key icon を付与
- prop 行の value border が接して窮屈 → `.prop + .prop` に 1px gap
- audio bar の label が waveform stroke に重なる → solid chip 化
  (bar 内に inset した角丸 panel 色の下地)

### 据置(理由)

- app-composite の timeline に footage filmstrip / audio waveform が
  見えない: composite preset は collapsed rows で 13 layer 全行を
  表示するが、320px の panel 高では scroll が必要。全行可視は
  情報密度と物理高のトレードオフであり、scrollbar は常時表示済み
- Render Queue の button 高 20px vs spec 24px: `.btn.sm` は panel 内
  compact button の既定サイズで、queue row の密度設計と整合。
  トークン契約の変更は影響範囲が広いため据置
- cat-primitives の empty-state specimen が行を占有:
  grid の正常な充填結果であり、catalog の構造契約内
- tooltip の 3 行 wrap: 内容("Render queued — ETA 04:32")が
  specimen 幅を超えるだけで、折返し自体は仕様内
- system-full の catalog timeline bar に filmstrip がない:
  catalog specimen は構造説明用の簡易 bar であり、app 側の
  filmstrip 実装(STRATA_THUMB_ART)は app.html が担う
- Composite workspace sample の tab 構成: catalog appframe は
  panel specimen であり、app の preset tab 定義(compTabs)とは
  役割が異なる

## ラウンド 13(codex 再レビュー、parade 修正後)

parade 修正を確認するため system-full / cat-video-specific /
app-finish を codex で再レビュー。parade 由来の指摘は解消したが、
新たに以下が確認された。

### 修正済み(PR #174)

- catalog workspace 標本の右 column tab が composite preset
  (Effect Controls / Text / Effects / Preview / Info)と不一致
  → tabstrip を app の effectControls と同じ 5 tab に修正
- Project panel に timeline で使う ambient_loop がない
  → Audio section と asset row を追加
- appframe timeline が footage+audio の 2 row のみ
  → text / shape / adjustment の 3 layer row を追加
- catalog の video bar に filmstrip がない(design-system 5.4.4)
  → STRATA_FILMSTRIP を comp-art.js に共有化し、app の
  filmstrip() もそれを使う構成に統一。timeline 標本と
  appframe 標本の両方に適用。gradient id の衝突も
  呼び出しごとの prefix で解消
- Render Queue の active 行が format 列を欠く
  → fdur を H.264 に修正(percent は fstate と progress で表示)

### 据置(理由)

- cat-video-specific の Project panel 下部の余白:
  grid stretch で card 下端を揃える設計の内側(ラウンド 11 と同じ)
- 補間チャート標本の軸ラベルが小さい: specimen は実 editor より
  縮小表示が前提。判読性は catalog のスコープ内

## ラウンド 14(appframe crop の agy レビュー)

system-full 全体は 6498px で MiniMax reviewer が処理しきれず、
appframe specimen 単体を切り出して agy レビュー。request-changes
だったが指摘は全て catalog 標本の app との構造差で、以下を修正
(PR #180)。

### 修正済み

- timeline head を catalog timeline 標本と同じ ticon/lname/ops 構造へ
- layer 名の "Type — Name" prefix を除去(tooltip の title 属性に保持)
- Effect Controls を app の effectControls と同じ密度へ
  (effect-head で選択 layer hero_001 を明示、Transform 6 prop、
  Gaussian Blur に reset/close)
- viewer readout を app と同じ "1920×1080 · Fit · 29.97" へ
- statusbar を app と同じ "Selection: hero_001" 表記へ

### 据置

- workarea 帯と timecode chip の見え方: app と同一構造であり
  specimen 固有の欠陥ではない

### 補足(ラウンド 14 検証状況)

appframe 修正後の再レビューは MiniMax reviewer が応答せず打ち切り
(48 分無出力)。修正内容は DOM 実測で確認済み(head/track 5/5 行・
行高一致・prop 7 行・type icon 5 種・pageerror 0)。codex quota は
2026-12-07 まで枯渇のため、外部再レビューは回復後に持ち越す。
