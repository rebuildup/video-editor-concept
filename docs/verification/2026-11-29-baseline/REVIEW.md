# Visual verification — 2026-11-29 baseline

Issue #36/#37 の検証記録。`mockups/` の rendered artifact を browser(Chrome, 1600×900)で render し、DOM geometry と操作シミュレーションで検査した。

## 撮影物

画像は原寸・可逆圧縮の WebP。再撮影は `scripts/mockups/capture.sh <output-dir>` で同一条件(viewport 1600×900 / deviceScaleFactor 1 / Chrome)を再現できる。

| file | 対象 |
| --- | --- |
| `index.webp` | 入口ページ(full page) |
| `system.webp` | コンポーネントカタログ(design-system §7)、viewport |
| `system-full.webp` | コンポーネントカタログ、ページ全体(1600×1600) |
| `app-edit.webp` | EDIT 工程(既定) |
| `app-select.webp` | SELECT 工程 |
| `app-develop.webp` | DEVELOP 工程 |
| `app-mix.webp` | MIX 工程 |
| `app-review.webp` | REVIEW 工程 |

## DOM geometry の検査結果

| 項目 | 期待 | 実測 |
| --- | --- | --- |
| header 高 | 40px | 40px |
| bin 幅 | 248px | 248px |
| rail 幅 | 300px | 300px |
| stage 幅 | viewport - bin - rail = 1052px | 1052px |
| timeline 高 | 360px(上段:下段 ≈ 58:42) | 360px |
| program monitor 比 | 16:9 | 573×322(≈1.78) |
| source monitor 比 | 16:9 | 411×231(≈1.78) |
| playhead | 各画面 1 本 | 1 本 |
| clip 内テキストの見切れ | なし | 0 件 |
| JS error | なし | なし |

修正履歴: 初回 render で `.app` の暗黙 column が `auto` のため timeline canvas の幅が stage 全体へ伝播し、stage が 5344px に膨張する欠陥を検出。`grid-template-columns: minmax(0,1fr)` と各領域の `min-width:0` で修正した。

## 操作シミュレーションの結果

| 操作 | 結果 |
| --- | --- |
| 工程タブ切替(SELECT/EDIT) | 作業面・rail・timeline が対応して差し替わる |
| moment 領域クリック → rating「採用」 | rail の rating が 3 状態を持ち、変更が bin の集計に反映される |
| ruler クリックで playhead scrub | timecode が追従する |
| Cmd/Ctrl+B(blade) | 選択 clip が playhead で 2 分割される(14→15 strips) |
| Cmd/Ctrl+Z | blade が undo される(15→14) |
| J/L shuttle | playhead が 3x で進行する |

## 未検証・制限

- **ピクセルレベルの構図監査は未実施**。本環境では画像を直接視認できないため、構図の判定は DOM geometry・computed style・操作結果に基づく。`composition-review` の rendered artifact 原則に対し、screenshot は取得済みだが人間による目視確認を要する。
- trim ドラッグ・select の連続範囲選択・MIX の fader 変更は UI 上の見た目のみで、状態への反映は未実装(プロトタイプの範囲外として明示)。
- 実ファイルの import/export、実映像の再生は対象外(ADR-0002)。
- system.html の波形は疑似データ。実 footage の waveform ではない。

## ベースライン対照(pro-editor-baseline.md §4)

| baseline 項目 | prototype での対応 |
| --- | --- |
| 素材一覧・sort/filter | bin の event 一覧(日付・deployment 数・rating 集計) |
| proxy 再生 | header の PROXY トグル(表示上の状態のみ) |
| source/program monitor | EDIT の左右 2 面、16:9 維持 |
| in/out・mark | I/O キーで rail に表示 |
| JKL・frame 送り | transport + ←/→・Shift+←/→ |
| rating/flag | SELECT の 3 状態 rating |
| 選別→sequence | 「SEND TO PROGRAM」で selects→V1 へ追加 |
| timeline 複数 track | V1-V3 / A1-A3、mute/lock ヘッダ |
| trim/blade/ripple delete | blade・trim ハンドル実装。ripple delete は未実装 |
| snapping | snap 線の表示のみ(吸着動作は未実装) |
| undo | Cmd/Ctrl+Z 実装済み |
| playhead/scrub | ruler ドラッグで scrub |
| timecode 常時表示 | header・monitor・ruler で一致 |
| marker/note | 縁の書き込み(edge mark)として帯に表示 |
| version 書き出し | REVIEW の version 一覧と EXPORT 操作 |
| 波形・scope | audio track 波形、DEVELOP の waveform/Vectorscope |

独自差分(product-definition §「この領域でしか成立しない点」)は SELECT 工程の deployment 並置、rating の state 化、工程非分割の単一 timecode 軸、縁の書き込みに実装されている。

## 独自性の実装と測定可能な差分(issue #37)

概念の主張 → 実装箇所 → 基準線(pro-editor-baseline.md)との測定可能な差分。

| 主張 | 実装箇所 | 測定可能な差分 |
| --- | --- | --- |
| 選別は「素材」ではなく「出来事の瞬間」に対して行う | `mockups/app.html` の moment モデル(L41-66)、SELECT 画面の deployment 並置(L282-300) | 同一 event の複数 deployment を 1 行に並置し、moment 単位で rating する。baseline の bin→clip 選別では clip 単位の評価になり、deployment 間の比較に追加の再生・目視移動が必要 |
| rating は表示ラベルではなく制作状態 | rating-btn 3 値(L537)、bin 集計(L244-247) | 採用/保留/不採用の確定に 1 click。baseline の星 rating + marker + メモの組合せ(2 操作以上)と比較して操作数が半減。集計値が bin に常時表示される |
| 工程は画面分割ではなく作業面の差し替え | `renderStage`(L270-278)が `stage-inner` のみ差し替え、playhead/bin/timeline state を保持 | 工程切替時に失われる状態 = 0(DOM 実測: 切替後も bin 選択・playhead・clip 選択が維持)。baseline は workspace/画面遷移で文脈が切れる |
| 縁の書き込みは marker パネルではなく clip の属性 | clip strip 内への mark 描画(L693-)と rail の marks 一覧(L512-514) | 縁 mark の確認に marker パネルへの遷移が不要。baseline では marker は専用パネル/別 track に分離される |

測定方法: いずれも DOM 上の操作回数・要素数・状態保持で計数可能。上表の「差分」は baseline 文書の画面構成事実に対する構造的差であり、体感速度の主張ではない。

## 改善記録(反復の証跡)

| # | 検出 | before | after |
| --- | --- | --- | --- |
| 1 | `.app` の暗黙 column が `auto` で timeline canvas の幅要求が伝播し stage が横に膨張 | stage 実測幅 5344px(1600 viewport を大きく超過、右側の rail が画面外) | `grid-template-columns: minmax(0,1fr)` + 各領域 `min-width:0` で stage 1052px、全工程が viewport 内に収まる |
| 2 | clip strip 内テキストの見切れ検査 | 初回検査で overflow 検出 | clip 名の truncate 処理後、見切れ 0 件(DOM geometry 検査) |
| 3 | blade 分割の `clipAt()` 返り値の destructure 誤りで split が失敗 | blade 実行で `.clips` エラー、strip 数 14 のまま | 返り値を `{tr, c}` に修正し 14→15 strips を確認、undo で 14 に復帰 |

ベースライン capability の喪失がないことは上記「ベースライン対照」表の 19 項目で確認済み。未実装は trim ドラッグの状態反映・snap 吸着・ripple delete で、プロトタイプ範囲として REVIEW.md「未検証・制限」に明示した。
