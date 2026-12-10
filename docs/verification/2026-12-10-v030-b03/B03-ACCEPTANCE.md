# STRATA v0.3.0 B03 — parameter row/editor 再設計の検証記録

Issue #435(親 #432、Refs #418 #433 #434)の造形改善の証跡。対象は `mockups/foundation/rows.js` の行 renderer・`channels.js` の link 状態・`interact.js` の編集 binding・`css/ui.css` の param 行スタイル・`system.html` の catalog specimen。

## Scope 対応

| 要求 | 実施 |
| --- | --- |
| vecCells と scalar branch の別 markup を統一 | 編集可能な vec 軸セルは scalar と同じ `.pv-e` NumberField(contenteditable + data-ax)を使う。`.pv-vn` は非編集表示専用に残り、commit/scrub/refresh は `data-ax` で軸を解決する単一経路(interact.js・ui-kit writeValue 共通) |
| boolean pv-read / choice・reference・color の無条件 editable / link 末尾 9px SVG の見直し | boolean は従来どおり pv-read。choice/reference は非編集時 pv-read、color は非編集時 `.pv-color` から editable 面と eyedropper を外す。link は末尾 overlay を廃止し、最後の軸セル先頭の実 `<button class="pv-link">` へ — on(accent)/off(tertiary)/disabled で同じ 14px slot を占める |
| scalar NumberField 契約を vector/range/channel で再利用 | vec・scalar・text が同一 `.pv-e` primitive。slider(pslider)・editor 拡張(pv-editor)は従来のまま型別 editor として分離 |
| 同期 on/off/非対応を同じ配置契約で | linkable def は連動状態に依らず slot を常時 render。非 linkable は slot を持たず、linkable 未連動の off 状態は catalog specimen で実演 |
| 全桁表示・anchor ≤1px・hit region 非重複・3軸/長桁/単位/狭幅/各状態 | 後述の計測と負例 gate。文字・アイコンの縮小は行っていない(link glyph は 9px のまま、button は 14px) |

## link slot の配置判断

link toggle は最後の軸セル(Y または Z)の**数値フィールドの前**に置く flex item とした。値の末尾に置くと link の有無で `.pv-e` の右端(numeric anchor)が linkable 行と非 linkable 行でずれるため、anchor を unit slot の右端に固定したまま、link は数値の左側クラスタに属させた。X|Y の seam(セル境界)への absolute 配置は軸ラベル(::before)と衝突するため採用しなかった。hit region は 14×14px の button で、数値テキスト・単位とは重ならない。

## 変更ファイル

- `mockups/foundation/rows.js` — vecCells の `.pv-e` 統一、`.pv-link` button 化、choice/reference/color の editable gating
- `mockups/foundation/channels.js` — `setLinked(ownerId, propId, on)` 追加。linkMode を instance state に保持し unlink→relink で元の semantics を復元。ratio link は再 link 時に現在の軸比を再捕捉
- `mockups/foundation/interact.js` — `.pv-e[data-ax]` の per-axis refresh、`.pv-link` の on/off class 同期、click で `setLinked` を呼ぶ binding
- `mockups/ui-kit.js` — `writeValue` が `.pv-e[data-ax]` の vec を軸ごとに更新(playhead 追従の退行を防止)
- `mockups/css/ui.css` — `.pv-link` button styling、Y 面の右端予約 padding 廃止、`.pv-e` tabular-nums、vec 内 `.pv-e:focus` の内側面を抑制、vector3 Z の `grid-column: 3 / 5`
- `mockups/system.html` — catalog specimen 追加: slots の Scale を linkable 未連動(off 状態)、Shear(vector3 = 3 軸)、Tint — Lock(非編集 color)
- `scripts/quality/foundation-contract.mts` — B03.* 6 check 追加、`.pv-vn` selector を `.pv-e[data-ax]` 対応へ更新
- `scripts/quality/geometry-check.mts` — `axisCols` に z bucket 追加、負例 selector を `.pv-e` 対応へ更新

## MF-04 anchor/clip 計測

`foundation-contract.mts` の MF-04.* は full/narrow/dense × ecw 320/240/520 の 6 条件で numeric anchor spread・clip を実測。全て `maxSpread=0`、`clips=0` で PASS(B03 後も anchor 契約は維持)。

## Gate 結果

| gate | 結果 |
| --- | --- |
| foundation-contract | 52/52 PASS(B03.unified-field / link-slot / link-toggle / editable-gated / link-ui-toggle / link-ui-relink を含む) |
| modules-contract | 21/21 PASS |
| panels-contract | 12/12 PASS |
| geometry-check | 全 variant/stage PASS |
| geometry-negative | 15/15 拒否 |
| `mise run check` | PASS |

## 実寸比較画像(shots/)

before = `release-0-3-0` @ `598b2ed`(B03 着手前の merge head)、after = 本変更。viewport 1600×1000・DSF 2 で同一条件。

| ファイル | 内容 |
| --- | --- |
| before/after-app-inspector.png | app inspector 全体。Transform group の vec X/Y・link・scalar の対比 |
| before/after-app-transform.png | Transform `.pg-rows` の実寸。after では Scale Y に link button(on)、全 vec が `.pv-e` 面 |
| before/after-catalog-slots.png | catalog control-slots specimen。after は Scale(link off)・Shear(vector3)・Tint — Lock(非編集 color)の新造形 |
| before/after-catalog-specimen.png | specimen group(変更なし・回帰確認用) |
| after-app-transform-narrow.png | `?layout=narrow` での再配置。label 専有行 + link slot 維持 |

## 残課題・境界

- link toggle のドラッグスクラブ中の振る舞い、choice/color の実 picker 接続は mockup 範囲外(従来どおり)
- visualAcceptance・freeze 宣言は引き続き所有者承認待ち
