# 情報設計 — BENCH

`product-definition.md` の機能定義から画面を割り当てる。ここにない画面は作る理由がなく、ここにある画面には機能定義上の根拠がある。

画面の記述は機能層の普遍語で行う。`product-definition.md` の用語集(素材表・event・deployment・moment・帯・継ぎ目・縁の書き込み等)をそのまま使い、フィルム・ライトテーブル・ゲートといった表現上のメタファーは構造の前提にしない。メタファーは `mockups/` の描画層に閉じ込める。

## 1. 全体構造

BENCH は 1 つの application である。工程ごとに別ページを用意せず、**同じ timecode 軸を保ったまま中央の作業面だけを差し替える**。

```
┌───────────────────────────────────────────────────────────────────────────────┐
│ A ヘッダー(40px)                                                              │
│  工程 | event | 処理状態 | 共有 | 書き出し                                      │
├───────────┬───────────────────────────────────────────────┬───────────────────┤
│ B 素材表   │ C 作業面(工程によって中身が変わる)              │ D 検査 rail(300px)│
│  (248px)  │                                               │                   │
│           │   SELECT: deployment の並置と同期音             │  選択中の対象      │
│           │   EDIT   : source / program monitor            │  適用済みの処理     │
│           │   DEVELOP: 色の操作 + scope                     │  状況と注記        │
│           │   MIX    : 波形 + ミキサー                        │                   │
│           │   REVIEW : version と注記                       │                   │
├───────────┴───────────────────────────────────────────────┴───────────────────┤
│ E timeline(全幅・常に存在)                                                     │
└───────────────────────────────────────────────────────────────────────────────┘
```

工程を切り替えても E は消えない。timecode 軸が保たれるので、ユーザーは「今どの工程段階にいるか」を見失わない。工程の違いは C の面と D rail の内容だけで現れる。

### なぜ工程をページにしないか

工程をページで分けると、編集者は「この区間を色調整したい」と思うたびに別ページへ移動し、timecode 軸と選択状態を引き継ぐ必要がある。DaVinci Resolve の Color ページと Premiere の Lumetri は、まさにこの引き継ぎを前提にページをまたぐ設計をしている。BENCH は引き継ぎそのものをなくす。選択した区間に検査を適用し、そのまま編集に戻る。

例外は SELECT と REVIEW である。SELECT は編集前の選別という別種の作業であり、REVIEW は編集が閉じた後の共有という別の目的を持つ。この 2 つだけ別面の性格が強い。

## 2. 画面一覧

### S1 SELECT — deployment の並置で moment を選ぶ

**目的**: 同じ event を撮った複数の deployment を同時に見ながら、採用する moment を選ぶ。

| 領域 | 中身 |
| --- | --- |
| A ヘッダー | 工程 = SELECT。event 名と撮影日、処理状態 |
| B 素材表 | event の一覧(撮影日、deployment 数、尺、採用数)。event を選ぶと C に開く |
| C 作業面 | 上の帯 = deployment ごとの映像プレビュー。帯は event 内 timecode で揃っている。下の帯 = 同期音源の波形。選択中の deployment の映像と音を同時に再生する |
| D 検査 rail | 選択中の moment の情報(rating、尺、deployment ごとの映像の状態、再生位置、注記) |
| E timeline | program ではない。採用した moment だけを並べた選別リールが下部に薄く表示され、Assembly への受け渡し口になる |

**この画面で完了するタスク**: moment の in/out 指定、rating の変更(採用/保留/不採用)、縁の書き込み、選別リールへの送出。

**この画面で完了しないタスク**: program 上の trim、色・音の処理、version 書き出し。これらは EDIT 以降の画面に委ねる。

この画面で成立する判断は「どの moment を採用するか」「どの deployment の映像を使うか」「内蔵音で持つのか boom 音源で持つのか」の 3 つ。

### S2 EDIT — 帯を並べて program を作る

**目的**: 採用した moment を program に並べ、trim で詰める。

| 領域 | 中身 |
| --- | --- |
| A ヘッダー | 工程 = EDIT。program 名、尺、未書き出しの変更件数 |
| B 素材表 | 素材(または event)の一覧。採用 rating の帯で絞り込める |
| C 作業面 | source monitor(左)と program monitor(右)。両者は同じ event 軸で同期する。program は常に timecode 付き |
| D 検査 rail | 選択中の帯の情報(in/out、尺、deployment、速度、リンク状態、適用済み処理) |
| E timeline | program。video track(V1 本編、V2 B-roll、V3 title)、audio track(A1 boom、A2 環境音、A3 music)。各 track は head(名称、lock、mute、solo)と帯の列 |

**この画面で完了するタスク**: 帯の配置・移動・trim(4 種)・blade・insert/overwrite・ripple delete・link/unlink、in/out の設定、速度変更、縁の書き込み、検査の解除。

**この画面で完了しないタスク**: 色の調整(S3)、音のレベル・pan 調整(S4)、version 書き出し(S5)。処理の適用は S2 からもできるが、調整そのものは各専用面で行う。

source monitor と program monitor を左右に置き、編集者が「元」と「now」を同時に見るのは Premiere と Resolve の共通形である。この 2 面は省略しない。省略すると trim の判断が 1 往復増える。

### S3 DEVELOP — 選択区間の色を調整する

**目的**: 選択した区間(または帯)に色の処理を重ねる。

| 領域 | 中身 |
| --- | --- |
| C 作業面 | 左: program monitor(調色結果を即時に見る)。右: 調整の操作面(露出、コントラスト、彩度、ホワイトバランス)と scope(波形・Vectorscope) |
| D 検査 rail | 適用済みの検査の積み重なりと、各検査の解除 |
| E timeline | EDIT と同じ。選択区間に検査の印が乗る |

**この画面で完了するタスク**: 検査の追加・調整・解除、scope の確認。

**この画面で完了しないタスク**: 区間の編集そのもの。色の操作は選択範囲に対する処理であり、帯の並びは変えない。

調整は「数値を 1 つずつ触る」型ではなく、**scope を見ながら主要 4 項目を直接触る**型にする。数値入力は補助として併置するが、scope の形が判断の主体である。node editor や合成は対象外(product-definition の Won't)。

### S4 MIX — 選択区間の音を調整する

**目的**: 選択した区間の音を調整する。

| 領域 | 中身 |
| --- | --- |
| C 作業面 | 上: 選択区間の波形(ステレオ、peak と RMS)。下: ミキサー(track ごとの level、pan、mute、solo、meter) |
| D 検査 rail | 選択中の音源の情報(sync offset、level、EQ) |
| E timeline | EDIT と同じ。音声 track の帯が選択されている |

**この画面で完了するタスク**: level・pan・mute・solo の調整、音の in/out の確認。

**この画面で完了しないタスク**: 音声の合成・エフェクト。Won't に定めた範囲は扱わない。

音は映像の従属ではない。S4 は独立した面として十分な面積を持つ。

### S5 REVIEW — version を書き出し、注記を受ける

**目的**: 制作側へ渡す version を書き出し、返ってきた注記を処理する。

| 領域 | 中身 |
| --- | --- |
| C 作業面 | 左: version の一覧(名前、書き出し日時、preset、検品状態)。右: 再生する version と、受信した注記の一覧 |
| D 検査 rail | 選択した注記の情報(作成者、時刻、対象 timecode、状態) |
| E timeline | 書き出した version の timecode 軸。注記は timecode 上の印として並ぶ |

**この画面で完了するタスク**: version の書き出し(縦横比の選択を含む)、注記の確認と対象への移動。

**この画面で完了しないタスク**: 注記に基づく編集そのもの。注記は timecode と結びついて EDIT へ戻すための参照である。

注記は矩形の marker ではなく、帯の縁の書き込みとして扱う。返ってきた version には、その注記がそのまま timecode と結びついて残る。

## 3. 状態モデル

編集環境は 4 つの独立した状態を同時に持つ。

| 状態 | 持ち方 | 影響する面 |
| --- | --- | --- |
| **playhead**(現在位置) | timecode 1 つ。全工程で共有 | C 作業面、D rail の表示、E timeline |
| **selection**(選択) | 対象と範囲(単一 / 連続 / 全 track) | D rail、C 作業面、適用される処理 |
| **rating**(採用状態) | moment ごとに 3 状態 | B 素材表、S1 の C 作業面、選別リール |
| **pass**(適用済み処理) | 区間ごとに順序付きの処理の列 | D rail、E timeline の印 |

この 4 つを混ぜない。既存の編集ソフトでは「選択」と「再生位置」が混ざりやすく、「現在見ているフレーム」と「選んだ範囲」を混同する事故が起きる。BENCH では playhead は常に 1px の縦線で示し、selection は別の表現(帯の面と境界)で示す。

## 4. 操作体系

### 4.1 系統別の操作

| 系統 | 操作 | 置き場所 |
| --- | --- | --- |
| 再生 | 再生/停止、J/K/L shuttle、frame 前後、速度 | ヘッダーの transport、キーボード |
| 位置 | playhead 移動、zoom、スクロール | timeline 上部、キーボード |
| 選択 | 帯を選ぶ、範囲を選ぶ、解除 | timeline、素材表 |
| 編集 | blade、trim(4 種)、insert/overwrite、ripple delete、lift、copy | timeline、キーボード |
| 選別 | rating 変更、moment を作る、選別リールへ送る | S1、S2 |
| 処理 | 検査・交じり・焼き付けの適用と解除 | D rail、S3、S4 |
| 共有 | version の書き出し、注記の作成と解消 | S5 |
| 復元 | undo/redo | ヘッダー、キーボード |

### 4.2 主要なキーボード

| キー | 動作 |
| --- | --- |
| Space | 再生 / 停止 |
| J / K / L | 逆 / 停止 / 早送り shuttle |
| ← / → | 1 frame 移動 |
| Shift + ← / → | 1 秒移動 |
| I / O | in point / out point を設定 |
| Cmd/Ctrl + B | 帯を切る(blade) |
| Cmd/Ctrl + Z / Shift + Z | undo / redo |
| A | 選択範囲を再生(編集した部分だけ見直す) |
| Cmd/Ctrl + 1〜5 | 工程(SELECT / EDIT / DEVELOP / MIX / REVIEW) |
| Cmd/Ctrl + K | 選択範囲に再生 head を合わせる |

「A で選択範囲だけ再生」は、編集者が trim の結果を即座に確かめるための操作であり、既存ソフトの「trim 後に範囲だけ見直す」往復に対する直接的かつ低コストな答えになる。

### 4.3 選択の 3 状態

| 対象 | 選び方 | 用途 |
| --- | --- | --- |
| 単一 | 帯をクリック | 帯の情報を見る |
| 連続 | 帯をドラッグ | 処理(検査・交じり)を適用する対象 |
| 全 track | 複数帯のクリック | まとめて処理する |

## 5. 情報の所在

| 情報 | 場所 | 理由 |
| --- | --- | --- |
| 現在の timecode | ヘッダー、program monitor 枠、timeline 上端 | 3 箇所で一致している必要があり、どれか 1 つでは見落とす |
| 選択中の対象の情報 | 検査 rail | 編集者は「いま何を選んでいるか」を右側で常に見る |
| 採用状態 | 素材表の行、moment の縁、選別リール | 採用判断は素材側の属性であり、program 側ではない |
| 注記・申し送り | 帯の縁、素材表の event 行、検品版の注記一覧 | 対象と timecode に結びついて残す |
| 適用済みの処理 | 検査 rail と timeline の印 | 「何が重なっているか」を 1 画面で確かめる |
| 音声の波形 | 音 track の帯、音源の選択時 | 音の判断は波形を見て行う |
| 素材の一覧 | 素材表 | 検索と sort の対象 |

## 6. 主要タスクの経路

### 6.1 採用して組み上げる

1. SELECT 工程で event を開く → C 作業面に deployment が並ぶ
2. deployment を再生して moment を選ぶ(I/O) → rating を「採用」にする
3. 複数の moment を並べる → 選別リールに並ぶ
4. 選別リールから program へ送る → EDIT 工程の V1 に帯が並ぶ
5. 各帯を trim する(4 種の trim、キーボード主体)

### 6.2 音に決める

1. EDIT 工程で帯を選ぶ → 検査 rail で同期先(boom / 内蔵)を選ぶ
2. MIX 工程へ移る(工程は変わるが timecode と選択は保たれる)
3. 波形を見て、無音の区間や風音の区間を切り落とす
4. level と pan を調整し、meter で見ながら確定する

### 6.3 作り手に渡す

1. REVIEW 工程で version を書き出す(preset と縦横比を選ぶ)
2. 書き出した version に、受け取った注記が timecode 上の縁の書き込みとして並ぶ
3. 注記の対象 timecode へ移動し、該当箇所を編集する
4. 修正版を書き出し、version の履歴が残る

## 7. 画面と機能の対応

`product-definition.md` の Must 機能と画面の対応を示す。画面に出ない機能は理由を添える。

| 機能 | 担当画面 |
| --- | --- |
| 素材表(bin)と sort/filter | 全画面(B 素材表) |
| proxy 再生 | 全画面(ヘッダーの proxy 切替) |
| source / program monitor | S2 |
| 複数 deployment の同時表示 | S1、S2 の素材表(C 参照) |
| in/out point と mark | S1、S2 |
| 選別 rating | S1、S2 |
| 選別リール | S1(E timeline 下部) |
| timeline と複数 track | S2 以降の全画面 |
| trim 4 種 / blade / insert / overwrite / ripple delete | S2 |
| snapping | S2 |
| link/unlink | S2 |
| undo | 全画面(ヘッダー) |
| 速度変更、静止画 | S2(検査 rail) |
| nested sequence | S2(素材表の event 要素を program に送る) |
| 縁の書き込み | S2 以降 |
| version の書き出し | S5 |
| 縦 version の切り出し | S5 |
| 音の level/pan/mute/solo | S4 |
| カラーの主調と scope | S3 |
| 字幕・ナレーション | S2 の V3 track(焼き付け) |

画面に出ない機能はない。Won't 機能(合成 node editor、3D、撮影、自動選別)は prototype の対象外であり、UI にも出さない。

## 8. 既存 NLE との画面・操作対応

| BENCH | Premiere Pro | DaVinci Resolve | Final Cut Pro |
| --- | --- | --- | --- |
| B 素材表 | Project panel | Media pool | Browser / Event Library |
| C source monitor | Source monitor | Source viewer | Viewer(ソース) |
| C program monitor | Program monitor | Program viewer | Viewer(プログラム) |
| E timeline | Timeline | Timeline(Edit ページ) | Timeline(Magnetic) |
| D 検査 rail | Effects Controls / Lumetri | Inspector(Color ページ) | Inspector |
| S1 SELECT | (なし。In/Out + Marker で代替) | Cut ページ + Marker | Viewer + Favorites |
| S3 DEVELOP | Lumetri Color | Color ページ | Color inspector |
| S4 MIX | Audio Track Mixer | Fairlight ページ | Audio inspector |
| S5 REVIEW | Export + Productions | Deliver ページ | Share / Versions |

BENCH の差分は「工程をページにせず、同一 timecode 軸の上で作業面だけを差し替える」点と、「選別を独立した工程として先に置く」点にある。

## 9. 未解決

- S1 の C 作業面で、何本の deployment を同時に表示するか。2 台が基本か、4 台まで扱う現場があるか【要確認】
- 縦 version の編集モデル(companion sequence か、program 内の別 track か)【要確認】
- 工程 S3〜S5 の遷移を、キーボードだけで完結させるか【要確認】

## 参照

- 領域・機能・操作体系: `docs/concept/product-definition.md`
- 既存ソフトの baseline: `docs/research/pro-editor-baseline.md`
- 画面寸法と部品: `docs/concept/design-system.md`
