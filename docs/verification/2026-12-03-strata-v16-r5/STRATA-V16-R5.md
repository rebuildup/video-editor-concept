# STRATA §1.16 再設計 round 5 — 最終視覚受入候補(面による意味 unit)の比較と採用

Issue #347 の round 5 指示(PR #374 merge `cb12b14` 後の正本 `design-system.md` §1.16・§5.4.3)と round 4 独立視覚レビューに基づき、caption 付き blocks が却下された理由(自明な群への見出しの重複による密度低下)を受け、コンパクトな共有列構成と、面・水平配置・段階的展開を使った意味 unit 構成を実寸で比較し、採用案を統合した記録。

- 比較対象: round 5 の 3 試作(`?ecproto=grid|units|flat`、いずれも一時経路で実装後に撤去)
- after: 本 working tree(採用構造 = flat を `surface` unit として常時適用)
- 比較は同一制作データ・同一 viewport(1600×900)・同一 URL 条件

## round 4 レビューの評価条件

1. 実コンテンツ占有高(見出し追加や幾何 PASS で代替しない)
2. 可視操作数(visible operation count)
3. 意味対応(semantic correspondence)
4. 段階的展開への到達(disclosure reach)
5. 位置安定性(position stability)
6. 静止状態での入力 affordance の識別可能性(Position/Scale の軸フィールド、Rotation/Opacity の関係、Text の Font/Size/Fill)
7. Tab の角丸・親子関係(geometry PASS だけに依らない)

## 試作 3 案(構造的に異なる)

| 試作 | 構造 |
| --- | --- |
| `grid` | `.pg-rows` の共有列 `[label \| affix \| X \| Y]` のみ。意味群・caption・面なしのコンパクト基準 |
| `units` | grid の列系に、2 項目以上の意味群へだけ caption(`.pb-cap`)を付ける。単独項目は caption 無し |
| `flat` | units と同じ群構成を caption ではなく面(`.pu`、subgrid で列を継承)で示す。単独項目は面を持たない |

`flat` と `units` の群割当は共通: Transform = Anchor Point+Position / Scale+Rotation / Opacity / Parent、Source Text = Text / Font+Size+Fill(pair)。`grid` は群構造を持たず全行が同列に並ぶ。

実寸画像: [proto/](proto/) — `grid-*` / `units-*` / `flat-*` × composite/footage/audio/expand/eface の 15 状態(1600×900 PNG)。

## 実寸比較の実測(DOM geometry、1600×900)

`contentBottom` = panel-body 上端から最後の可視 prop 行下端までの px。`offH` = 22px 行高から外れた行数。

| layer | grid | units(caption) | flat(面) |
| --- | --- | --- | --- |
| Text — Title | 329 | 384 | **313** |
| Footage — hero_001 | **352** | 404 | 358 |
| Audio — VO_take3 | 105 | 105 | 105 |

全試作で共通の実測:

- X 列 = x1436・Y 列 = x1518 の単一列(全 vec 行で一致)、affix 列も単一
- `offH = 0`(全 prop 行が 22px)、`.ppair` は flat/units のみ(Font+Size を 1 行化)
- keyframe 状態(keyed/keyable/非対象)は配置を変えない — affix の中身のみ変化

## 評価と採用根拠

| 評価条件 | 判定 |
| --- | --- |
| 実コンテンツ占有高 | flat ≦ grid +6px、units は全対象で最悪(Text +55 / Footage +52 vs flat)。caption は行高を直接消費し、round 4 レビューの密度指摘を裏付ける。flat は `.ppair` の行化で grid をも下回る(Text で -16px) |
| 可視操作数 | flat = units > grid。面・caption は操作面を増やさず、`.pv-e`/`.pv-vn`/choice/color の操作 affordance 数は全案同一 |
| 意味対応 | flat = units > grid。Anchor+Position・Scale+Rotation・Font/Size/Fill が視覚的にまとまる。grid は 10 行の無差別な列で、関連入力の空間配置がない |
| disclosure reach | 全案同等。section の既定開閉(Transform/Source Text=開、Masks/Effects=閉)は構造に依らず、Audio のような section の無い layer でも破綻しない |
| 位置安定性 | 全案同等(単一 X/Y/affix 列)。flat/units は群の切れ目が面で読めるため、prop 追加時も「どの群に属するか」が配置ルールから一意に決まる |
| 静止状態の入力 affordance | eface 採用(後述)。軸フィールドは X/Y 列位置+単位分離、Rotation/Opacity は scalar 面、Font/Size/Fill は pair+choice/color の形で区別可能 |
| Tab 角丸・親子関係 | 今回の変更は Inspector の prop 配置のみ。`tabCorners`/`selection-surface` 契約は全 15 ケースで PASS を維持 |

**採用: flat(面による意味 unit)**。grid は意味対応を持たず、units は caption の高さコストが実測で裏付けられた。flat は「面だけで群を示す」ことで caption の冗長なテキストを排しつつ、関連入力の空間配置(§5.4.3「関連する軸・数値・選択肢を意味に応じて空間配置」)を満たす。単独項目に面を付けない規則により、Opacity/Parent のような自明な単独行が不必要な容器に入らない。

## 採用後の追加修正(造形の実測に基づく)

- **`.pu` 面のトーン**: 当初 `.pu` は `--bg-sunken` で、内部の編集可能値(`.pv-e`/`.pv-vn` の sunken 入力面)と同色になり、面の中で affordance が溶けることが computed style で確認された(`rgb(11,12,14)` 同士)。面を `--bg-raised`(持ち上がった容器)、入力を `--bg-sunken`(沈んだ井戸)の役割分担へ修正し、静止状態でも「押せる値」が面の内外を問わず識別できるようにした
- **eface の常時適用**: `?eface=1` の一時経路で比較した「編集可能な数値だけが静止状態で入力面を持つ」造形を採用し、`html[data-variant="current"]` へ常時適用。choice(chevron)・color(swatch)が既に持つ静止 affordance と同じ言語に揃う
- **caption の完全撤去**: `.pb-cap` と caption 経路を削除。`EC_UNITS` の `cap` を `surface` へ改め、意味の共通する項目の列だけを `.pu` で包む

## 変更ファイル

- `mockups/app.html` — `?ecproto=`/`?eface=` 一時経路を撤去。`EC_UNITS` を `surface` 指定へ、`ecPropsUnits` を常時適用(`ecGroupBody` の分岐を解消)。コメントを surfaces 構造へ更新
- `mockups/css/ui.css` — `.pu` 面を `--bg-raised` へ修正、eface を `data-eface` 条件から `data-variant="current"` 常時へ。`.pb-cap` 関連の記述を面の記述へ
- `mockups/system.html` — workspace 標本の EC を `.pu` 面構造へ、property-row 標本の `.pg-rows` 内を `.pu`+pair へ、cat-props 標本を同構造へ
- `scripts/quality/geometry-check.mts` — `propBlocks` を `.pb-cap` caption 検査から `.pu` 面検査へ改訂(後述)

## 契約検証

`bun scripts/quality/geometry-check.mts` — **PASS**(15 ケース、違反 0)。`mise run check` も PASS。

geometry-check の改訂内容(意味構造の契約として維持・更新):

- `prop-axis`: `.pg-rows` 内で vec の X/Y がそれぞれ単一列・X が Y の左(変更なし)
- `prop-affix-col`: 同一 `.pg-rows` 内で affix 列が揃う = keyframe 状態が配置を変えない(変更なし)
- `prop-block`(改訂): caption 見出しを禁止し、`.pu` 面が 2 項目以上の意味群だけを包むことを検査。単独項目への面付けを契約違反とする
- `affixState`/`keyableLabels`/`propRows`/`tabCorners`/`selection-surface`/`value-chrome`/`ec-scope`/`vsel-scope`/`ec-disclosure`/`graph-scope` 等は変更なしで維持

## DOM 実測(probe、1600×900、採用後)

比較と同じ基準(panel-body 上端から最後の可視 prop 下端まで)での占有高は flat 試作と一致:

- Text — Title: contentBottom **313**、prop 9 行、`.pu` 3 面、`.ppair` 1、可視操作要素 14
- Footage — hero_001: contentBottom **358**、prop 11 行、`.pu` 2 面、可視操作要素 12
- Audio — VO_take3: contentBottom **105**、prop 2 行、面なし
- 全 vec 行で X=x1436・Y=x1518 の単一列を確認。section は Transform/Source Text=開・Masks/Effects=閉の段階的展開
- `.pu` の computed background は `rgb(31,33,38)`(--bg-raised)、`.pv-e` は `rgb(11,12,14)`(--bg-sunken)でコントラストが成立

## 状態遷移の証跡

採用後の実レンダリングを [after/](after/) に保存(1600×900 PNG):

| 状態 | 画像 |
| --- | --- |
| composite 既定 | [after/composite-default](after/composite-default.png) |
| Text 選択 | [after/text](after/text.png) |
| Footage 選択 | [after/footage](after/footage.png) |
| Audio 選択 | [after/audio](after/audio.png) |
| section 展開(Masks/Effects) | [after/expand-masks](after/expand-masks.png) / [after/expand-effects](after/expand-effects.png) |
| animate(graph) | [after/animate-graph](after/animate-graph.png) |
| hover(編集可能値) | [after/hover-editable](after/hover-editable.png) |
| focus(編集面) | [after/focus-editable](after/focus-editable.png) |
| catalog 標本 | [after/system-cat-props](after/system-cat-props.png) |
| finish | [after/app-finish](after/app-finish.png)(#378 の公開用補完。同一 working tree・同一条件で後日撮影) |
| review | [after/app-review](after/app-review.png)(同上) |

構造比較の 3 候補の実寸画像は [proto/](proto/) を参照。

## 撮影条件

- viewport 1600×900、deviceScaleFactor 1。playwright(Chrome channel)で PNG 撮影
- proto: 比較時点の一時経路(`?ecproto=`)で撮影(当時の working tree、port 8471)。after: 本 working tree(採用構造、port 8471)
- hover/focus は playwright の実入力で遷移させてから撮影

## 限界

- 画像の目視評価はこの環境では行えないため、評価は実寸レンダリングの DOM 幾何実測(占有高・列 x 座標・行高・computed style)に基づく。画像は同一条件の証跡として保存し、最終的な視覚受入は利用者判断に委ねる
- Figma の実機観測は得られていない(前ラウンドと同じ限界)
