# STRATA 視覚設計案の比較 — precision 選定

> **追記**: Issue #323–#328 の要求差分を受け、情報設計を再構成した `signal` が採用方向を更新した。最新の結論と成果物は `docs/verification/2026-12-02-signal-variant/SIGNAL-VARIANT.md` を参照。本書は 4 案比較時点の記録として残す。

結論: 同一の制作データ・同一の代表状態で比較した 4 案のうち、**precision** を STRATA の採用視覚方向とする。根拠は、プロ向けレイヤー編集で必要な時間軸の可読性と情報密度を保ちながら、面・線・数値の扱いを「計測器」として一段引き締められる点にある。editorial は読みやすさを優先するあまり timeline の情報密度を削り、workbench は素材 rail と inspector の分離を試したが timeline の横幅を失い、baseline は機能的だが視覚的な独自性が弱い。

対象 SHA: `a326ed04287cccca36d7f165dfb7397abd039625`(variant 実装と既定 precision 化の commit)。本書と WebP はその直後の commit に追加する。

## 条件

- データ: `mockups/app.html` の共有モデル(Main_Comp、4 秒、29.97fps、Text — Title 選択、graph editor 状態を含む)。variant 間で機能・行モデル・時刻モデルを変えない
- viewport: 1600×900、deviceScaleFactor 1、lossless WebP
- stage: `composite` / `animate` / `finish` / `review`
- 操作状態: 通常の合成状態を既定とし、Solo は `?solo=Text — Title`、context menu は `?ctx=layer` で個別に撮影
- 撮影: `scripts/mockups/capture-design-variants.sh`(variant 24 枚)と `scripts/mockups/capture.sh`(既定 precision の代表画面 7 枚)

## 比較

| variant | 主な差 | 実測で見えた差 | 評価 |
| --- | --- | --- | --- |
| baseline | r21 の構造・見た目。中立な暗色面、青系 accent、sans の property label | timeline は全幅 1600px、graphic 行 36px / video 行 64px。viewer frame は 721×406px。project/right/center の高さは 489px | 機能契約の基準として有効。ただし色・書体・密度の差別化が弱く、完成形の見た目としては物足りない |
| editorial | 面の明度差と角丸を増やし、文字・control・timeline 行を一段大きくする。mint accent、tab は下線式、viewer chrome は pill | menubar 30 / toolbar 44 / statusbar 24、control-h-sm 22、timeline graphic 行 40px / video 行 72px、footage 34px、radius 最大 12px。timeline は全幅のままだが同じ 320px に入る層が減る | 長時間の静かな作業には向くが、プロ編集で最も頻繁に見る timeline の情報密度を削る。装飾的な丸みも STRATA の「計測器」性とずれる |
| precision | 寒色の低明度面、シアン accent、mono uppercase の label/title、timeline 行を一段薄く、radius を 2/4/6 に抑える | menubar 28 / toolbar 40 / statusbar 22(baseline と同じ chrome 高さ)、timeline graphic 行 34px / video 行 62px / sub 行 18px、head-w 236px、radius-sm 2px。timeline は全幅 1600px、viewer frame は baseline と同じ 721×406px | 時間軸の横幅を保ったまま、同じ高さで読める層を増やせる。数値・時間・座標を読む列を mono に揃えられる。STRATA の「レイヤーと timecode の製品」として最も素直 |
| workbench | 色・部品は baseline に近く、project rail と inspector を全高(810px)にし、viewer と timeline を center column(1026px)へ閉じ込める | project/right は 810px、center は 1026px。timeline は x=253・幅 1026px になり、track 領域は baseline の約 1380px から約 806px へ減る。viewer frame の大きさは変わらない | 素材管理と編集面の分離は理解しやすいが、映像編集で最も横幅を使う timeline の時間分解能を失う。4 秒 comp の mockup では差が小さく見えても、実制作の長尺 timeline では不利 |

数値は rendered DOM の computed style / bounding box を Playwright で測ったもの。造形の最終判断は WebP の静止画と本書の比較に基づく。

## 代表画面(既定 precision)

- [index](index.webp) — mockup 一覧。既定 variant が precision であることを示す
- [system](system.webp) / [system-full](system-full.webp) — component catalog。採用方向の Foundations と部品状態
- [app-composite](app-composite.webp) — 通常の合成状態。全層が見える既定画面
- [app-animate](app-animate.webp) — graph editor が timeline を置き換える状態
- [app-finish](app-finish.webp) — scope 帯と render queue
- [app-review](app-review.webp) — Preview / Info と再生用 timeline

## variant 比較 WebP

stage ごとの同一条件画像。`solo` / `ctx-layer` は操作状態として分離している。

| stage | baseline | editorial | precision | workbench |
| --- | --- | --- | --- | --- |
| composite | [baseline](baseline-composite.webp) | [editorial](editorial-composite.webp) | [precision](precision-composite.webp) | [workbench](workbench-composite.webp) |
| animate | [baseline](baseline-animate.webp) | [editorial](editorial-animate.webp) | [precision](precision-animate.webp) | [workbench](workbench-animate.webp) |
| finish | [baseline](baseline-finish.webp) | [editorial](editorial-finish.webp) | [precision](precision-finish.webp) | [workbench](workbench-finish.webp) |
| review | [baseline](baseline-review.webp) | [editorial](editorial-review.webp) | [precision](precision-review.webp) | [workbench](workbench-review.webp) |

操作状態:

| 状態 | baseline | editorial | precision | workbench |
| --- | --- | --- | --- | --- |
| solo | [baseline](baseline-composite-solo.webp) | [editorial](editorial-composite-solo.webp) | [precision](precision-composite-solo.webp) | [workbench](workbench-composite-solo.webp) |
| layer context menu | [baseline](baseline-composite-ctx-layer.webp) | [editorial](editorial-composite-ctx-layer.webp) | [precision](precision-composite-ctx-layer.webp) | [workbench](workbench-composite-ctx-layer.webp) |

## 採用した Foundations / コンポーネント体系

選定方向の正本は `docs/concept/design-system.md` §1.10。実装は `mockups/css/variants/precision.css` で、`app.html` / `system.html` / `index.html` は `?variant=` 省略時に precision を適用する。`tokens.css` / `ui.css` は全 variant が共有する構造契約として残し、比較用に `?variant=baseline|editorial|workbench` を維持する。

precision の要点:

- surface / line / ink / accent / semantic / label を低明度の寒色系へ寄せ、accent は `#5fd0ff` に限定する
- panel title・section title・effect name・property label を mono uppercase に揃え、値・timecode・tick と同じ計測面として読む
- timeline は sub 18px / graphic 34px / audio 46px / video 62px、bar は 30/38/54px、head-w 236px にして、全幅 timeline のまま可視層を増やす
- radius は 2/4/6px、viewer chrome は 1px hairline の暗い translucent 面にする

## 検証

- `bun scripts/quality/geometry-check.mts --variant baseline|editorial|precision|workbench` — 4 variant すべて PASS。既定(precision)も PASS
- `mise run check` — PASS(vendored skills contract)
- Playwright DOM 実測 — `index.html` / `system.html` / `app.html` 4 stage の既定 variant はすべて `precision`、pageerror 0
- 未実施: 外部 visual-review・人間の受け入れレビュー。造形の最終確認は WebP を人が見る段階で行う

## 限界

- WebP は静止画であり、hover・drag・再生・実データ量での疲労までは測れない
- mockup の layer 数・尺は代表例であり、長尺 timeline や多数 footage を積んだ状態での密度差は別途確認が必要
- precision の mono uppercase は英数字ラベルを揃えるためのもので、日本語を含む長いラベルの可読性は catalog と app の実画面で継続して見る
