# 制作環境設計 — 編集面としての実作業面(#458 / U03)

[spec](spec.md) UP-01〜09 と [ADR-0010](../../adr/ADR-0010.md) の「対象・文脈・配置の分離」を、実際の制作操作へ落とす設計記録。D03 の作業面比較と D05 の構成操作を経て、ここでは **同一 fixture(NOVA Launch Film)に対して 3 つの操作群それぞれが成立する編集面**を設計し、4K native と FHD の実寸比較と実操作証跡で検証する。対応 mockup は `mockups/unified-production.html`。

`unified-ops.html` は構成操作(開く/展開/独立/閉じる)の探索であり、全パラメータを持つ編集面ではない(U03 の既知の限界)。本 mockup はその限界を引き継がず、**編集面としての密度**を別途設計する。共有するのは project fixture・parameter/row/panel/command の語彙・token であり、markup は共有しない(第二の製品 UI を作らない)。

## 設計の前提

- 全 surface は単一 store `S` の投影。sequence・comp・automation・variables は同じ project・同じ master clock・同じ selection を見る
- 配置は「その面が担う仕事の量」から導く。面の数で均等分割しない(O11 の反省: 4 縦長 pane 均等分割は各面を使い物にならない大きさにした)
- 全機能の同時常設は要求しない。3 つの `?scene=` は同じ workspace の異なる作業構成であり、mode ではない — 面の取捨は「今やる仕事」に従う

## scene=edit — 素材編集 → nest 精密編集 → 親出力確認

操作列: V1 camera clip を trim/確認 → V2 の nest clip(Hero_Title_12s)を選択 → comp 内で layer/値/curve を精密編集 → program で親出力を確認、の往復。

| 領域 | 内容 | 根拠 |
| --- | --- | --- |
| program viewer | Master_90s の sequence 投影。再生頭の clip に応じて art が切替わる | 「親出力の確認」は常に program で行う。nest の中身を sequence 文脈で見る |
| comp viewer | Hero_Title_12s の comp 投影。TitleRig の position curve・wipe の位置が comp local time で animates | 精密編集の対象。program と同じ shared time から comp local へ写像する |
| inspector | 選択対象の props。clip 選択時は span/source/nest/trim/audio FX、layer 選択時は transform/text/shape、**下部に comp tools(layers・value/speed graph・keyframe strip)を内蔵** | 選択が clip でも layer でも同じ面が文脈を切替える。comp tools を inspector に置くのは FHD で monitor 列を潰さないための主要判断(後述) |
| sequence timeline | 全幅・lane 可変高の本物の timeline。ruler/beat tick、clip の source span・nest/fx/send chip・waveform・instance override badge、空 lane/return lane の明示 | UP-06 の track/clip/trim/gap/nest。素材編集面として clip 単位の情報密度を持つ |

nest trim は clip inspector の `−4f/+4f` で行い、`S.trims['hero-1']` が comp local time と clip の `trim +Nf` badge に伝播する。これが「素材編集→nest 精密編集」の境界操作の実例。

## scene=mix — 処理/automation と映像時間の連携

操作列: A1 music_full の signal chain(EQ→Comp→A4 send→Master)を routing で確認 → device のパラメータを編集 → automation lane の key を映像の時間軸上で編集 → mixer fader でチャンネル gain を触る。

| 領域 | 内容 | 根拠 |
| --- | --- | --- |
| routing graph | clip→insert→send→return→master の鎖を node で表示。device node は選択で右の device editor に連動 | UP-07 の routing/send/return。信号の流れは graph、値の編集は device editor と役割を分ける |
| automation editor | filmstrip(3s 毎の実 clip thumb)+ 共有 ruler + 3 lane(A1 volume / A4 return volume / A1 pan)。key は drag 可能、lane 高さは表示領域に追随 | UP-07 の automation。**lane の時間軸は Master_90s と同一**で、edit scene の timeline と同じ clock を見る。「映像時間との連携」は別 timeline ではなく同一時刻の別投影で実現する |
| device editor + mixer | 選択 device(EQ curve 付き/Comp/A4 Reverb)の param rows と、全 channel の fader/meter | 処理の値編集とチャンネルミックスを同じ列にまとめ、routing→device→fader の流れを左から右へ読ませる |

EQ の周波数 response は概略曲線として描き、param 値の編集は device param rows と共有する。automation key の drag は lane 内で完結して再描画し、放出時に store へ確定する。

## scene=vars — 変数変更と複数成果物比較

操作列: Brand collection の mode(JP/EN)を切替 → 変数値を編集 → 3 つの出力投影で結果を比較 → instance override の範囲を確認。

| 領域 | 内容 | 根拠 |
| --- | --- | --- |
| variable editor | mode 切替・値の直接編集・comp 別 binding 一覧・instance override(lt-2 の accent)の明示 | UP-05。definition scope と instance scope の違いを UI で区別する |
| output comparison | Master_90s(16:9)・Cutdown_15s_916(9:16)・Cutdown_15s_161(16:9)の 3 viewer を同一 shared time で並列表示。各 cell に format・local timecode・mode を併記 | 「変数変更×複数成果物比較」は 3 出力を**同時に**見ることが本質。format 差(縦/横)が画面上でそのまま比較対象になる |

変数値の編集は `input` → `change` で `S.varEdits` に確定し、全 bound comp と 3 出力 viewer が同一 render で更新される。instance override は definition を変えず該当 instance のみに効くことを `.ovrbox` と clip badge の両方で示す。

## 4K native と FHD の比較(実測)

証跡: [docs/verification/2026-12-11-unified-production/prod/](../../verification/2026-12-11-unified-production/prod/manifest.json)(6 case、overflow なし、JS error なし)。`prod-{edit,mix,vars}-{4k,fhd}.png`。

| scene | 面 | 4K(3840×2160) | FHD(1920×1080) | FHD での差分 |
| --- | --- | --- | --- | --- |
| edit | program viewer | 1835×1032 | 765×430 | 面積比で約 1/5。縦横比は維持、中央寄せ |
| edit | comp viewer | 1551×873 | 765×430 | 同上。comp chrome は inspector 内なので monitor は潰れない |
| edit | timeline | 3436×440・7 lane ≈63px/lane | 1580×300・7 lane ≈34px/lane | lane 高が約半分。clip 内の副次情報(src span/fx chip)は FHD で窮屈になることを確認(要: 情報階層の再校正、D03 所見 3 と同じ課題) |
| mix | automation lanes | 1612×1950・3 lane ≈650px/lane | 1267×877・3 lane ≈292px/lane | lane 高は表示高に追随する設計のため FHD でも実用圏。key の drag 精度は物理画素に依存 |
| mix | routing / device+mixer | 1151 / 1075 幅 | 652 / 653 幅 | FHD では routing+device を上下 2 段に再配置(`route auto` / `dev auto`)。automation を最も広い領域に残す判断 |
| vars | 出力 viewer | 各 1123 幅(916 は 1997 高) | 各 510 幅(916 は 907 高) | 3 出力の同時比較は FHD でも成立。9:16 の縦長 viewer が高さをほぼ使い切るのは format の正直な反映 |

**4K の実質的価値**: program+comp の 2 monitor が同時に「読める大きさ」(1000px 級)を持ち、timeline は 63px lane で clip 内情報が読め、automation は 650px lane で key 編集の視覚的余裕がある。**FHD は「同じ構成が使える」が「同時に見える情報量と精密編集の余裕が減る」**という結論で、機能消失ではなく情報階層の再校正が課題として残る。

## shared state の実証(probe 17/17)

`prodInteract.mts` が 4K で以下を実操作として検証(manifest-interact.json):

- clip/layer 選択 → inspector・vstate・selection box の伝播(両 monitor に box が出る = shared selection)
- nest trim +8f → comp local timecode 前進 + clip badge 出現
- ruler seek → program/comp/automation の共有時計が一致して移動
- value→speed graph 切替、automation key drag → lane curve 書換、fader click → channel dB 更新
- mode JP→EN → comp/vars/出力の全 surface で値が切替
- 変数値編集 → 3 出力 viewer が同時に再描画
- play → shared timecode が進行

## UP 対応の範囲

- **UP-01/06**: sequence の track/clip/nest/source span/gap/return を timeline と inspector で編集面として提示
- **UP-02**: matte は comp viewer の `shape_luma · matte src` box と layer tag で source/対象を区別(実編集は非対象)
- **UP-03**: parent(TitleRig→text)/group 相当の tags・instance override の区別
- **UP-04**: value/speed graph 切替 + keyframe strip + curve key drag。X/Y 分割編集は rig の X のみ実装(残りは未決)
- **UP-05**: 変数の mode/binding/override/scope を vars scene で完結
- **UP-07**: routing/send/return/device/automation/mixer を mix scene で提示。clip 試行・拍 grid の編集面は未実装
- **UP-08/09**: 4K/FHD 実測比較 + task 別構成。docked window/独立 window は D05 の領域で本設計の外

## 既知の限界(正直な記録)

- 実編集 engine は非対象。trim は nest instance の frame 単位、clip の slip/slip-edit・transition・多 track 同時編集は未実装
- inspector の prop は代表 subset。全パラメータ編集面ではない(U03 の残課題は変わらず)
- automation は sequence domain の 3 lane のみ。comp 内 keyframe との統合 automation view は未設計
- EQ curve・waveform・filmstrip は概略表現。device param 編集は値の保持のみで curve への反映は EQ の固定 model
- **visual-review: UNVERIFIED** — claude CLI auth 期限切れのため rendered 画像の独立評価は未実施。DOM 計測と click probe のみを合格根拠とし、視覚品質の合格とは扱わない
- FHD の情報階層(clip 内副次情報・inspector 密度)は要再校正として記録

## 検証状況

- `prodCapture.mts`: 3 scene × 2 viewport、overflow=false・JS error 0(manifest.json)
- `prodInteract.mts`: 17/17 PASS(manifest-interact.json)
- `mise run check`: PASS(実行結果は PR に記録)
