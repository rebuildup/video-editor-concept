# 制作環境設計 — 編集面としての実作業面(#458 / U03)

[spec](spec.md) UP-01〜09 と [ADR-0010](../../adr/ADR-0010.md) の「対象・文脈・配置の分離」を、実際の制作操作へ落とす設計記録。D03 の作業面比較と D05 の構成操作を経て、ここでは **同一 fixture(NOVA Launch Film)に対して 3 つの操作群それぞれが成立する編集面**を設計し、4K native と FHD の実寸比較と実操作証跡で検証する。対応 mockup は `mockups/unified-production.html`。

`unified-ops.html` は構成操作(開く/展開/独立/閉じる)の探索であり、全パラメータを持つ編集面ではない(U03 の既知の限界)。本 mockup はその限界を引き継がず、**編集面としての密度**を別途設計する。共有するのは project fixture・parameter/row/panel/command の語彙・token であり、markup は共有しない(第二の製品 UI を作らない)。

> **#518 による更新**: 本書が記述する pane 構成(topbar/status の大型 chrome、program/comp viewer の周囲の matte band、vars 出力列の面積配分)は **探索履歴としての baseline** であり、現在の制作環境ではない。#518 の面積台帳計測に基づく `?layout=space` 構成(既定)が現行の制作環境であり、before/after の定量比較と採用根拠は [records/space-efficiency.md](records/space-efficiency.md) と `docs/verification/2026-12-13-unified-production-space/` を参照。baseline は `?layout=current` で再現できる。以下の scene 別設計意図・操作列・shared state の記述は両 layout に共通する制作モデルとして有効であり、面積配分の記述のみ履歴として読む。

## 設計の前提

- 全 surface は単一 store `S` の投影。sequence・comp・automation・variables は同じ project・同じ master clock・同じ selection を見る
- 配置は「その面が担う仕事の量」から導く。面の数で均等分割しない(O11 の反省: 4 縦長 pane 均等分割は各面を使い物にならない大きさにした)
- 3 つの `?scene=` は同じ workspace の異なる作業構成であり、mode ではない — 面の取捨は「今やる仕事」に従う
- scene 遷移は **in-app navigation** として成立させる: tab/`history.pushState`/`popstate` で切替え、`S.localView` が scene ごとの局所 view 状態(curveMode・selDev)を保持する。単なる `?scene=` link による再読込は初期状態へ戻るため「状態保持」として数えない(負例として probe が検証)
- view 層は標準基盤 `css/ui.css`(panel/prop/section/seg/icon-btn/btn)へ収束させる。独自 panel・param row・button 語彙は残さない(UP-R2)

## scene=edit — 素材編集 → nest 精密編集 → 親出力確認

操作列: V1 camera clip を trim/確認 → V2 の nest clip(Hero_Title_12s)を選択 → comp 内で layer/値/curve を精密編集 → program で親出力を確認、の往復。

| 領域 | 内容 | 根拠 |
| --- | --- | --- |
| program viewer | Master_90s の sequence 投影。再生頭の clip に応じて art が切替わる | 「親出力の確認」は常に program で行う。nest の中身を sequence 文脈で見る |
| comp viewer + comp tools | **編集対象 comp** の投影と、その直下の curve box(value/speed graph・key drag)と keyframe strip。対象 comp は選択・instance extent から一意に解決し(#466、[environment-remediation.md](records/environment-remediation.md))、span 外では pinned/out-of-extent を明示する。TitleRig の position curve・wipe の位置が comp local time で animates | 精密編集の対象。program と同じ shared time から comp local へ写像する。curve/strip は viewer と同じ column に置き、monitor 列の高さを奪わない(FHD 判断の維持) |
| inspector | 選択対象の標準 `.prop` rows。clip 選択時は span/source/nest/trim/audio FX、layer 選択時は transform/text/shape、**下部に対象 comp の layer stack を内蔵** | 選択が clip でも layer でも同じ面が文脈を切替える。layer stack は編集対象 comp に追従する(#466)。panel/section/prop は `css/ui.css` の標準契約 |
| sequence timeline | 全幅・lane 可変高の本物の timeline。ruler/beat tick、clip の source span・nest/fx/send chip・waveform・instance override badge、空 lane/return lane の明示 | UP-06 の track/clip/trim/gap/nest。素材編集面として clip 単位の情報密度を持つ。program 直下の sequence overview strip は timeline fit 表示と重複するため、是正(#468)で役割を限定するか除去する |

nest trim は clip inspector の `−4f/+4f` で行い、`S.trims['hero-1']` が comp local time と clip の `trim +Nf` badge に伝播する。これが「素材編集→nest 精密編集」の境界操作の実例。

## scene=mix — 処理/automation と映像時間の連携

操作列: A1 music_full の signal chain(EQ→Comp→A4 send→Master)を routing で確認 → device のパラメータを編集 → automation lane の key を映像の時間軸上で編集 → mixer fader でチャンネル gain を触る。

| 領域 | 内容 | 根拠 |
| --- | --- | --- |
| routing graph | clip→insert→send→return→master の鎖を node で表示。device node は選択で右の device editor に連動 | UP-07 の routing/send/return。信号の流れは graph、値の編集は device editor と役割を分ける |
| automation editor | filmstrip(3s 毎の実 clip thumb)+ 共有 ruler + 3 lane(A1 volume / A4 return volume / A1 pan)。lane は column の残り高を等分し、**key marker は HTML overlay(`.audot`)で物理サイズを保つ** — SVG plot は `preserveAspectRatio="none"` + `non-scaling-stroke` で伸縮しても marker が歪まない。最下部に sequence overview strip(全 track の縮小投影、click で seek) | UP-07 の automation。**lane の時間軸は Master_90s と同一**で、edit scene の timeline と同じ clock を見る。「映像時間との連携」は別 timeline ではなく同一時刻の別投影で実現する。overview strip は edit scene の `.seqov` と同一 generator を共有 |
| device editor + mixer | 選択 device(EQ curve 付き/Comp/A4 Reverb)の param rows と、全 channel の fader/meter | 処理の値編集とチャンネルミックスを同じ列にまとめ、routing→device→fader の流れを左から右へ読ませる |

EQ の周波数 response は概略曲線として描き、band label/marker は SVG ではなく HTML overlay(`.eqmk`/`.eqlbl`)で物理サイズを保つ。param 値の編集は device param rows と共有する。automation key の drag は lane 内で完結して再描画し、放出時に store へ確定する。

## scene=vars — 変数変更と複数成果物比較

操作列: Brand collection の mode(JP/EN)を切替 → 変数値を編集 → 3 つの出力投影で結果を比較 → instance override の範囲を確認。

| 領域 | 内容 | 根拠 |
| --- | --- | --- |
| variable editor | mode 切替・値の直接編集・comp 別 binding 一覧・instance override(lt-2 の accent)の明示 | UP-05。definition scope と instance scope の違いを UI で区別する |
| output comparison | Master_90s(16:9)・Cutdown_15s_916(9:16)・Cutdown_15s_161(16:9)の 3 viewer を同一 shared time で並列表示。各 cell に format・local timecode・mode を併記。**deliverable 投影なので既定 clean**(編集 overlay は guides toggle のみ、#469) | 「変数変更×複数成果物比較」は 3 出力を**同時に**見ることが本質。format 差(縦/横)が画面上でそのまま比較対象になる |

変数値の編集は `input` → `change` で `S.varEdits` に確定し、全 bound comp と 3 出力 viewer が同一 render で更新される。instance override は definition を変えず該当 instance のみに効くことを `.ovrbox` と clip badge の両方で示す。

## 4K native と FHD の比較(実測)

証跡: [docs/verification/2026-12-11-unified-production/prod/](../../verification/2026-12-11-unified-production/prod/manifest.json)(6 case、overflow なし、JS error なし)。`prod-{edit,mix,vars}-{4k,fhd}.png`。

| scene | 面 | 4K(3840×2160) | FHD(1920×1080) | FHD での差分 |
| --- | --- | --- | --- | --- |
| edit | program viewer | 1835×1032 | 765×430 | 面積比で約 1/5。縦横比は維持、中央寄せ |
| edit | comp viewer | 1551×873 | 765×430 | 同上。curve box(132–185px)+keyframe strip は comp column 内で viewer の下に積み、monitor 自体は潰れない |
| edit | timeline + seqov | 3436×440(7 lane ≈63px) + seqov 136 | 1580×300(7 lane ≈34px) + seqov 104 | lane 高が約半分。clip 内の副次情報(src span/fx chip)は FHD で窮屈になることを確認(要: 情報階層の再校正、D03 所見 3 と同じ課題)。seqov は全 track の縮小投影で clip 位置・playhead を一望 |
| mix | automation lanes | 1612×1948(3 lane が残り高を等分 ≈500px + ovzone 190) | 1267×875(3 lane 等分 ≈220px + ovzone 150) | key marker は HTML overlay のため lane が高くても物理サイズ・drag 精度を維持。ovzone は edit seqov と同一の overview 投影 |
| mix | routing / device+mixer | 1151 / 1075 幅 | 652 / 653 幅 | FHD では routing+device を上下 2 段に再配置(`route auto` / `dev auto`)。automation を最も広い領域に残す判断 |
| vars | 出力 viewer | 各 1123 幅(916 は 1997 高) | 各 510 幅(916 は 907 高) | 3 出力の同時比較は FHD でも成立。9:16 の縦長 viewer が高さをほぼ使い切るのは format の正直な反映 |

**4K の実質的価値**: program+comp の 2 monitor が同時に「読める大きさ」(1000px 級)を持ち、timeline は 63px lane で clip 内情報が読め、automation は残り高を使う大きな plot 領域で key 編集の視覚的余裕がある(marker は物理サイズ固定)。**FHD は「同じ構成が使える」が「同時に見える情報量と精密編集の余裕が減る」**という結論で、機能消失ではなく情報階層の再校正が課題として残る。

## shared state と scene 遷移の実証(probe 25/25)

`prodInteract.mts` が 4K で以下を実操作として検証(manifest-interact.json):

- clip/layer 選択 → inspector・vstate・selection box の伝播(両 monitor に box が出る = shared selection)
- nest trim +8f → comp local timecode 前進 + clip badge 出現
- ruler seek → program/comp/automation の共有時計が一致して移動
- value→speed graph 切替、automation key drag → lane curve 書換、fader click → channel dB 更新
- mode JP→EN → comp/vars/出力の全 surface で値が切替
- 変数値編集 → 3 出力 viewer が同時に再描画
- play → shared timecode が進行
- **scene 遷移(UP-R1)**: edit→mix→vars→edit→mix の tab/pushState 遷移で trim・curveMode・selDev・shared clock が保持される。`history.back()` の popstate でも保持。全遷移を通じて reload/navigation 0・JS error 0。素の `?scene=` link(reload)は状態を持たないことを負例として明示 — 状態保持の成立条件は in-app 遷移であること

## UP 対応の範囲

- **UP-01/06**: sequence の track/clip/nest/source span/gap/return を timeline と inspector で編集面として提示
- **UP-02**: matte は comp viewer の `shape_luma · matte src` box と layer tag で source/対象を区別(実編集は非対象)
- **UP-03**: parent(TitleRig→text)/group 相当の tags・instance override の区別
- **UP-04**: value/speed graph 切替 + keyframe strip + curve key drag。X/Y 分割編集は rig の X のみ実装(残りは未決)
- **UP-05**: 変数の mode/binding/override/scope を vars scene で完結
- **UP-07**: routing/send/return/device/automation/mixer を mix scene で提示。clip 試行・拍 grid の編集面は未実装
- **UP-08/09**: 4K/FHD 実測比較 + task 別構成。docked window/独立 window は D05 の領域で本設計の外

## 環境規則: clean preview と編集 overlay(#469)

upstream の UP-R2「出力比較は clean preview と編集 overlay を区別」を、表示切替の追加ではなく環境全体の投影規則として定める:

- **deliverable 投影**(program out・sequence outputs)は既定で clean render。layer box・matte 表示・safe margin・選択 tag は成果物の一部ではないため出さない
- **編集投影**(comp viewer)は編集面であり、選択・matte・margin の overlay を保持する
- deliverable 面へ overlay が必要な診断時は、その面の guides toggle で明示的に出す。toggle 状態は view-local であり shared state を汚さない

## 是正項目(#473 → #466〜#472)

独立評価の major 指摘は [environment-remediation.md](records/environment-remediation.md) で契約層別に整理し、依存順(#466→#467→#468→#469→#470→#471→#472)と Issue ごとの受入条件を固定した。本書の scene 別記述と矛盾する実装は是正 PR で更新する。

## 既知の限界(正直な記録)

- 実編集 engine は非対象。trim は nest instance の frame 単位、clip の slip/slip-edit・transition・多 track 同時編集は未実装
- inspector の prop は代表 subset。全パラメータ編集面ではない(U03 の残課題は変わらず)
- automation は sequence domain の 3 lane のみ。comp 内 keyframe との統合 automation view は未設計
- EQ curve・waveform・filmstrip は概略表現。device param 編集は値の保持のみで curve への反映は EQ の固定 model
- **visual-review: UNVERIFIED** — claude CLI auth 期限切れのため rendered 画像の独立評価は未実施。DOM 計測と click probe のみを合格根拠とし、視覚品質の合格とは扱わない
- FHD の情報階層(clip 内副次情報・inspector 密度)は要再校正として記録

## 検証状況

- `prodCapture.mts`: 3 scene × 2 viewport、overflow=false・JS error 0(manifest.json)
- `prodInteract.mts`: 25/25 PASS(manifest-interact.json)
- `mise run check`: PASS(実行結果は PR に記録)
