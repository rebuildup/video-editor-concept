# STRATA signal variant — 採用方向の更新

結論: Issue #323–#328 の要求差分に対し、precision の面・線・数値の基調を継承しつつ情報設計を再構成した **`signal`** を新しい採用方向とし、既定 render を signal に切り替えた。機能・時間モデル・行モデル・URL param の契約は変えず、操作の置き場所と情報の優先順位だけを組み替えた。

対象 SHA: `69b987e`(signal の既定化と design-system §1.11 の commit。variant 実装は `7c9f0c9`)。本書と WebP はその直後の commit に追加する。

## 条件

- データ: `mockups/app.html` の共有モデル(Main_Comp、4 秒、29.97fps、Text — Title 選択)。variant 間で機能・行モデル・時刻モデルを変えない
- viewport: 1600×900、deviceScaleFactor 1、lossless WebP
- stage: `composite` / `animate` / `finish` / `review`
- 操作状態: 通常の合成状態を既定とし、Solo は `?solo=Text — Title`、context menu は `?ctx=layer` で個別に撮影
- 撮影: `scripts/mockups/capture-design-variants.sh`(5 variant × 6 状態 = 30 枚)と `scripts/mockups/capture.sh`(既定 signal の代表画面 7 枚)

## precision → signal の実測差(composite stage)

| 指標 | precision | signal | 意図 |
| --- | --- | --- | --- |
| toolbar の直接 control 数 | 36(+Aids menu 8 項目) | 16 | 選択系だけを残し、表示切替を各 panel の menu へ |
| timeline head 幅 | 343px | 287px | IODS を行から外した分を時間軸へ返す |
| layer 名の実効幅 | 54px(省略多発) | 129px | 名前を一次情報に復帰 |
| timeline 領域幅 | 1256px | 1312px(+56px) | 時間分解能の回復 |
| IODS cell | 13 行分 | 0(footer readout へ) | 行の反復情報を文脈付き readout に集約 |
| Project 行 | 4 列の metadata 列 | メディア行(name + fmeta) | 名前の喪失を解消 |
| panel menu | なし | List 8 / Viewer 19 / Timeline 8 項目 | 隠すのではなく文脈へ移す |
| transport | toolbar 内 | timeline panel-head | 「時間を動かす」操作を時間軸の隣へ |
| 名前の書体 | mono | sans | mono は値・時刻・座標に限定 |

数値は rendered DOM の computed style / bounding box を Playwright で測ったもの。

## 設計判断

- **置き場所は文脈で決める**。toolbar は「何を選ぶか」(undo/redo・tool palette・stage)だけを担う。transport は時間軸パネルの head、viewer 表示切替は comp tab strip、timeline 表示切替は timeline panel-head に置く。いずれも既存の URL param(`?guides` `?unit` `?snap` 等)をそのまま更新するため、機能契約は不変。
- **Project パネルはメディア行**。素材・コンポジションの name を一次情報にし、type/size/duration は行内の副情報へ降ろす。sort・列表示は List Options menu が担い、`?psort`/`?pdir`/`?pcols` の param 契約を維持する。
- **timeline head は名前を優先**。IODS は行ごとの反復情報なので footer の選択 layer readout に移し、head を 344→288px に詰めて時間軸へ約 56px/行を返す。layer switch と transfer 表示は行に残す。
- **graph editor は操作帯を分離**。浮遊 `g-nav` を `g-bar` に再構成し、左に keyframe 編集(移動・Easy Ease・補間・Snap)、右に表示操作(fit・Options・Props・Auto-Z)を分ける。panel-head は「何を描くか」だけを担う。
- **タイポグラフィは役割で分ける**。名前・label は sans、値・時刻・座標・tick・軸は mono のまま。precision の mono uppercase を全面適用する方針を改め、パネル名の uppercase は wayfinding のためだけに残す。
- **アイコンと面の規約は据え置き**。24 grid・stroke-width 1.5・`currentColor`・既定 11px の契約は全 variant 共通で既に一貫しており、変更しない。`i-scope` の補助線のみ stroke-width 1 の破線で、視認性のための意図的な例外。

正本は `docs/concept/design-system.md` §1.11。実装は `mockups/css/variants/signal.css` と `mockups/app.html` の variant 分岐。

## 成果物

### 同一条件の variant 比較(5 variant × 6 状態)

| stage | baseline | editorial | precision | workbench | signal |
| --- | --- | --- | --- | --- | --- |
| composite | [baseline](baseline-composite.webp) | [editorial](editorial-composite.webp) | [precision](precision-composite.webp) | [workbench](workbench-composite.webp) | [signal](signal-composite.webp) |
| animate | [baseline](baseline-animate.webp) | [editorial](editorial-animate.webp) | [precision](precision-animate.webp) | [workbench](workbench-animate.webp) | [signal](signal-animate.webp) |
| finish | [baseline](baseline-finish.webp) | [editorial](editorial-finish.webp) | [precision](precision-finish.webp) | [workbench](workbench-finish.webp) | [signal](signal-finish.webp) |
| review | [baseline](baseline-review.webp) | [editorial](editorial-review.webp) | [precision](precision-review.webp) | [workbench](workbench-review.webp) | [signal](signal-review.webp) |

操作状態:

| 状態 | baseline | editorial | precision | workbench | signal |
| --- | --- | --- | --- | --- | --- |
| solo | [baseline](baseline-composite-solo.webp) | [editorial](editorial-composite-solo.webp) | [precision](precision-composite-solo.webp) | [workbench](workbench-composite-solo.webp) | [signal](signal-composite-solo.webp) |
| layer context menu | [baseline](baseline-composite-ctx-layer.webp) | [editorial](editorial-composite-ctx-layer.webp) | [precision](precision-composite-ctx-layer.webp) | [workbench](workbench-composite-ctx-layer.webp) | [signal](signal-composite-ctx-layer.webp) |

### 既定 render(signal)

- [index](index.webp) — mockup 一覧。既定 variant が signal であることを示す
- [system](system.webp) / [system-full](system-full.webp) — component catalog 全体
- [app-composite](app-composite.webp) — 通常の合成状態
- [app-animate](app-animate.webp) — graph editor が timeline を置き換える状態
- [app-finish](app-finish.webp) — scope 帯と render queue
- [app-review](app-review.webp) — Preview / Info と再生用 timeline

### デザインシステム主要セクション

- [Foundations](system-sec-foundations.webp)
- [汎用プリミティブ](system-sec-primitives.webp)
- [複合コンポーネント](system-sec-composite.webp)
- [映像制作固有コンポーネント](system-sec-video-components.webp)
- [ワークスペース](system-sec-workspace.webp)

### 画面収録

- [playback-motion-path.mp4](playback-motion-path.mp4) — `?play=1&vpath=1&vtan=1` の約 10 秒。再生で playhead・timecode・motion path・速度 tangent が連動して動くことを確認できる。

## 検証

- `bun scripts/quality/geometry-check.mts` — 既定(signal)および全 5 variant で PASS。head/track 行対応・ruler・prop value 位置・tab 数の構造契約は variant 間で同一
- `mise run check`(vendored skills contract)PASS
- menu の機能確認(Playwright): List Options の sort/column toggle、Viewer menu の toggle/radio、Timeline Display menu の unit/snap がいずれも正しい URL param を更新することを確認
- 既存 variant(baseline/editorial/precision/workbench)の描画に regression なし

## 未実施の検証

- 実制作データ・長尺 timeline での情報密度の主観評価(人間の受入判断に委ねる)
- 外部レビュアーによるレビュー(quota/認証状態に依存しない方針のため未実施)
- `release-0-1-0` → `main` の merge と正式リリース(明示承認待ち)
