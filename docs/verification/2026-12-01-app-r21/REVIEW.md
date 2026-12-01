# r21 verification — release-0-1-0

対象 SHA: 画像は release-0-1-0 の最新 mockups から継続的に再撮影しており、
現行の webp は `bcc0955`(PR #161)時点の mockups に対応する。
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
