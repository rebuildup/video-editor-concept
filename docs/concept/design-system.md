# デザインシステム — BENCH

BENCH の画面は 1 枚の机の上の器具のように組まれる。画面全体の骨格は**グリッド**で決まる。色・書体・間隔・部品の状態は、そのグリッド上の位置に従う。

この文書の token は `mockups/css/tokens.css` に同じ名前で実装される。文書を先に決め、実装が追従する。

## 1. グリッドが最優先の構造

### 1.1 基本単位

基準は 4px。すべての寸法(余白、境界、行高、アイコン枠)は 4 の倍数、または情報密度上やむを得ない場合に 2 の倍数で決める。密度の高い画面でも値が散らばらないようにする。

| token | 値 | 用途 |
| --- | --- | --- |
| `--unit` | 4px | 基本単位 |
| `--space-1` | 4px | アイコンとラベルの中 |
| `--space-2` | 8px | 部品内側の詰め |
| `--space-3` | 12px | 部品どうしの間隔 |
| `--space-4` | 16px | パネル内側の標準余白 |
| `--space-6` | 24px | パネルの塊の間隔 |
| `--space-8` | 32px | 画面端の余白 |

### 1.2 編集画面のグリッド

1600×900 を基準画面とする。編集画面は縦 3 段、横 3 領域の構成に、段の高さ比を加えたものとする。

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ A ヘッダー 40px — プロジェクト/工程/実行中の処理/共有状態                      │
├──────────┬───────────────────────────────────────────┬───────────────────────┤
│ B 素材表 │ C 上段 58% — source monitor / program       │ D 検査 rail 300px     │
│   248px  │            monitor / 補助表示面               │  選択・処理・情報       │
│          ├───────────────────────────────────────────┤                       │
│          │ E 下段 42% — timeline(全幅)                  │                       │
└──────────┴───────────────────────────────────────────┴───────────────────────┘
```

- **A ヘッダー**は 40px の 1 行。工程(名前)、現在の event、処理状態、共有者の存在を 1 行に収める。
- **B 素材表**は 248px 固定。event と deployment を並べる。
- **C 上段**は横 2 面(source / program)+ 補助面(音や scope)。幅の比は 42 : 58 で、program を広く取る。編集者が見る面を小さくしない。
- **D 検査 rail**は 300px 固定。選択対象に対する情報と、適用済み処理の積み重なり。
- **E 下段**は timeline。幅は B〜D をまたぐ全幅。timeline は画面内で最も広い面であるべきで、帯が横につながって見えること。

上下比 58 : 42 の根拠は、program monitor が 16:9 で表示できる高さを確保しつつ、timeline に 3〜4 track の帯が収まる量にすること。上下比を反転すると、どちらかが破綻する。

### 1.3 補助グリッド

- 時間軸の刻みは 1 秒 = `--tc-second` px。zoom 段階は 4 段(0.5x / 1x / 2x / 4x)。
- 帯の高さは track ごとに固定し、track 高の切替はしない。同じ帯が常に同じ太さでないと、編集者は帯の位置を記憶できない。video track 64px、audio track 40px、title track 44px。
- ラベル列(track head)の幅は 132px。timecode と同じ等幅書体で、桁を揃える。

### 1.4 画面寸法への適応

1280×800 では、B 素材表を 208px、D rail を 264px へ詰め、上段比率を 54 : 46 とする。帯の高さ(Y 方向)は変えない。帯の高さを変えると、編集者が記憶している「帯の太さ」が崩れるため、幅だけが縮む。

## 2. タイポグラフィ

### 2.1 書体の役割

| 役割 | 書体 | 理由 |
| --- | --- | --- |
| 数値・timecode・素材番号・端の印字 | IBM Plex Mono | 桁揃えが必要なすべての場所。frame 単位の比較は等幅でしか成立しない |
| 画面の見出し・ラベル本文 | Inter | 等幅は読み物の行に長すぎる。UI テキストは等幅の連続と混ぜない |

装飾としての書体は使わない。

### 2.2 スケール

| token | size / line-height | 用途 |
| --- | --- | --- |
| `--text-edge` | 9px / 12px | 帯の縁の印字 |
| `--text-label` | 10px / 14px | panel ラベル、track 見出し、ボタンのラベル |
| `--text-body` | 11px / 16px | 一覧の項目名、短い本文 |
| `--text-readout` | 13px / 18px | timecode の表示値、計測値 |
| `--text-display` | 20px / 24px | 画面内で唯一の大きな数字(current timecode) |

`--text-display` は 1 画面に 1 箇所だけ置く。複数置くと、どれが現在の timecode かを一目で判らなくなる。

### 2.3 数値の扱い

- timecode と frame 数は必ず `font-variant-numeric: tabular-nums`。
- timecode は `HH:MM:SS:FF` の 11 文字幅で、桁を揃える。
- ラベルに数値を含める場合(素材番号 `A_CAM_01`、尺 `412 ft`)は等幅のまま。

## 3. 色彩

### 3.1 役割と token

色は「面」「線」「文字」「印」に分ける。面色の階調は 4 段までとし、闇の中に情報を沈めすぎない。

| token | 値 | 役割 |
| --- | --- | --- |
| `--surface-room` | `#08080a` | 画面全体の底 |
| `--surface-panel` | `#0d0d10` | panel の面 |
| `--surface-raised` | `#141419` | 帯・面の中の一段明るい部品 |
| `--surface-sunken` | `#050506` | 映像表示枠の凹み、scope の底 |
| `--line-hairline` | `rgba(255,255,255,0.07)` | 部品の境界 |
| `--line-strong` | `rgba(255,255,255,0.14)` | 選択された部品の境界 |
| `--ink-primary` | `#e9e7e2` | 本文・主表示 |
| `--ink-secondary` | `#96959d` | 補助ラベル |
| `--ink-tertiary` | `#6a6972` | 無効・背景情報 |
| `--accent` | `#f0a83c` | 採用・現在の位置・端の書き込み |
| `--accent-soft` | `rgba(240,168,60,0.16)` | 選択中の帯の面、候補の印 |
| `--accent-line` | `rgba(240,168,60,0.45)` | 選択の境界、snap 候補 |
| `--reject` | `#c96a5e` | 不採用 |
| `--warning` | `#d8b45a` | 音の状態の注意(風音、クリップ) |

### 3.2 アクセントの運用規則

琥珀は**光と手仕事の印**に使う。用途は 4 つだけである。

1. 現在の再生位置(playhead)
2. 選択されている対象
3. 採用(SELECT)の印と snap 候補
4. 帯の縁の書き込み

帯の面の塗り、ボタン、panel の背景には使わない。1 画面の中で琥珀が 4 箇所を超えるなら、強調すべき対象が多すぎている。対象を減らすか、記号の形を変える。

`--reject` は不採用にのみ使う。「削除」と「不採用」は別の操作であり、混同させない。

### 3.3 帯の面とコマ

帯は常に暗い(黒に寄せた面)。帯の中に描かれるコマだけが光る。帯の全面に色をつけると、コマの読めさが落ちる。track 種別の違いは帯の**枠**か**左端の記号**で表し、帯の面色では表さない。

## 4. 寸法と部品の基準

| token | 値 | 用途 |
| --- | --- | --- |
| `--row-h` | 24px | 一覧の 1 行 |
| `--control-h` | 24px | ボタン、入力、select |
| `--label-h` | 20px | panel の見出し行 |
| `--track-h-video` | 64px | video track の帯の高さ |
| `--track-h-audio` | 40px | audio track の帯の高さ |
| `--track-h-title` | 44px | title / graphic track の帯の高さ |
| `--head-w` | 132px | track head(ラベル列)の幅 |
| `--thumb-w` | 48px | コマの基準幅(zoom 1x) |

操作対象の最小寸法は 24×24px とする。トリムハンドル、playhead つまみ、rating ボタンなど、指やカーソルで触れる部品は例外なくこれを満たす。

## 5. 操作状態

部品の状態は「色」「境界」「高さ」で記述し、影で区別しない。影は「物の重なり」にだけ使う(帯が台に落とす影、選択中の面の沈み込み)。装飾的な浮遊影は使わない。

| 状態 | 面 | 境界 | 補足 |
| --- | --- | --- | --- |
| default | `--surface-raised` | `--line-hairline` | |
| hover | `--surface-raised` | `--line-strong` | 面は変えず境界で応える |
| focus | `--surface-raised` | `--accent-line` | `:focus-visible` のみ。キーボード操作時だけ |
| active | `--accent-soft` | `--accent-line` | 押下中 |
| selected | `--accent-soft` | `--accent` | 選択中。amber の面と境界 |
| disabled | `--surface-panel` | `--line-hairline` | 文字は `--ink-tertiary`、操作不可 |
| conflict | `--surface-raised` | `--warning` | 音声の重なりなど、注意が必要な状態 |

hover は面の明るさを変えるのではなく、境界の変化で応える。既存の token で表現できない状態だけ token を増やす。

## 6. 映像制作固有の部品

一般的な web 部品(カード、ボタン、フォーム)だけで画面は組めない。固有の部品を定義する。

### 6.1 帯(strip)

timecode 軸上の 1 区間。video track ではコマの列として、audio track では波形として描く。

- 外枠は `--line-hairline`、面は `--surface-raised`
- 両端に trim ハンドル(6px 幅、hover で `--accent` の縦線)
- 選択されると面が `--accent-soft` になり、左端に 2px の `--accent` 縦線が入る
- 名前と尺は左上に `--text-label` で描く。**コマの上に被せない**。コマが読めなくなる

### 6.2 コマ(frame)

帯の中の 1 コマ。`--thumb-w` × 帯の高さで、隣接するコマと隙間なく並ぶ。同期済みのコマは映像を、未同期は枠と「未同期」の印で表す。コマがない区間は空のままにする(空のコマを描くと、存在しない尺に見える)。

### 6.3 波形(waveform)

audio track と音の確認面に描く。RMS の envelope を `--ink-secondary` の塗りで、peak を `--line-strong` の線として重ねる。両側表示(左右チャンネル)とする。単一チャンネル表示では、位相の問題が判断できない。

### 6.4 timecode 表示

等幅・tabular。current timecode は `--text-display`、区間の in/out は `--text-readout`。区間は `HH:MM:SS:FF` の 2 値を表示し、差分(尺)も隣に置く。

### 6.5 縁の書き込み(edge mark)

帯の縁(上下の細帯)に書かれる注記。高さ 12px。rating の印(採用=琥珀の点、保留=灰の点、不採用=赤い点)と、短い本文(最大 24 文字)を表示する。hover で全文を tool 表示する。

矩形 marker と違い、縁の書き込みは**対象の帯に属する**。帯を移動させると書き込みも動く。event 全体への注記は、素材表の event 行に書く。

### 6.6 playhead

現在位置。1px の琥珀の縦線と、上端の三角(handle)で示す。scrub 中は縦線だけが追い、handle は動かさない(ノイズを増やさないため)。

### 6.7 検査欄(inspector rail)

選択中の対象に対する情報を 3 段(識別情報 / パラメータ / 適用済み処理)で縦に積む。段の間は hairline 1 本で区切る。段を card で分けることはしない(数値どうしの比較ができなくなる)。

### 6.8 snap 候補

snap が働く位置には、琥珀の縦線 1 本を timecode 軸上に描く。候補は 1 箇所だけ(最も近いもの)を表示する。

## 7. 部品カタログによる検証

`mockups/system.html` が本システムの全部品を 1 画面に並べる。状態ごとに並べることで、状態の取りこぼしと、状態間の視認性差を一度に検査できる。

カタログに並べるもの:

- 帯(video / audio / title / 不採用 / 選択中 / 部分的選択)
- コマ(実画 / 未同期 / proxy)
- 波形(単ch / ステレオ / 無音)
- timecode(current / in / out / 尺)
- 縁の書き込み(採用 / 保留 / 不採用 / 本文あり)
- playhead / trim ハンドル / snap 候補
- 操作状態(default / hover / focus / active / selected / disabled / conflict)
- ボタン(標準 / アイコン / 主 / 危険)、入力、select、toggle、meter、scope

## 8. 参照

- 領域・機能・操作体系: `docs/concept/product-definition.md`
- 画面構成: `docs/concept/information-architecture.md`
- 視覚方向の判断根拠: `DESIGN-BRIEF.md`
- 既存ソフトの baseline: `docs/research/pro-editor-baseline.md`
