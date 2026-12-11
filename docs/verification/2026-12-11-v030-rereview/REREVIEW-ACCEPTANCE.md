# v0.3.0 再レビュー契約(B04a/B05a/B05b/B03a)受入証跡

Issue #432(再オープン)の `476e9e3` 再レビューで指摘された 4 契約の是正証跡。
対象 head は本 PR の merge commit。達成済みの型・入力検証基盤(B01/B02)は変更していない。

## 契約 → 是正 → 証拠

| 契約 | 指摘 | 是正 | 証拠 |
| --- | --- | --- | --- |
| B04a / MF-06 | built-in def・既定値・capability が app.html fixture に残存(builtins.js header が「params still come from layer fixtures」と明記) | `mockups/features/capabilities.js` を新設し `capability.transform` module が Anchor/Position/Scale(linkable, inst.link='match')/Rotation/Opacity/Parent の def を一元所有。`builtins.js` は layer.text/solid/audio/grade/vignette の kind 固有 group を所有し `uses:['capability.transform']` で合成。`model.js` に `uses` の再帰解決(深さ≤8,cycle/重複は diagnostic)と fixture carrier(`{id,open?,props?:[pid],inst}` — def を再定義しない instance state のみ)を追加。app.html/system.html の layer fixture は `module:` 参照 + carrier のみになり、def/type/default/制約の fixture 側コピーは 0 |
| B05a / MF-08,FR-03 | workspace/dockwin で Timeline が PROJECT に重なり Inspector が落ち、viewer が 1600×1000/1280×720 で圧縮 | dock shell を `.dockarea` grid として再構成(media 左・stage+aux 中央・time 下・inspect 右)。全 shell の CSS 選択を `body.shell-<id>`(compose が解決した shell id)経由に統一し、variant class への依存を解消。dockwin.css も `body.shell-dockwin` scope へ | panels-contract `B05a.layout-{canvas,dock,dockwin}-{1600,1280}` が slot の正面積・viewport 内・兄弟非重複・header 到達を実測(6/6 PASS)。geometry-check に `shell-layout` rule を追加し、負例 `shell-collapse`(stage が全面を覆う配置崩壊)を `shell-layout` で拒否することを geometry-negative で実測(16/16) |
| B05b / MF-08 | `CURRENT_V3 = VARIANT==='current'` のみのため `?variant=dockwin` が legacy `effectControls` 経路へ漏れ、Font=Inter Bold/96px vs Archivo/42px の乖離 | `ADOPTED_IA = ['current','canvas','dockwin']` を導入し、採用 surface では `effectControls()` が registry 経路(`inspSections`)だけを返す。旧 Text—Title リテラル再現は `!ADOPTED_IA` の履歴 variant(workbench/rails/deck 等)に隔離 | panels-contract `B05b.state-match-*` が同一選択・同一時刻の inspector 全 param ID/値/section を current/canvas/dockwin/ws-dockwin/ws-dock で DOM 一致比較(5面一致)。`B05b.no-legacy-*` で Inter Bold/96 リテラル非含有、`B05b.legacy-isolated` で履歴 variant にのみ残存を実測。`?layer=` で別選択時の param 差分も確認 |
| B03a / MF-03/04,FR-04 | 9px link glyph、黒い細切れ数値面、Y 軸内 link が残存。実寸比較・役割別状態・個別 CSS 不要の提示が不足 | link toggle を軸セルの外・値クラスタ先頭の `.pv-linkslot`(全 vector で 18px 予約、非 linkable は空)へ移動。glyph を 11px(他 row icon と同寸)、hit region を 16×16px の実 button に。vec の値面を `.p-value.editable` の 1 面に統一し軸ごとの sunken 面を廃止。`.pv-vec` を flex クラスタ化(display:contents 撤去)、Z 軸は flex-basis:100% で折返し。`.pv-link*` は role class のみで variant 非依存 — 新しい vector/linkable def を足しても個別 CSS は不要 | foundation-contract `B03a.link-outside-axis`(軸内に link が無い)/`slot-reserved`(非 linkable も slot 確保)/`real-size`(glyph 11px, hit 16×16)/`role-states`(新規 def が role class のみで描画)を追加し 56/56 PASS。`shots/b03a-param-transform-{before,after}.png`・`b03a-param-roles-{before,after}.png`・`b03a-param-link-off.png` を実寸で収録。numeric anchor ≤1px・全桁は MF-04 系 12 check が引き続き PASS |

## 実行した gate

| gate | 結果 |
| --- | --- |
| foundation-contract | 56/56 PASS(B03a 4 check を含む) |
| modules-contract | 34/34 PASS |
| panels-contract | 41/41 PASS(B05a layout 6・B05b state-match/no-legacy/legacy-isolated を含む) |
| geometry-check | PASS(shell-layout rule を含む全 structural contract) |
| geometry-negative | 16/16 PASS(shell-collapse → shell-layout を含む新規負例) |
| mise run check | PASS |

## 収録画像(`shots/`)

- `b03a-param-transform-{before,after}.png` — Transform group の実寸。before は link が Y 軸内・9px glyph、after はクラスタ先頭 slot・11px glyph・1 面の値面
- `b03a-param-roles-{before,after}.png` — inspector 全体の役割別状態(scalar/vector/choice/text/color/readout)
- `b03a-param-link-off.png` — link off 状態の実寸
- `b04a-module-inspector.png` — footage 選択時の inspector。module/capability 所有の group が carrier 経由で描画される
- `b05b-inspector-{current,canvas,dockwin,ws-dockwin,ws-dock}.png` — 同一 spec の shell/variant 交換による inspector
- `b05a-layout-{canvas,dock,dockwin}-{1600,1280}.png` — 1600×1000 / 1280×720 の全 shell 配置

## 残課題・境界

- link toggle のドラッグスクラブ中の振る舞い、choice/color の実 picker 接続は mockup 範囲外(従来どおり)
- 最終造形方向・theme/topology の採用、freeze 宣言、visualAcceptance、`release→main`、GitHub Release/tag は所有者の明示承認待ち
- `docs/media/*.png` は本修正を反映して再生成済み(README 参照面の整合)
