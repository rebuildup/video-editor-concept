# 情報設計 — STRATA

`product-definition.md` の機能定義から画面を割り当てる。ここにない画面は作る理由がなく、ここにある画面には機能定義上の根拠がある。

画面の記述は機能層の普遍語で行う。`product-definition.md` の用語集(Project・Bin・Footage・Composition・Layer・Property・Keyframe・Effect・Mask・Track Matte・Parenting・Render Queue・Work Area 等)をそのまま使い、フィルム・編集台といった表現上のメタファーは構造の前提にしない。

## 1. 全体構造

STRATA は 1 つの application である。工程ごとに別ページを用意せず、**同じプロジェクトと同じ時間軸を保ったまま、パネルの表示と内容を変える**。

```
┌───────────────────────────────────────────────────────────────────────────────┐
│ A メニューバー(30px) — File / Edit / Composition / Layer / Effect / View / Window / Help │
├───────────────────────────────────────────────────────────────────────────────┤
│ B ツールバー(36px) — tool 選択・preview・resolution・guide 表示                │
├──────────┬───────────────────────────────────────────────┬───────────────────┤
│ C Project│ D Composition viewer                          │ E Tabs(右カラム)   │
│  panel   │   (comp の表示・overlay・preview)               │  Effect Controls  │
│  (300px) │                                               │  Effects&Presets  │
│          │                                               │  Preview          │
│          │                                               │  Info             │
│          │                                               │  Render Queue     │
│          │                                               │  Scopes           │
├──────────┴───────────────────────────────────────────────┴───────────────────┤
│ F 時間帯 — layer/property rows(keyframe 内包)・graph editor・work area        │
│   (Finish ではこの位置が Scopes に置き換わる。§1.1)                            │
└───────────────────────────────────────────────────────────────────────────────┘
```

パネルは dock 可能であり、ユーザーは配置を変えられる。上記は既定の配置であり、固定ではない。ただし次の 3 つの面は常に存在する。

- **D Composition viewer**: 現在のコンポジションの結果を表示する。時間と選択に連動する
- **C Project panel**: プロジェクトの素材とコンポジションの一覧。常にアクセス可能
- **時間帯**: 下段の作業帯。既定では F Timeline(現在のコンポジションの層構造と時間変化。D と同じ時間軸を共有する)だが、ワークスペースが Finish の時は Scopes(waveform・vectorscope・histogram)に置き換わる。時間軸の表示そのものが作業目的で入れ替わる面であり、パネルの有無ではなく内容が変わる

### 1.1 ワークスペースと時間帯の対応

STRATA のワークスペース(Composite / Animate / Finish / Review)は別ページではなく、同じプロジェクトと同じ時間軸を保ったままパネルの表示と内容を変える面である。時間帯の内容はワークスペースごとに次のように対応する。

| ワークスペース | 時間帯の内容 |
| --- | --- |
| Composite | Timeline(layer bars / keyframes / work area) |
| Animate | Timeline + graph editor(graph mode) |
| Finish | Scopes(waveform・vectorscope・histogram)。Timeline は表示しない |
| Review | 再生用の Timeline(プレビューとワークエリアの確認に限定) |

E のタブは作業対象によって内容が変わる。レイヤーを選べば Effect Controls、エフェクトを探せば Effects & Presets、出力を決めれば Render Queue が前面に出る。Scopes は E のタブとしても存在し得るが、Finish では時間帯そのものが Scopes になる。

### なぜ工程をページにしないか

コンポジションの中で「色を見たい」「音を聞きたい」「図版を動かしたい」は、すべて同じ時間軸の上の操作である。工程をページで分けると、作業のたびに時間軸と選択状態を引き継ぐ必要が生じる。STRATA は引き継ぎそのものをなくす。パネルを切り替えても、タイムラインとコンポジションビューアの状態は保たれる。

## 2. パネル一覧

| パネル | 役割 | 主な内容 |
| --- | --- | --- |
| Project | プロジェクトの素材とコンポジションの一覧 | bins・footage・compositions・assets。検索・label・thumbnail |
| Composition | コンポジションの結果表示 | comp 表示・resolution 切替・guide/safe area・overlay(layer 名・mask・path) |
| Timeline | 層構造と時間変化の表示・編集 | layer/property の行構造(プロパティ行はキーフレームを内包)・操作列・layer bars・work area・graph editor |
| Effect Controls | 選択中レイヤー/エフェクトのパラメータ | transform・effects・mask・matte・audio の値編集 |
| Effects & Presets | エフェクト・preset の一覧と検索 | category・検索・drag & drop |
| Preview | プレビュー制御 | quality・resolution・frame rate・cache |
| Info | 選択対象の情報 | layer・property・keyframe の値と状態 |
| Render Queue | 書き出しキュー | queued comps・output module・status・progress |
| Scopes | 色の客観的表示 | waveform・vectorscope・histogram |

## 3. 状態モデル

STRATA は 4 つの独立した状態を同時に持つ。

| 状態 | 持ち方 | 影響する面 |
| --- | --- | --- |
| **time**(現在時間) | コンポジション時間。1 つの値 | D Composition viewer、F Timeline、E Preview |
| **selection**(選択) | 対象と範囲(レイヤー・プロパティ・キーフレーム) | E Effect Controls、F Timeline、D overlay |
| **work area**(対象区間) | タイムライン上の範囲 | F Timeline、E Preview、Render Queue |
| **graph mode**(表示モード) | layer bars / keyframes / graph editor | F Timeline |

この 4 つを混ぜない。time は常に 1 つの値であり、selection は対象の種類によって意味が変わる。work area は preview と render の範囲を決め、graph mode はタイムラインの表示形式を切り替える。

## 4. 操作体系

### 4.1 ツール

ツールバーに常時表示する tool は次の通り。

| Tool | 用途 |
| --- | --- |
| Selection(V) | レイヤー・プロパティ・キーフレーム・マスク頂点の選択と移動 |
| Hand(H) | コンポジションビューアの pan |
| Zoom(Z) | コンポジションビューアの拡大縮小 |
| Shape tools | rectangle・ellipse・polygon・star の作成 |
| Pen(G) | マスク・シェイプのパス描画 |
| Type(T) | テキストレイヤーの作成・編集 |
| Brush(B) | paint の適用(Should) |
| Camera tool | 3D カメラの操作(Should) |

### 4.2 キーボード

| キー | 動作 |
| --- | --- |
| Space | preview 開始/停止 |
| ← / → | 1 frame 移動 |
| Shift + ← / → | 1 秒移動 |
| , / . | 前/次フレーム(AE 標準) |
| I / O | layer の in/out point を設定 |
| [ / ] | layer の start を playhead に合わせる / end を playhead に合わせる |
| Cmd/Ctrl + B | レイヤーを playhead で分割 |
| Cmd/Ctrl + D | レイヤーを複製 |
| Cmd/Ctrl + Z / Shift + Z | undo / redo |
| Cmd/Ctrl + Shift + G | graph editor の表示切替 |
| Cmd/Ctrl + Shift + C | pre-compose |
| F | keyframe を追加/削除(選択プロパティ) |
| U | 変更されたプロパティを表示 |
| P / S / R / T / A | position / scale / rotation / opacity を選択 |
| Shift + P / S / R / T / A | 複数プロパティを同時選択 |

### 4.3 マウス操作

| 操作 | 動作 |
| --- | --- |
| Layer bar ドラッグ | レイヤーの時間位置を移動 |
| Layer bar 端ドラッグ | レイヤーの in/out をトリム |
| Keyframe diamond ドラッグ | キーフレームの時間位置を移動 |
| Graph editor 内ドラッグ | キーフレームの値・速度・接線を編集 |
| Composition viewer ドラッグ | 選択レイヤーの位置を変更(transform) |
| Composition viewer ハンドル | 選択レイヤーの位置・拡大・回転を直接編集する overlay |
| Scroll | タイムラインの時間スクロール。Cmd/Ctrl+scroll でズーム |
| 右クリック | 対象固有のコンテキストメニューを開く(§4.4) |

### 4.4 コンテキストメニュー

制作対象ごとに固有のメニューを持つ。項目はその対象に対して実際に行える操作で構成し、メニューの階層は 1 段までとする。

| 対象 | メニューの内容 |
| --- | --- |
| レイヤー行・レイヤーバー | 表示切替・Solo・Lock・複製・分割・削除・Pre-compose・マット設定・親の指定・レイヤー名の変更 |
| プロパティ行 | キーフレーム化の切替・すべてのキーフレームを削除・グラフエディターで表示・補間の一括変更 |
| プロパティ行のキーフレーム diamond | キーフレームを削除・補間の変更(linear / bezier / hold)・キーフレーム補助 |
| コンポジションビューア | 選択レイヤーの変形・ガイドの表示切替・解像度の変更・ビューのリセット |

## 5. 情報の所在

| 情報 | 場所 | 理由 |
| --- | --- | --- |
| 現在の timecode | D Composition viewer、F Timeline ruler、E Preview | 3 箇所で一致している必要があり、どれか 1 つでは見落とす |
| 選択中の対象の情報 | E Effect Controls、E Info | 制作者は「いま何を選んでいるか」を右側で常に見る |
| レイヤーの時間構造 | F Timeline | 層の積層と時間変化はタイムラインで見る |
| コンポジションの結果 | D Composition viewer | 見え方はビューアで確かめる |
| エフェクトの一覧 | E Effects & Presets | 適用可能な処理の一覧 |
| 書き出し状態 | E Render Queue | キューの進行と結果 |
| 色の客観的情報 | Scopes(E タブまたは Finish の時間帯。§1.1) | 色の判断は scope で行う |
| 素材の一覧 | C Project panel | 検索と分類の対象 |

v0.3.0 では `canvas` topology を暫定採用し、情報の所在は `visual-control-redesign/workspace-information.md` の persistent / contextual / on-demand に従う。現在時間は transport/viewer の編集可能 primary field を正本とし、statusbar は read-only mirror に留める。PROJECT 詳細は selection / Info / 開示へ移し、footer・statusbar の説明 parameter 常設をやめる。

## 6. 主要タスクの経路

### 6.1 素材を選んでコンポジションに積む

1. C Project panel で footage を選ぶ → D Composition viewer で audition(D で footage を直接プレビューできる)
2. 良い瞬間を label 色でマークし、selects bin に集める
3. 新しい composition を作成、または既存 comp を開く
4. footage をタイムラインにドラッグして layer として追加
5. layer の in/out を I/O で調整し、開始時刻をドラッグで配置

### 6.2 レイヤーに動きを与える

1. F Timeline で layer を選択 → E Effect Controls で transform を表示
2. position・scale・opacity の stopwatch をオンにしてキーフレームを打つ
3. 時間を進めて値を変更 → キーフレームが自動追加される
4. Cmd/Ctrl+Shift+G で graph editor に切替 → 曲線を直接編集
5. D Composition viewer で preview して確認

### 6.3 色と音を整えて納品する

1. adjustment layer を追加し、Curves・Exposure 等のエフェクトを適用
2. E Scopes で waveform・vectorscope を見ながら値を調整
3. 音声レイヤーの Audio Levels を調整、meter で確認
4. E Render Queue でコンポジションをキューに追加
5. output module で 16:9 と 9:16 の 2 種類を設定してレンダー

## 7. 機能とパネルの対応

`product-definition.md` の Must 機能とパネルの対応を示す。

| 機能 | 担当パネル |
| --- | --- |
| Project panel と Bin | C Project |
| Footage の audition | C Project → D Composition |
| Label と Selects bin | C Project |
| 複数 footage の比較 | C Project(選択)→ D Composition |
| Composition | F Timeline(表示対象)、D Composition(結果) |
| Layer stack | F Timeline |
| Layer controls | F Timeline |
| Property rows | F Timeline |
| Layer types | F Timeline、E Effect Controls |
| Transform | E Effect Controls、D Composition |
| Pre-compose | F Timeline、Cmd/Ctrl+Shift+C |
| Parenting | E Effect Controls、F Timeline |
| Track Matte | E Effect Controls |
| Keyframe | F Timeline、E Effect Controls |
| Graph Editor | F Timeline(graph mode) |
| Work Area | F Timeline |
| Time stretch | E Effect Controls |
| Effects & Presets | E Effects & Presets |
| Effect Controls | E Effect Controls |
| Adjustment Layer | F Timeline、E Effect Controls |
| Mask | E Effect Controls、D Composition |
| Shape Layer | D Composition、E Effect Controls |
| Text Layer | D Composition、E Effect Controls |
| Trim Paths | E Effect Controls |
| Scopes | E Scopes / Finish の時間帯(§1.1) |
| Color effects | E Effects & Presets、E Effect Controls |
| Audio levels | E Effect Controls |
| Waveform | F Timeline |
| Render Queue | E Render Queue |
| Output Module | E Render Queue |
| Undo/Redo | Cmd/Ctrl+Z / Shift+Z |

## 8. 既存コンポジティング環境との対応

| STRATA | After Effects | DaVinci Resolve(Fusion) | Cavalry |
| --- | --- | --- | --- |
| Project panel | Project panel | Media Pool / Library | Project panel |
| Composition viewer | Composition panel | Viewer | Canvas |
| Timeline | Timeline panel | Timeline / Node editor | Graph / Timeline |
| Effect Controls | Effect Controls panel | Inspector | Properties panel |
| Effects & Presets | Effects & Presets panel | Effects library | Library |
| Preview | Preview panel | Viewer controls | Preview |
| Info | Info panel | (なし) | Info |
| Render Queue | Render Queue panel | Deliver page | Render queue |
| Scopes | (なし、Lumetri 内) | Scopes panel | Scopes |

STRATA の差分は「素材選別をコンポジション制作の前段として明示する」点と、「図版・ラベル・タイポグラフィを同じ時間軸のレイヤーとして扱う」点にある。ドキュメンタリー仕上げはその一領域であり、CM・MV 等の表現主導の制作も同じモデルの上にある。

## 9. 未解決

- audition の UI 形態(単一プレビューか、複数候補の同時表示か)【要確認】
- 縦 version の編集モデル【要確認】
- 音声ミキサーの要否【要確認】

## 参照

- 領域・機能・操作体系: `docs/concept/product-definition.md`
- コンポジティング系ツールの baseline: `docs/research/compositing-baseline.md`
