# r21 verification — release-0-1-0 @ 7b3a741

対象 SHA: `7b3a741`(PR #129 merge 後の release HEAD)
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

## 未実施の検証(明記)

- **r21 修正後画像の再レビューは codex quota 制限で一部未実施**。
  第 1 回レビュー(全 17 枚)と第 2 回(枠組み修正後・quota 切れで 12 枚 unverified)
  の JSON は `reviews/` に記録。quota 回復後に残りを再実行する。
- 人間受入は未実施
- `release-0-1-0` → `main` の merge・正式リリースは明示承認待ち
