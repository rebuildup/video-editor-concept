# STRATA component system — §1.13 受入契約の検証

結論: §1.13 の要求に基づくコンポーネント体系の再構成を `mockups/css/tokens.css` / `mockups/css/ui.css` の共有 baseline として採用した。既定 render は `current` で、slate は `css/variants/slate.css` に保存した比較案である。採用の記録は design-system.md §1.14。

対象 SHA: `884a67a`(release-0-1-0 HEAD = PR #345 merge commit)。本書と WebP/mp4 はその SHA の working tree で撮影した。Issue #337 の Work Unit 構成: #339 foundations+parts(PR #343)、#340 screens(PR #344)、#341 catalog(PR #345)。

## 条件

- データ: `mockups/app.html` の共有モデル(Main_Comp、4 秒、29.97fps)。variant・画面間で機能・行モデル・時刻モデルを変えない
- viewport: 1600×900、deviceScaleFactor 1、lossless WebP
- stage: `composite` / `animate` / `finish` / `review`
- 操作状態: Solo は `?solo=Text — Title`、context menu は `?ctx=layer`、graph 状態は `?prop=scale&gmode=value&sel=1&interp=bezier`
- 撮影: `scripts/mockups/capture.sh`(既定 current の代表画面)と playwright による同一条件 state 収録。section WebP は `system.html` の h2 区切りを clip した実寸標本

## slate → current の設計差

視覚言語(無彩色の明度階層・`#7aa2ff` accent・浮遊面の影)は slate の方向を共有 baseline へ昇格させたもので、差分は主に**所有権と部品の内側構造**にある。

| 層 | slate(比較案) | current(採用) |
| --- | --- | --- |
| token | role 値を `slate.css` が上書き。部品参照は旧 token 名に依存 | 3 段階層 `--p-*`(primitive)→ role(`--bg-*`/`--ink-*`/`--line-*`/`--accent`/semantic)→ part(`--btn-*`/`--menu-*`/`--input-*`/`--selected-*`/`--focus-ring`)。variant は role tier までを上書きし part tier は共有 |
| 状態の分離 | hover/pressed/selected が面色の使い回し | `--bg-hover`/`--bg-pressed`/`--bg-selected`/`--bg-overlay` を意味で分離。同値でも token を区別する |
| inspector 値 | 全行が同一の `.p-value` 表現 | 性質別 typed value: `pv-num`(単位分離)/`pv-color`(swatch+hex+eyedropper)/`pv-choice`(label+chevron)/`pv-text`(sans)。3 列 grid 契約は不変 |
| timeline head | 操作アイコンが inline 11px で密集 | opcol を 16px cell・12px icon に統一。`.tl-wide` head 幅は current 320px / signal 系 288px |
| project panel | footage 行が name 主体の単一表現 | `.footage.media` で thumb + `fbody`(name) + `fmeta`(type/size/duration)に分離 |
| catalog | 手書きに近い標本と旧ワークスペース構造 | `system.html` が共有 token・部品・構造規約を使う評価面。値・寸法・状態は `data-tok`/`data-space`/`data-type`/`data-radius` から導出。token hierarchy 標本を追加 |

DOM・配置・menu 構造・行モデル・URL param は signal から継承したまま不変。

## 参照原則 → 実装対応

根拠は `docs/research/modern-desktop-tool-references.md` §3 と ADR-0005。§1.13 の要求(部品が造形と操作状態を所有する、局所 CSS の積み重ねを完成形としない)に照らした対応は次の通り。

| 参照原則 | STRATA での実装 | 判断根拠 |
| --- | --- | --- |
| 面は role ごとの 1 値(T3Code) | `--p-n0`〜`--p-n6`/`--p-n-press`/`--p-n-sel`/`--p-n-ov` の neutral ramp から role を導出。app/panel/raised/sunken/overlay/hover/pressed/selected が別 token | 面の明度差は「奥行き」ではなく領域の種類を表す。pressed は hover より一段沈め、selected は hover と別の段にして「選ばれている」を区別する |
| 意味色は fg/surface/foreground の組(T3Code) | `--ok`/`--warning`/`--danger` と対応する soft 面 token を維持し、状態表現が token だけで成立 | 色だけを情報の唯一の手掛かりにしない、の裏返しとして soft 面を用意する |
| 選択は中立面 + 強調(T3Code sidebar) | `--bg-selected`(中立面)+ `--selected-bg`/`--selected-bar` の part token。accent は bar・border・focus に限定 | accent を選択・現在時刻・keyframe・playhead・focus の意味記号に温存する。分類色(`--p-cls-*`)は accent の色相から離し、選択と素材分類を見間違えない |
| 浮遊面は角丸+深い影+一段明るい面(Codex/T3Code) | menu/popover/dialog/tooltip/readout を `--bg-overlay` + `--radius-md` + `--shadow-popover` に統一。panel・行には影を使わない | 浮遊と docked の区別を elevation で行い、密度の規律(行内・panel 間に影を置かない)を保つ |
| 押下・hover・focus・disabled の物性(T3Code button) | part token `--btn-bg-hover`/`--btn-bg-pressed`/`--btn-fg`/`--btn-border`/`--focus-ring` と `--motion-fast`/`--ease-out`。`:active` の微小 scale、focus-visible のリング、disabled の opacity を部品規約として所有 | 「値が同じでも責務が違えば別 token」に従い、variant が role を変えても部品の状態表現が追従する |
| quiet な従属操作(Codex) | signal の情報設計を継承。表示切替は panel-head menu、頻度の低い viewer aid は `Aids` dropdown。新規の常時表示 control は増やしていない | 制作画面の情報密度を保ち、chrome を増やさない |
| 部品が状態を所有(§1.13 独自要求) | typed value・opcol・media 行・token hierarchy 標本を部品側の語彙として定義し、利用側は role を選ぶだけにする | 局所 CSS の積み重ねと variant 上書きを完成形としない、という受入条件への直接の対応 |
| フラットな layer bar の実物比較(§1.13) | layer bar は label 色 tint のフラット面(Cavalry/AE の label colour 運用)。slate↔current の同一条件 WebP で両案の実物を比較した | 立体的な gradient を再導入する根拠が得られず、識別性は tint + selected の accent 境界で足りると判断。3D 表現の再比較が必要になった場合は variant ではなく bar 造形の設計課題として扱う |

## 契約検証(機能・時間・状態モデルの維持)

- `mise run check`(vendored skills contract): PASS
- `bun run check:geometry`: PASS — 全 stage の行モデル・タブ一意性・prop 値位置など構造契約が成立
- rendered DOM の computed style / DOM probe で確認: token hierarchy 標本 24 cell 全てが `data-tok` で解決値を表示、`.tok-tiers` 3 列 8 行、`system.html` に横 overflow なし、console error なし
- `?play=1&vpath=1&vtan=1` で playhead が実時間で進み、viewer の comp art・選択枠が同じ時刻モデルで更新されることを probe で確認(`.playhead` left が 41.7%→91.7% に遷移)
- slate vs current composite の pixel diff は変化画素の 14.0%。同一 DOM の token 再塗装 + 部品内側構造の差であり、layout 契約は geometry-check が保証する範囲で一致
- `?variant=signal|slate|baseline|editorial|precision|workbench` の再現性は維持(variant は role tier のみ上書き)

## 成果物

### slate ↔ current 同一条件比較

- [slate vs current composite(横並び)](slate-vs-current-composite.webp)

| stage | slate | current |
| --- | --- | --- |
| composite | [slate](slate-composite.webp) | [current](current-composite.webp) |
| animate | [slate](slate-animate.webp) | [current](current-animate.webp) |
| finish | [slate](slate-finish.webp) | [current](current-finish.webp) |
| review | [slate](slate-review.webp) | [current](current-review.webp) |

操作状態:

| 状態 | slate | current |
| --- | --- | --- |
| solo | [slate](slate-composite-solo.webp) | [current](current-composite-solo.webp) |
| layer context menu | [slate](slate-composite-ctx-layer.webp) | [current](current-composite-ctx-layer.webp) |

### 既定 render(current)

- [index](index.webp) — mockup 一覧。既定 variant が current であることを示す
- [system](system.webp) / [system-full](system-full.webp) — component catalog 全体
- [app-composite](app-composite.webp) — 通常の合成状態
- [app-animate](app-animate.webp) — graph editor が timeline を置き換える状態
- [app-finish](app-finish.webp) — scope 帯と render queue
- [app-review](app-review.webp) — Preview / Info と再生用 timeline

### デザインシステム主要セクション

- [Foundations](system-sec-foundations.webp)(token hierarchy 標本を含む)
- [汎用プリミティブ](system-sec-primitives.webp)
- [複合コンポーネント](system-sec-composite.webp)
- [映像制作固有コンポーネント](system-sec-video-components.webp)
- [ワークスペース](system-sec-workspace.webp)

### 画面収録

- [playback-motion-path.mp4](playback-motion-path.mp4) — `?play=1&vpath=1&vtan=1` の約 14 秒。再生で playhead・timecode・comp art・motion path・速度 tangent が連動して動くことを確認できる

## 実画像評価の結果と残課題

- `scripts/quality/visual-review.sh`(quota 非依存の headless review 経路)を試行したが、実行環境の `claude` CLI が subscription の支払い状態により session を開始できず、全画像が `unverified` となった。verdict JSON は成果物として残していない
- 代替として、DOM probe(computed style・token 解決値・overflow・console error)・`bun run check:geometry`・同一条件 pixel diff(14.0%)で構造と token 解決を裏取りした。造形・色彩・情報階層の最終的な視覚評価は未実施であり、レビュー可能な環境での再評価を残課題とする
- `release-0-1-0` → `main` のマージと正式リリースは明示承認待ち
