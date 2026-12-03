# STRATA §1.16 再設計 round 4 — 操作体系の構造比較と採用

Issue #347 の round 4 指示(PR #373 merge `f89f2a7` 後の正本 `design-system.md` §1.16・§5.4.3)に基づき、現行 Inspector の局所修正を繰り返さず、構造の異なる代表試作を実寸で比較して採用案を決定・統合した記録。

- before: `f89f2a7`(prop-cluster anim/rest 構造)の実レンダリング
- after: 本 working tree(採用構造 = blocks)
- 比較は同一制作データ・同一 viewport(1600×900)・同一 URL 条件

## 正本の評価条件(§1.16 受入 + round 4 レビュー)

構造的に異なる代表試作を少なくとも 1 案、実寸で比較し、次を評価する:

1. 初見の操作発見(discoverability)
2. 軸の対応(axis correspondence)
3. 反復操作位置の安定性(keyframe add/remove で位置が動かない)
4. 詳細への到達(reach to details)
5. 占有面積(area)
6. 可読性(readability)

Tab・input・選択 surface の角丸は固定値ではなく親子関係で評価する。2 カラムや corner-radius の値を前提にしない。一時試作は恒久 variant として残さない。

## 試作 3 案(構造的に異なる)

いずれも `?ecproto=` の一時経路で実装し、比較後に撤去した。DOM 構造・CSS は本採用物と同一で、描画分岐だけが異なる。

| 試作 | 構造 |
| --- | --- |
| `rows` | 従来の安定縦列。label→affix→value の flex 行をそのまま縦に並べる(基準) |
| `grid` | `.pg-rows` の subgrid で `[label \| affix \| X \| Y]` の共有列系を導入。vec の X/Y を列位置へ対応付け、scalar は列 3-5 を占める |
| `blocks` | grid の列系に加え、意味 subgroup の caption(`.pb-cap`: Placement/Shape/Appearance/Hierarchy、Content/Style)と関連値の同行配置(`.ppair`: Font+Size)を持つ |

実寸画像: [proto/](proto/) — `rows-*` / `grid-*` / `blocks-*` × composite/footage/audio/expand の 11 状態(1600×900 PNG)。

## 実寸比較の実測(DOM geometry、1600×900)

| 観点 | rows | grid | blocks(採用) |
| --- | --- | --- | --- |
| X 列の x 座標(全 vec 行) | **2 系統に分散**(例: 1511 / 1481 — label 長で値開始がずれる) | 単一(1436) | 単一(1436) |
| Y 列の x 座標 | 2 系統(1548 / 1526) | 単一(1518) | 単一(1518) |
| 行高 | 22px 均一 | 22px 均一 | 22px 均一 |
| keyframe 状態での位置 | affix のみ変化・位置不変 | 同左 | 同左 |
| 意味 subgroup の可視性 | なし(全行同列) | なし | caption で Placement/Shape/… を表示 |
| 関連値の関係 | なし | なし | Font+Size を `.ppair` で同行配置 |
| EC 内容高 | 収まる(788px) | 収まる | 収まる(pair が caption 分を相殺) |

補足実測:

- `?layer=Footage — hero_001`: rows は X 列が 2 系統、blocks は `Placement/Shape/Appearance/Hierarchy` の 4 caption + 単一 X/Y 列
- `?layer=Audio — VO_take3`: descriptor group が EC_BLOCKS 未定義のため caption 無しの `.pg-rows` へフォールバック(列系は同一)
- keyframe を持つ Position/Scale/Opacity と持たない Anchor Point/Rotation が同一の X/Y/affix 列を共有することを全試作で確認(配置は descriptor の意味のみから決まり、keyframe 状態は操作状態に留まる — §5.4.3)

## 評価と採用根拠

| 評価条件 | 判定 |
| --- | --- |
| 初見の操作発見 | blocks > grid > rows。caption が「ここに何の操作群があるか」を名付け、pair が Font+Size の同一文脈を示す。rows は 10 行の無差別な列で、どこから触ればよいかは行 label の読み取りに依存する |
| 軸の対応 | grid = blocks > rows。X/Y が全行で同一 x に立つのは列位置で実現され、rows では label 長により X 開始が 30px 以上ぶれる |
| 反復操作位置の安定性 | 全案同等(keyframe 状態は affix icon のみ変化)。ただし blocks は配置の根拠が「意味」にあるため、今後 prop が増えても keyframe の有無で並びが揺れない構造保証が明確 |
| 詳細への到達 | 同等。section disclosure(既定 open/shut)は全案共通で、caption は深さを増やさない |
| 占有面積 | rows = grid < blocks(僅差)。caption 6 個の高さは Font+Size の pair 化で相殺され、EC パネル(788px)内に収まることを実測 |
| 可読性 | blocks > grid > rows。意味のまとまりに名前が付き、行は 22px・列は固定で走査しやすい |

**採用: blocks**。grid は blocks の真部分集合(同じ列系で caption/pair を欠く)であり、rows は軸対応と意味配置の両方で劣る。正本 §5.4.3「関連する軸・数値・選択肢を意味に応じて空間配置」「keyed/keyable は操作状態であり配置軸ではない」を最も直接に満たすのは blocks である。

## Tab・input・選択 surface の角丸評価(親子関係)

今回の構造変更は Inspector の prop 配置のみで、tab・入力面・選択 surface の造形は変更していない。親子関係の契約は geometry-check が継続して実測する:

- `tabCorners`: active tab の上辺角丸 + foot(継ぎ目)と内容面の同色連続(vtabs/etabs)
- `selection-surface`: 選択は面+明度+inset 輪郭、左端 bar を使わない
- `value-chrome`: 値セルは枠なし、編集可能な値のみ hover/focus で操作面

いずれも変更後の全 15 ケースで PASS(後述)。角丸の固定値ではなく「親と子の輪郭が連続する」ことを computed style で検査しており、今回の列構造とは独立に成立する。

## 変更ファイル

- `mockups/app.html` — `?ecproto=` 一時経路を撤去し blocks を常時適用。`ecGroupBody`→`ecPropsBlocks`、`ecAuxRows` は常に `.pg-rows` で包み metadata/mask/effect 行も同じ列系へ。`inspProp`(旧行経路)を削除
- `mockups/css/ui.css` — `.pg-rows`/`.pb-cap`/`.ppair`/`.ppc` を採用構造として確定(comment を試作→採用へ)。`.prop-cluster` の hairline 規則を削除
- `mockups/js/ui-kit.js` — `pvVec` の link icon を末尾の軸セル内側へ畳む構造に統一(`.pv-v` が grid item になると兄弟 `.pv-link` は列を持たず配置を失うため。app.html の `pgVec` と同一構造)
- `mockups/system.html` — workspace 標本の EC を pg-rows/pb-cap/ppair 構造へ、property-row 標本を `.pg-rows`+caption へ、Masks 補助行を `.pg-rows` で包む
- `scripts/quality/geometry-check.mts` — prop-cluster 契約を撤去し、採用構造の契約へ改訂(後述)

## 契約検証

`bun scripts/quality/geometry-check.mts` — **PASS**(15 ケース、違反 0)。`mise run check`(vendored skills contract)も PASS。

geometry-check の改訂内容(固定構造ではなく意味構造の契約):

- `prop-trail`: 整列単位を `.prop-cluster` から `.pg-rows`(共有列系)→ section → panel の最も近いまとまりへ。`.ppair` のセルは行を分割する部分格子なので trailing-edge 契約の対象外とし、セル内部は `prop-affix` の順序契約で検査
- `prop-axis`(新規): `.pg-rows` 内で vec の X/Y がそれぞれ単一の列 x を共有し、X が Y の左にあることを実測
- `prop-affix-col`(新規): 同一 `.pg-rows` 内で affix(stopwatch)列が行間で揃うこと = keyframe 状態が配置を変えないことの DOM 証拠
- `prop-block`(新規): caption が空・行無し caption を持たないこと
- `affixState`/`keyableLabels`/`propRows`: `.ppair` を `.ppc` セル単位へ展開して 3 状態照合・3 セル検査を継続
- `tabCorners`/`selection-surface`/`value-chrome`/`ec-scope`/`vsel-scope`/`ec-disclosure`/`graph-scope` 等の既存契約は変更なしで維持

## DOM 実測(probe、1600×900)

- Title EC: `.pg-rows` 内の全 vec 行で X=x=1436・Y=x=1518 が一致。affix 列も単一
- `?layer=Footage — hero_001`: 4 caption(Placement/Shape/Appearance/Hierarchy)、prop 11 行、X/Y 単一列
- `?layer=Audio — VO_take3`: caption 無し `.pg-rows`(フォールバック)、prop 2 行
- Source Text: `Content`/`Style` caption、Font+Size が `.ppair` 1 行
- 全 prop 行高 22px、EC panel-body scrollHeight=clientHeight=788(溢れなし)
- `system.html`: pg-rows 4 箇所(cat-props 標本・Source Text・Transform・Masks)で X/Y 単一列を確認

## 状態遷移の証跡

before(`f89f2a7`)と after(本 tree)を同一 URL 条件で撮影。`cmp/before-vs-after-*.webp` は左=before、右=after。

| 状態 | before | after | 比較 |
| --- | --- | --- | --- |
| composite(Title 選択) | [before/app-composite](before/app-composite.png) | [after/app-composite](after/app-composite.png) | [比較](cmp/before-vs-after-app-composite.webp) |
| Footage 選択 | [before](before/app-composite-footage.png) | [after](after/app-composite-footage.png) | [比較](cmp/before-vs-after-app-composite-footage.webp) |
| Audio 選択 | [before](before/app-composite-audio.png) | [after](after/app-composite-audio.png) | [比較](cmp/before-vs-after-app-composite-audio.webp) |
| solo | [before](before/app-composite-solo.png) | [after](after/app-composite-solo.png) | [比較](cmp/before-vs-after-app-composite-solo.webp) |
| animate(graph) | [before](before/app-animate.png) | [after](after/app-animate.png) | [比較](cmp/before-vs-after-app-animate.webp) |
| graph scoped(Footage) | [before](before/app-animate-scoped.png) | [after](after/app-animate-scoped.png) | [比較](cmp/before-vs-after-app-animate-scoped.webp) |
| graph scoped(Audio) | [before](before/app-animate-audio.png) | [after](after/app-animate-audio.png) | [比較](cmp/before-vs-after-app-animate-audio.webp) |
| finish / review | [before](before/app-finish.png) / [before](before/app-review.png) | [after](after/app-finish.png) / [after](after/app-review.png) | [比較](cmp/before-vs-after-app-finish.webp) / [比較](cmp/before-vs-after-app-review.webp) |
| hover(値の操作面) | [before](before/app-hover-value.png) | [after](after/app-hover-value.png) | [比較](cmp/before-vs-after-app-hover-value.webp) |
| focus(編集面 `.pv-e`) | [before](before/app-focus-edit.png) | [after](after/app-focus-edit.png) | [比較](cmp/before-vs-after-app-focus-edit.webp) |
| vec hover(X/Y 面) | [before](before/app-vec-hover.png) | [after](after/app-vec-hover.png) | [比較](cmp/before-vs-after-app-vec-hover.webp) |
| section 展開 | [before](before/app-expand-section.png) | [after](after/app-expand-section.png) | [比較](cmp/before-vs-after-app-expand-section.webp) |
| 編集 commit(`.pv-e` 入力) | [before](before/app-edit-commit.png) | [after](after/app-edit-commit.png) | [比較](cmp/before-vs-after-app-edit-commit.webp) |
| tab focus | [before](before/app-tab-focus.png) | [after](after/app-tab-focus.png) | [比較](cmp/before-vs-after-app-tab-focus.webp) |
| catalog | [before](before/system.png) | [after](after/system.png) | [比較](cmp/before-vs-after-system.webp) |

注: `app-edit-commit` は `.pv-e` 入力面への入力→DOM 反映を示す模擬状態であり、keyframe モデルへの反映を意味しない。

## 構造比較の試作画像について

`proto/` の画像は比較時点の一時経路(`?ecproto=`)で撮影した実寸レンダリング。採用後の確定構造(label→affix→value の読み順に列を揃えた最終形)は `after/` が示す。比較評価の数値は最終構造の DOM 実測に基づく。

## 撮影条件

- viewport 1600×900、deviceScaleFactor 1。playwright(Chrome channel)で PNG 撮影
- before: `f89f2a7` の git worktree(port 8472)、after: 本 working tree(port 8471)。proto: 同一 working tree の `?ecproto=` 一時経路(port 8471)
- 操作状態(hover/focus/edit/expand/tab-focus)は playwright の実入力で遷移させてから撮影
- `cmp/*.webp` は PIL で before|after を横連結し lossless WebP 化

## 限界

- 画像の目視評価はこの環境では行えないため、評価は実寸レンダリングの DOM 幾何実測(列 x 座標・行高・領域高・computed style)に基づく。画像は同一条件の証跡として保存し、目視レビューは利用者受入に委ねる
- Figma の実機観測は得られていない(前ラウンドと同じ限界。公式資料での代替観測は `docs/research/production-tool-selection-inspector.md` に記録済み)
