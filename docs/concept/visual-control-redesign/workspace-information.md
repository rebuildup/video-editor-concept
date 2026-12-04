# 情報配置・時間表示・layer controls

対象は FR-05〜FR-10。topology は `canvas` を暫定採用し、theme hue は独立判断として無彩色主体・機能色限定へ再構成する(T02 採用判断)。ここで固定するのは情報の所在・比較根拠・操作経路であり、色相や panel の最終皮膚は T05/T08 の実画像判断に残す。

## 1. 情報配置の語彙

| placement | 意味 | 既定にしてよいもの |
| --- | --- | --- |
| persistent | 毎フレーム見え、今の作業状態を変えるもの | selection、current time、active error/progress、現在 tool が非既定の時だけの表示 |
| contextual | selection / hover / focus / disclosure に連動して出るもの | 選択素材の spec、選択 layer の timing、開いた section の詳細 |
| on-demand | Info・menu・tooltip・context menu から取得するもの | 低頻度 metadata、render 設定、分類編集、列切替 |

規則は「1 つの datum に primary home を 1 つ決める」。persistent な重複は、selection に連動して必ず同じ値を指す必要があるもの(time / selection / error)に限る。説明文字列の帯、同じ値の根拠なき反復、既定で開いた詳細列は置かない。

## 2. PROJECT(FR-05 / FR-06)

現行の `projectPanel` は `pselectCard` が name/type/size/duration/spec を常設し、media row が name + meta + duration を持ち、`.label-bar` が分類色の左 rail になっている。この三重化が「配置が無駄」と「分類 rail が UX 悪い」の主因である。

### 採用する配置

- 既定は **list(media row)**。主 slot は `thumb/kind icon / name / kind・group / duration`。`name` は ellipsis + `title`、`duration` は右端の固定 slot に置き、asset 間で縦比較できるようにする。
- `type / size / spec` は既定の第二行に常設しない。列 menu で出す contextual metadata とし、選択 item の完全情報は Project Item Info / selection 詳細へ移す。
- `pselectCard` は project panel から既定表示を外す。選択の一次情報は row の selected state、二次情報は Info / Project Item panel に置く。比較用に大きな card が必要な場合だけ grid/compare mode の中で使う。
- 検索・sort・列切替・label filter は panel-head menu に残す。group header(Footage / Audio / Comps)は階層として保持する。

### list / grid の比較根拠

| 候補 | 利点 | 問題 | 判定 |
| --- | --- | --- | --- |
| list 既定 | 名称・尺・種別を一行で走査できる。280px rail の情報密度に合う | サムネイル比較は弱い | 採用 |
| grid 既定 | 画の類似素材を視覚比較しやすい | 名称・meta が小さくなり、長名・音声/comp の識別が落ちる。既定にすると Info への二重表示が増える | 比較 mode として保持、既定にしない |

### 分類表現(FR-06)

- `.label-bar` の左端縦 rail を分類の既定手段から廃止する。
- 分類は `group header + kind icon + label chip/filter` で読む。label 色は thumb または小 chip の**冗長 cue** に留め、色を外しても group・icon・label 名で種別を区別できることを条件にする。
- selected は surface・weight・focus で示し、分類色や四辺枠に依存しない。label の編集・検索は context menu / panel menu から行う。

## 3. footer / status(FR-07)

現行の常設を棚卸しし、primary home を再配置する。

| 現行の常設 | 問題 | 新しい home |
| --- | --- | --- |
| statusbar の `fps / 1920×1080 / Preview / Quality` | comp property が status に常設され、選択・時間と競合 | Preview panel / comp Info。statusbar は current time・selection・cache/error に絞る |
| statusbar の `.aid` chip 群 | viewer aid・marker・unit・sort・search・EC closed・tool 等が説明帯化 | 既定は非表示。非既定時だけ小さい status indicator + tooltip。操作経路は各 panel-head menu / viewer overlay に置く |
| `tl-foot` の Switches / Transfer / Timing toggle | timeline 表示切替が footer に常設 | timeline panel-head menu(`tlMenu`)または compact toggle へ集約。footer は work area / render 状態だけにする |
| `Frame Render Time: 13ms` | mock の説明的 parameter | render/progress 中だけ status に出し、平常時は Info/tooltip |
| `Work Area in–out` と `Duration` | ruler band と重複し、時間の意味が散る | work area は ruler band + edge handle。range readout は work area 選択時か Info。comp duration は comp Info / project comp row |
| `EC N Closed` | inspector の内部状態が app status に出る | Effect Controls panel head または selection 詳細。0 件なら出さない |
| `Cache ready` / `Selection` | 進行・選択の一次情報 | persistent に残す。error/progress は隠さない |

結果として既定の footer/status は「現在時刻・選択・cache/error・非既定 aid indicator」まで削り、説明文字列の帯を既定にしない。

## 4. 時間表示(FR-08)

時間は 1 つの time model から導き、表示役割を分ける。

| 役割 | 表示 | 規則 |
| --- | --- | --- |
| ruler tick | `axisLabel` の adaptive 短縮 | zoom/unit に応じて短くし、全目盛へ full timecode を反復しない |
| current time | transport/viewer の編集可能 field 1 箇所 | frame 精度が必要な入力はここへ集約。statusbar は同じ値の read-only mirror に留める |
| work area | ruler band + edge handle | range readout は選択時/Info。既定で footer に常設しない |
| layer in/out/duration | IODS 列または選択 layer readout | timing 列は表示切替で出し、値は `iodT` で unit に合わせる。全 layer へ full timecode を並べない |
| asset duration | project meta / comp Info | material 尺は project 側の責務。timeline の work area と混ぜない |

`timecode / frames / count / feet` の unit 切替は timeline menu に保持し、表示文字数・幅の削減を T06 の実測対象にする。

## 5. layer controls(FR-10)

現行 head は `twirl / icon / name / ops(6 switches) / xops(transfer) / iods(timing)`。配置候補を比較し、頻用操作の到達性と時間・key との対応を保つ。

| 候補 | 評価 | 判定 |
| --- | --- | --- |
| A: 現行の全常設 | switch・transfer・timing が同じ重さで並び、低頻度操作まで幅を食う | 不採用 |
| B: identity 左 + 高頻度 ops 右 + 低頻度 disclosure | 探索は name/track で行い、頻用 switch は右端で押せる。parent/matte/shy・transfer・timing は menu/Info へ下げる | 採用 |
| C: ops を左へ移す | title と時間範囲の対応が弱まり、track との視線が切れる | 不採用 |

採用契約:

- layer identity(twirl / kind icon / name)は左に残し、track の時間範囲と keyframe への対応を保つ。
- 高頻度 switch(visibility / solo / lock)は右端の icon group に残す。shy / parent / matte は context menu または Inspector へ移す。
- transfer controls(prop 展開の対象)は timeline display menu または group header の disclosure に移し、head の常設列にしない。
- IODS timing は選択 layer の readout または Info に置き、全行へ時間値を常設しない。表示切替で必要な人だけ出せるようにする。
- solo/lock/mute 等の group semantics は row・bar・graph で同じ意味を保ち、表示だけを変えても状態を失わない。

## 6. T05 / T06 への引継ぎ

| FR | この文書が固定するもの | T05 で適用するもの | T06 で検証するもの |
| --- | --- | --- | --- |
| FR-05 | list 既定、pselectCard の既定外し、meta の primary/on-demand 分離 | project panel・Project Item Info・catalog の PROJECT 標本 | 長名・複数 bin・音声/comp・選択/検索/分類/詳細開示 |
| FR-06 | label rail 廃止、group+icon+chip/filter、色は冗長 cue | `.label-bar` 撤去、label chip/filter、selected 表現 | 色なし分類、label あり/なし、選択/hover/focus |
| FR-07 | footer/status の item→home 対応表、既定の説明帯禁止 | statusbar/tl-foot の再構成、aid indicator の集約 | 旧常設項目の残存、error/progress の可視性 |
| FR-08 | time role 分離、adaptive tick、精密入力 1 箇所 | ruler/transport/workarea/iods/project duration の表示統一 | zoom/fps/frame 境界、衝突、frame 精度一致 |
| FR-09 | canvas topology 前提の情報配置 | canvas variant を正本へ反映、dockwin は fallback 証拠として保持 | topology/theme 独立判断の記録、全 surface 適用 |
| FR-10 | identity 左 + 高頻度 ops 右 + 低頻度 disclosure | timeline head/menu/Info の再構成 | selected/複数選択/hidden/solo/lock/展開・狭幅・長名 |

Canvas 暫定実装(`?variant=canvas`)はこの契約の第一適用として、`pselectCard` を `?pinfo=1` の時だけ表示し、`tlxfer` / `tliod` を既定 off、statusbar の persistent 項目を current time・selection・cache/error と非既定 aid indicator に絞り、`tl-foot` から render time・work area・duration の常設を外した。theme hue には依存しない。

fixture policy: 長い素材名・ラベル長短・分類なし・色なし・複数選択・solo/lock 混在・work area 端点・zoom in/out・`unit=` 全種・footer aid 多数点灯を最低 1 組ずつ含める。負例は「pselectCard が戻る」「label rail が戻る」「footer に説明 parameter が戻る」「full timecode が目盛へ反復する」「低頻度 layer 操作が head 常設に戻る」を注入して拒否を確認する。
