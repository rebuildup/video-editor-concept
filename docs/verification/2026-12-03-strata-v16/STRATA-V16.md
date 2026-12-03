# STRATA §1.16 視覚言語・プロパティ UX 再設計 — 受入証跡

Issue #347 の 2026-12-03 差戻しに対し、正本 `docs/concept/design-system.md` §1.16 を受入仕様として current mockup を再設計した記録。before は基準候補 `7be7417`(round 3 採用時点)の実レンダリング、after は本 branch の working tree。比較は同一制作データ・同一 viewport(1600×900)・同一 URL 条件で撮影した。

対象 SHA: branch `347` の HEAD commit(本書を含む。mockup・証跡は同一 working tree で撮影・検証した。PR #369 の head を正とする)。

## 参照分析

`docs/research/production-tool-selection-inspector.md` を正とする。Figma / AE / Cavalry / Blender / T3Code / Codex の既存 baseline(`docs/research/pro-tool-ui-baseline.md`、`modern-desktop-tool-references.md`)を §1.16 の判断へ写像し、採用・不採用の理由を記録した。

## 採用内容

- **選択表現**: 左端 2px bar を全廃。list/tree/table/project media 行・timeline head/track・graph channel は対象自身の面+明度+`accent-line` 内側輪郭で示す。行は `--radius-sm` の面として一段内側へ寄せ、panel 端に接しない。solo は accent-soft 面+accent 輪郭で選択と区別
- **Tab**: 下線 accent を廃止し、上辺丸みの選択面(`--radius-sm`)へ。strip から一段浮く面として active を示す
- **Inspector**: `.prop` の固定 3 列 grid を廃止し、flex の order で label → keyframe affordance → value の読み順に。label は最小幅の列、affordance はその右の状態列、value は内容なりの幅で右端揃え。値セルは枠・well を持たず、編集可能な値のみ hover/focus で操作面(sunken+内側輪郭)を持つ。keyed は key icon、keyable は細い diamond、`pv-read` は secondary 文字で読み取り専用を区別
- **pv-vec**: X/Y を独立した scrub 面に分け、各面の先頭に軸ラベル(x/y)を表示。Scale は Figma の連動 icon に倣い末尾に link icon
- **選択対象別 inspector**: Effect Controls は共通 Transform 骨格の上に対象種類の section を載せる。`?layer=` で footage/null/adjustment/audio/text を切替え、timeline 選択・statusbar と同一の選択を指す
- **Radius 体系**: `--radius-xs`(3px)を値フィールド用に追加。操作面 sm(6px)・浮遊面 md(8px)の既存体系と整合させ、全面のカード化はしない
- **Catalog**: `system.html` は `js/ui-kit.js` の共有描画経路を維持し、prop 標本に link 付き vec と `pv-read` を追加。`?variant=current`(既定)で v3 がそのまま標本化される

## 旧 variant の保全

`focus` / `rails` / `deck` を含む旧 variant は §1.15 時点の構成を再現する。v3 の CSS は全て `html[data-variant="current"]` で scope し、DOM 分岐は `CURRENT_V3`(=`variant=current` のみ)で行う。`?variant=focus` 等では grid prop・左端 bar・下線 tab がそのまま再現される。

## 契約検証の改訂

`scripts/quality/geometry-check.mts` を新構造の保証へ改訂した。

- `prop-columns`(値の左端 x 一致)→ `prop-trail`(値の右端一致、0.6px 許容)。値幅は内容なりなので右端で揃うことを検査する
- `prop-affix` は variant で分岐。v3 は label → affordance → value の x 順を検査し、旧 variant は従来の「affix が値の左」を維持
- 追加(v3 のみ): `selection-surface`(選択に ::before 左端 bar を使わず inset 輪郭を持つ)、`tab-shape`(active tab が角丸を持ち下線 accent を持たない)、`value-chrome`(値セルが枠を持たない)
- head/track 行対応・ruler grid・tab 一意性・playhead 一致・waveform・scope 軸・selection=statusbar の既存契約は維持

実行結果(1600×900、全 stage):

| 対象 | 結果 |
| --- | --- |
| `current`(既定) | PASS — propTrail 右端 1584px で全 panel 一致 |
| `--variant=focus` | PASS(§1.15 再現を維持) |
| `--variant=baseline` | PASS |
| `--variant=workbench` | PASS |
| `--variant=rails` | PASS |

## 状態遷移の証跡

代表 Composite の状態を同一制作データ・viewport で遷移として記録する。before/after は同一 URL 条件。

| 状態 | before | after | 比較(左=before、右=after) |
| --- | --- | --- | --- |
| composite 通常 | [before/app-composite](before/app-composite.webp) | [after/app-composite](after/app-composite.webp) | [before-vs-after-app-composite](before-vs-after-app-composite.webp) |
| composite + timeline 展開 | [before/app-composite-open](before/app-composite-open.webp) | [after/app-composite-open](after/app-composite-open.webp) | [before-vs-after-app-composite-open](before-vs-after-app-composite-open.webp) |
| composite + layer context menu | [before/app-composite-ctx](before/app-composite-ctx.webp) | [after/app-composite-ctx](after/app-composite-ctx.webp) | [before-vs-after-app-composite-ctx](before-vs-after-app-composite-ctx.webp) |
| composite + solo | [before/app-composite-solo](before/app-composite-solo.webp) | [after/app-composite-solo](after/app-composite-solo.webp) | [before-vs-after-app-composite-solo](before-vs-after-app-composite-solo.webp) |
| animate(graph) | [before/app-animate](before/app-animate.webp) | [after/app-animate](after/app-animate.webp) | [before-vs-after-app-animate](before-vs-after-app-animate.webp) |
| finish | [before/app-finish](before/app-finish.webp) | [after/app-finish](after/app-finish.webp) | [before-vs-after-app-finish](before-vs-after-app-finish.webp) |
| review | [before/app-review](before/app-review.webp) | [after/app-review](after/app-review.webp) | [before-vs-after-app-review](before-vs-after-app-review.webp) |
| catalog | [before/system](before/system.webp) | [after/system](after/system.webp) / [after/system-full](after/system-full.webp) | [before-vs-after-system](before-vs-after-system.webp) |

選択対象別 inspector は新規状態として after のみ記録する(before は選択対象が Text — Title 固定だったため対応する before 状態は存在しない)。

| 状態 | after |
| --- | --- |
| Footage — hero_001 選択 | [after/app-layer-footage](after/app-layer-footage.webp) |
| Null — TitleRig 選択 | [after/app-layer-null](after/app-layer-null.webp) |
| Adjustment — Grade 選択 | [after/app-layer-adjustment](after/app-layer-adjustment.webp) |
| Audio — VO_take3 選択 | [after/app-layer-audio](after/app-layer-audio.webp) |

## DOM 実測(geometry probe、1600×900)

- prop 行: label → affordance → value の x 順が全行で成立。値セルの border は全て 0px、右端は panel ごとに一致(EC/Render Queue/Preview とも 1584px)
- pv-vec: 各面の幅は等分(例: Scale は X/Y 各 44.5px)、軸ラベル `x`/`y` が ::before で出る。link icon は Scale のみ
- 選択: `.li.selected`/`.footage.selected`/`.tl-row.selected .head` は ::before `content: none` + `accent-line` の inset 1px 輪郭。`.tl-row.soloed .head` は accent-soft 面 + accent 輪郭
- tab: active は `border-top-left-radius: 6px`、box-shadow は上辺・左右の hairline inset のみ(下線 accent なし)
- `?layer=Footage — hero_001` で EC は 11 行(Footage section + Transform)、`?layer=Null — TitleRig` で 8 行(Rig + Transform)に変わり、timeline 選択行と statusbar `Selection:` が同じ対象を指す

## 撮影条件

- viewport 1600×900、deviceScaleFactor 1。`playwright`(Chrome channel)で PNG 撮影し `cwebp -lossless` で WebP 化
- before: 変更前の working tree(port 8472)、after: 変更後の working tree(port 8471)。全状態で同一 URL パラメータ
- 状態: composite / `?tlopen=1` / `?ctx=layer` / `?solo=Footage — hero_001` / `?layer=<layer>` ×4 / `?stage=animate|finish|review` / `system.html`(viewport・fullPage)・`index.html`

## 残課題と境界

- 本証跡は構造・状態・寸法の契約と状態遷移を示すもので、視覚品質の最終判断は §1.16 の受入条件に基づく利用者評価に委ねる。利用者受入と main 昇格の承認境界は維持する
- 長尺・高密度 timeline の判読評価は round 3/最終候補の証跡(`2026-12-02-strata-ux-round3/`、`2026-12-02-strata-final/`)を基準候補の記録として保全し、本変更では行モデル・行高を変えていないため再評価は変更状態に限定する
- 値セルの hover/focus 操作面・vec scrub は静的 mockup の範囲であり、実際の編集 interaction は対象外
