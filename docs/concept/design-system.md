# デザインシステム — STRATA

STRATA の画面は、プロのデスクトップアプリケーションとしての規律の上に組まれる。装飾的なテーマやメタファーを持たず、情報の階層と操作の状態を、色・境界・寸法・書体の体系で表現する。

この文書は構造契約と採用視覚方向の正本である。`mockups/css/tokens.css` と `mockups/css/ui.css` は採用方向 current(コンポーネント体系)を実装し、`mockups/css/variants/` 以下は比較案の再現差分である。文書を先に決め、実装が追従する。コンポーネント体系の受入契約は §1.13、採用の記録は §1.14、実画面の造形・UX の受入条件は §1.15・§1.16 を正とする。次期候補では §1.16 を優先し、旧採用結果は比較ベースラインとして保つ。

## 0. 設計原則

- **機能が見た目を決める**。情報の種類(選択・現在・警告・無効)に対応する視覚表現を先に定義し、部品はその表現を使う。テキストバッジで情報を代替しない
- **密度は構造で保つ**。情報を削るのではなく、グリッド・階層・整列で整理する
- **状態は一貫する**。同じ意味の状態は、どの部品でも同じ視覚言語で表す
- **等幅数字は時間のため**。timecode・フレーム・座標・割合など桁揃えが必要な数値だけを等幅書体にする

## 1. Foundations

### 1.1 カラー

色は「面(surface)」「線(line)」「文字(ink)」「機能色(accent/semantic)」に分ける。面の階調は用途ごとに固定し、任意の明度を増やさない。

#### Surface — 背景と面

| token | 値 | 用途 |
| --- | --- | --- |
| `--bg-app` | `#17181c` | アプリケーション全体の底 |
| `--bg-panel` | `#1d1f24` | パネル・ドック領域の面 |
| `--bg-raised` | `#24262c` | コントロール・行・入力の面 |
| `--bg-hover` | `#2b2e35` | hover 時の面 |
| `--bg-sunken` | `#0f1013` | comp viewer・scope・凹んだ面の底 |
| `--bg-overlay` | `#2e3138` | メニュー・ポップオーバー・ダイアログの面 |

面の明度差は「奥行き」ではなく「領域の種類」を表す。panel は app より一段明るく、raised はその中の操作対象、sunken は映像や計測値の表示面。

#### Line — 境界

| token | 値 | 用途 |
| --- | --- | --- |
| `--line-hairline` | `rgba(255,255,255,0.07)` | パネル・行・部品の既定境界 |
| `--line-strong` | `rgba(255,255,255,0.14)` | hover・区切りの強い境界 |
| `--line-focus` | `var(--accent)` | focus-visible の輪郭 |

境界は原則 hairline 1px。2px 以上の境界は「選択中」「ドラッグ中」など状態を示す場合に限る。

#### Ink — 文字

| token | 値 | 用途 |
| --- | --- | --- |
| `--ink-primary` | `#e8e9ec` | 本文・主要表示 |
| `--ink-secondary` | `#a4a7ae` | 補助ラベル・二次情報 |
| `--ink-tertiary` | `#6e7178` | 無効・背景情報・placeholder |
| `--ink-inverse` | `#17181c` | accent 面上の文字 |

#### Accent — 機能色

| token | 値 | 用途 |
| --- | --- | --- |
| `--accent` | `#5f8dff` | 選択・現在・フォーカス・keyframe・playhead |
| `--accent-soft` | `rgba(95,141,255,0.16)` | 選択中の面・ハイライト |
| `--accent-line` | `rgba(95,141,255,0.45)` | 選択の境界・snap 候補 |

accent は「いま対象になっているもの」「現在の時間」「編集可能な値」にだけ使う。装飾・ブランド・面の塗りには使わない。1 画面で accent が 5 箇所を超えるなら、強調対象が多すぎる。

#### Semantic — 状態色

| token | 値 | 用途 |
| --- | --- | --- |
| `--ok` | `#4fae6e` | 成功・完了・有効 |
| `--warning` | `#d9a441` | 注意・保留・クリップ |
| `--danger` | `#e0655f` | エラー・削除・不採用 |
| `--info` | `var(--accent)` | 情報。accent と同じ |

semantic 色は状態を示す場合にだけ使う。装飾やカテゴリ分けには使わない。

#### Label — footage 分類色

footage・layer に付ける分類色。状態色とは別系統で、素材の整理に使う。

| token | 値 | 用途 |
| --- | --- | --- |
| `--label-1` | `#7a8ba8` | 青灰 |
| `--label-2` | `#8a7a5c` | 砂色 |
| `--label-3` | `#6e8a72` | 苔色 |
| `--label-4` | `#8a5c6e` | 葡萄色 |
| `--label-5` | `#5c7a8a` | 青緑 |
| `--label-6` | `#9a7a4a` | 黄土 |
| `--label-7` | `#6a6a8a` | 藍色 |
| `--label-8` | `#8a6a5a` | 赤褐色 |

label 色は低彩度に抑える。小さな標識(行頭の縦棒・icon の縁・project panel の footage)に加え、layer bar と graph editor の curve/keyframe marker をその layer の label 色で tint する(AE/Cavalry と同じく、bar の色が layer↔プロパティの対応を担う)。面の塗りとしては低 alpha の tint に留め、面そのものを label 色で塗り潰さない。v0.3.0 では PROJECT 行頭の分類 rail を既定にせず、label 色は冗長 cue に限定する(§1.17 / `workspace-information.md` §2)。

### 1.2 スペーシング

基準単位は 4px。すべての余白・寸法は 4 の倍数、または情報密度上やむを得ない場合に 2 の倍数で決める。

| token | 値 | 用途 |
| --- | --- | --- |
| `--space-1` | 4px | icon と文字の間 |
| `--space-2` | 8px | 部品内側の詰め |
| `--space-3` | 12px | 部品どうしの間隔 |
| `--space-4` | 16px | パネル内側の標準余白 |
| `--space-6` | 24px | パネルの塊の間隔 |
| `--space-8` | 32px | 画面端の余白 |

### 1.3 タイポグラフィ

#### 書体

| 役割 | 書体 | 理由 |
| --- | --- | --- |
| UI 本文・ラベル | `--font-sans` | 可読性優先 |
| 数値・timecode・座標・パス | `--font-mono` | 桁揃えが必要なすべての場所 |

```
--font-sans: "Inter", -apple-system, "Hiragino Sans", "Noto Sans JP", sans-serif;
--font-mono: "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
```

装飾としての書体は使わない。

#### スケール

| token | size / line-height | 用途 |
| --- | --- | --- |
| `--text-2xs` | 10px / 14px | パネルラベル・極小の補助表示 |
| `--text-xs` | 11px / 16px | 既定の UI テキスト・一覧項目 |
| `--text-sm` | 12px / 18px | パネル見出し・ボタンラベル |
| `--text-md` | 13px / 20px | 読み取り値・timecode readout |
| `--text-lg` | 16px / 24px | パネルタイトル・comp 名 |
| `--text-xl` | 20px / 28px | 画面内で唯一の大きな数字(current timecode) |

`--text-xl` は 1 画面に 1 箇所だけ置く。複数置くと、どれが現在の timecode かを一目で判らなくなる。

#### 数値の扱い

- timecode・frame 数・座標・不透明度・音量は必ず `font-variant-numeric: tabular-nums`
- timecode は `HH:MM:SS:FF` の 11 文字幅で、桁を揃える
- パーセント・px・dB など単位を持つ数値も等幅

### 1.4 寸法

| token | 値 | 用途 |
| --- | --- | --- |
| `--menubar-h` | 28px | メニューバーの高さ |
| `--toolbar-h` | 40px | ツールバーの高さ |
| `--panel-head-h` | 32px | パネル見出し行の高さ |
| `--control-h-sm` | 20px | 小さいボタン・入力 |
| `--control-h` | 24px | 標準ボタン・入力・select |
| `--row-h` | 24px | 一覧・ツリーの 1 行 |
| `--layer-row-h` | 20px | タイムラインのレイヤー行(折りたたみ時) |
| `--layer-row-h-open` | 24px | タイムラインのレイヤー行(展開時) |
| `--track-h-video` | 56px | footage レイヤーのバー高さ |
| `--track-h-audio` | 40px | audio レイヤーのバー高さ |
| `--track-h-graphic` | 32px | shape/text/adjustment レイヤーのバー高さ |
| `--ruler-h` | 24px | タイムラインのルーラー高さ |
| `--head-w` | 220px | タイムラインのレイヤー名列の幅 |
| `--icon-size` | 16px | 標準アイコンサイズ |
| `--icon-size-sm` | 14px | 小さいアイコン |
| `--icon-size-lg` | 20px | 大きいアイコン |

操作対象の最小寸法は 24×24px とする。キーフレーム・トリムハンドル・playhead つまみ等、指やカーソルで触れる部品は例外なくこれを満たす。

### 1.5 グリッドとレイアウト

#### 基本グリッド

- 4px を基本単位とし、すべての寸法をこの単位の倍数で決める
- パネル内部は 4px グリッドに整列させる
- 画面端の余白は `--space-4`(16px)

#### ワークスペースグリッド

アプリケーションの既定配置は次の通り(2026-12-02 round 3 で採用。§1.15 の構成比較による)。

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ menubar 26px                                                                  │
├──────────────────────────────────────────────────────────────────────────────┤
│ toolbar 32px                                                                  │
├──────────┬───────────────────────────────────────────────────┬───────────────┤
│ Project  │ Composition viewer                                │ Effect        │
│ 240px    │                                                   │ Controls      │
│ rail     │                                                   │ 300px         │
│ (全高)    │ Timeline — layer bars / keyframes / graph editor   │ rail(全高)     │
│          │ composite 364px / graph 340px、resizable            │               │
├──────────┴───────────────────────────────────────────────────┴───────────────┤
│ statusbar                                                                    │
└──────────────────────────────────────────────────────────────────────────────┘
```

- 左 rail(Project)は 240px、右 rail(Effect Controls / stage 別 panel)は 300px で、いずれも stage 全高を使う。内容が viewport に収まる限り scroll は発生せず、Project・Inspector・時間軸の 3 領域が同時に見える
- 中央 column は Composition viewer と Timeline を縦に積む。viewer は残りの高さ、Timeline は composite 364px・graph 340px を既定とし resizable
- panel 間の境界は splitter でドラッグ可能
- この配置は §1.13 の契約改訂として採用したものであり、round 2 までの「Timeline 全幅・下段」配置は `?variant=focus` の再現差分として残る

### 1.6 境界と角丸

| token | 値 | 用途 |
| --- | --- | --- |
| `--radius-none` | 0px | パネル・タイムライン行・メニュー項目 |
| `--radius-sm` | 3px | ボタン・入力・小さいコントロール |
| `--radius-md` | 6px | パネル・カード・ダイアログ・メニュー |
| `--radius-lg` | 10px | comp viewer・大きな面 |

上表の数値は旧実装の基準値であり、次期候補の固定値ではない。角丸は部品の寸法・役割・隣接関係・内外の輪郭に対応する体系として設計する（§1.16）。操作面には整合した丸みを与え、連続した時間軸や描画面には精度・密度に適した輪郭を選ぶ。

### 1.7 アイコン

アイコンは stroke ベースの線画とする。

- サイズ: `--icon-size`(16px)を標準とし、`--icon-size-sm`(14px)・`--icon-size-lg`(20px)を補助に使う
- stroke: 1.5px、`currentColor` で文字色に追従
- 形状: 直線・円弧を基本とし、装飾的な曲線や塗りつぶしは避ける
- 意味: アイコンは「操作」または「対象の種類」を示す。装飾として使わない

アイコンセットは `mockups/icons.svg` にスプライトとして定義する。各アイコンは 24×24 の viewBox を持ち、stroke は `currentColor` を使う。

### 1.8 モーション

モーションは機能的なものだけに使う。

| token | 値 | 用途 |
| --- | --- | --- |
| `--motion-fast` | 100ms | hover・focus の即時的な変化 |
| `--motion-med` | 180ms | パネルの開閉・タブの切替 |
| `--ease-out` | `cubic-bezier(0.22, 0.9, 0.3, 1)` | 標準イージング |
| `--ease-in-out` | `cubic-bezier(0.4, 0, 0.2, 1)` | 対称的な変化 |

- UI クローム(ボタン・ラベル・パネル)は静的。派手な transition は使わない
- 変化は opacity・色・境界で表現し、transform による大きな移動は避ける
- `prefers-reduced-motion` を尊重し、必要に応じてアニメーションを無効化する

### 1.9 操作状態

すべてのインタラクティブ部品は次の状態を持つ。

| 状態 | 視覚表現 | 意味 |
| --- | --- | --- |
| default | `--bg-raised` + `--line-hairline` | 通常状態 |
| hover | `--bg-hover` + `--line-strong` | ポインタが乗っている |
| focus | `--line-focus` の輪郭 | キーボードフォーカス |
| active | `--accent-soft` + `--accent-line` | 押下中・ドラッグ中 |
| selected | 選択対象の面・明度・輪郭・文字を役割に応じて組み合わせる（§1.16） | 選択中 |
| disabled | `--bg-panel` + `--ink-tertiary` | 操作不可 |
| error | `--danger` の輪郭または文字 | エラー状態 |
| warning | `--warning` の輪郭または文字 | 注意状態 |

状態の表現は「色」「境界」「文字」の 3 要素で構成する。影で状態を区別しない。影は「物の重なり」(メニューがパネルに重なる、ダイアログが背後に重なる)にだけ使う。v0.3.0 では control family ごとの必須 state は `interaction-model.md` §2 が正本であり、本表は共通語彙の参照に留める。

### 1.10 採用方向(旧)— precision

> **追記(§1.11)**: Issue #323–#328 の要求差分を受け、情報設計を再構成した `signal` が採用方向を更新した。precision は面・線・数値の「計測器」的な基調として signal に継承されるが、**情報設計の正本は §1.11、既定 render と視覚言語の正本は §1.12 を参照する**。signal の情報設計は slate へそのまま継承される。

Issue #193 の比較で、baseline(r21)・editorial・precision・workbench の 4 案を同一の制作データと代表状態で評価し、`precision` を採用した。比較の根拠と WebP は `docs/verification/2026-12-02-design-variants/DESIGN-VARIANTS.md` に記録する。

precision は「計測器としての静けさ」を軸にする。面と線を低明度の寒色へ寄せ、accent をシアン系へ限定し、時間・座標・プロパティ名を読む列を mono uppercase に揃える。装飾的なテーマやメタファーは足さず、密度と整列で差を作る。

precision variant の render は `?variant=precision` で再現する。`tokens.css`/`ui.css` の値は baseline 契約として残し、precision の差分だけを `css/variants/precision.css` に閉じ込める。

#### 採用 token の差分

| 群 | token | 値 |
| --- | --- | --- |
| surface | `--bg-app` / `--bg-panel` / `--bg-raised` / `--bg-hover` / `--bg-sunken` / `--bg-overlay` | `#0a0c0f` / `#101318` / `#171c23` / `#1e242e` / `#06080b` / `#151b22` |
| line | `--line-hairline` / `--line-strong` | `rgba(178,220,255,.08)` / `rgba(178,220,255,.17)` |
| ink | `--ink-primary` / `--ink-secondary` / `--ink-tertiary` | `#dce8f5` / `#8fa3b8` / `#66788d` |
| accent | `--accent` / `--accent-soft` / `--accent-line` | `#5fd0ff` / `rgba(95,208,255,.14)` / `rgba(95,208,255,.42)` |
| semantic | `--ok` / `--warning` / `--danger` | `#58d68d` / `#f0b95a` / `#ff7a70` |
| label | `--label-1` … `--label-8` | `#7f9cc4` `#8f8a68` `#74a583` `#9c6f88` `#6f95a8` `#a68a58` `#7a7fa3` `#9a6f68` |
| density | `--tl-row-h-sub/graphic/audio/video` | `18px` / `34px` / `46px` / `62px` |
| density | `--tl-bar-h-graphic/audio/video` | `30px` / `38px` / `54px` |
| density | `--head-w` / `--ruler-h` | `236px` / `24px` |
| radius | `--radius-sm/md/lg` | `2px` / `4px` / `6px` |

panel/head/tabstrip/control/row の高さと `--panel-pad`/`--panel-head-pad` は baseline と同じ値を使う。timeline 行だけを一段薄くし、同じ 320px の高さで読める層を増やす。

#### 部品規約の差分

- panel title・section title・effect name・property label は mono の uppercase に揃え、値・timecode・tick と同じ「計測面」として読む。
- `.prop .p-value` は `--radius-sm`(2px)の sunken 面 + hairline border。keyed は accent border。
- layer bar は 1px radius と一段冷たい border。keyframe diamond と graph point は 7px。
- viewer の timecode/resolution/state は 1px hairline の暗い translucent 面に載せ、comp 作品面から分離する。
- button/input/select/seg は 2px radius、toolgroup は sunken + 2px、menu/popover/dialog は 4px radius に揃える。

これらは §2–§5 の状態・格子・契約を置き換えない。geometry-check が保証する head/track 行対応・PropertyRow 3 列・tab 一意性・playhead 一致は variant 間で同一に保つ。

### 1.11 採用方向 — signal

Issue #323–#328 の要求差分(機能追加で肥大化した toolbar、Project パネルの列による名前の喪失、timeline head の面積配分、graph editor の操作部品と描画領域の関係、アイコン・タイポグラフィ・デザインシステム全体の成熟)を受け、precision の面・線・数値の基調を継承しつつ情報設計を再構成した `signal` を採用方向とする。比較の根拠と WebP は `docs/verification/2026-12-02-signal-variant/SIGNAL-VARIANT.md` に記録する。

signal の原則は「操作対象・使用頻度・文脈で置き場所を決める」。常時表示は「今この瞬間に読む・触るもの」だけに絞り、表示切替・低頻度操作は対象の panel や tab の menu に畳む。機能の削除ではなく、同じ URL param を更新する menu 項目としてアクセス経路を維持する。

#### 情報設計の差分

- **toolbar**: undo/redo + tool palette + stage seg のみ。transport(Play/Pause/Step)は時間を動かす操作なので timeline panel-head へ移し、viewer 表示切替(Guides/Grid/Res/Layout/Aids)は comp tab strip の Viewer menu へ、timeline 表示切替(Navigator/Markers/Unit/Snap)は timeline panel-head の Display menu へ集約した。
- **Project パネル**: 素材行をメディア行に変える。name を一次情報、type/size/duration は行内の副情報(`fmeta`)へ降ろし、列 header を廃止。sort と meta field の表示切替は panel-head の List Options menu が担う。`?psort`/`?pdir`/`?pcols` の param 契約は維持する。
- **timeline head**: IODS(In/Out/Duration/Stretch)を行から外し、footer が選択 layer の timing を readout する。これにより `.tl-wide` を 344px→288px に詰め、約 56px/行を時間軸へ返す。layer switch(ops)と transfer 表示(xops)は引き続き行に残す。
- **graph editor**: 浮遊していた `g-nav` を `g-bar` に再構成し、左に keyframe 編集(移動・Easy Ease・補間 select・Snap)、右に表示操作(fit 系・Options・Props・Auto-Z)を分けて plot の上に置く。panel-head は「何を描くか」(target property・Value/Speed)だけを担う。

#### 採用 token の差分(precision から)

| 群 | token | 値 | 意図 |
| --- | --- | --- | --- |
| density | `--head-w` | `240px`(precision は 236px) | timeline head の既定幅 |
| density | `.tl-wide` 時の `--head-w` | `288px`(precision 系は 344px) | IODS を外した分を時間軸へ返す |
| typography | panel/section title・prop label・effect name・tl prop name | sans | 名前は「読む文字」、mono は値・時刻・座標に限定 |
| typography | `.pval`・`.fmeta`・値・tick・軸 | mono のまま | 計測値の桁揃えを維持 |

surface/line/ink/accent/semantic/label と chrome 高さ・timeline 行高・radius は precision と同じ値を使う。アイコンは 24 grid・stroke-width 1.5・`currentColor`・既定 11px(ツリーの twirl は 10px)で全 variant 共通であり、signal でもこの契約を変えない。`i-scope` の補助線だけ stroke-width 1 の破線で、視認性のための意図的な例外として据え置く。

#### 適用

`mockups/app.html`・`mockups/system.html`・`mockups/index.html` は `?variant=` を省略すると signal を適用し、`?variant=baseline|editorial|precision|workbench` で比較案を再現する。signal の差分は `css/variants/signal.css` と `app.html` の variant 分岐に閉じ込め、`tokens.css`/`ui.css` の構造契約と geometry-check の保証は variant 間で同一に保つ。

> **追記(§1.12)**: 既定 render は `slate` へ更新された。`?variant=signal` で本節の情報設計を持つ signal render を再現できる。

### 1.12 採用方向 — slate

Goal の要求差分(現行の視覚テーマとコンポーネント造形を最終形としない、現代的なデスクトップツールの UX・視覚言語への統合、AI Slop からの脱却)を受け、signal の情報設計を保全したまま視覚言語を再成熟させた `slate` を採用方向とする。参照分析と適用判断の根拠は `docs/research/modern-desktop-tool-references.md` に記録する。

slate の原則は「**面は無彩色の明度階層で作り、色は意味のある対象にだけ使う**」。Codex・T3Code の実装から確認した、role ごとに 1 値を持つ面体系・意味色の 3 連(fg/surface/foreground)・浮遊面の角丸+深い影・押下/hover/focus/disabled の物性表現を、STRATA の密度と行モデルの規律の中へ翻訳する。

#### 採用 token の差分(signal から)

| 群 | token | 値 | 意図 |
| --- | --- | --- | --- |
| surface | `--bg-app` / `--bg-panel` / `--bg-raised` / `--bg-hover` / `--bg-sunken` / `--bg-overlay` | `#101114` / `#17181b` / `#1f2126` / `#27292e` / `#0b0c0e` / `#202329` | 青みを抜いた無彩色の明度階層。面は色を持たない |
| control | `--bg-control` / `--bg-control-hover` / `--bg-selected`(新規) | `var(--bg-raised)` / `var(--bg-hover)` / `#23262b` | 操作部品と選択行の面を panel 面から分離する role。hover とは別の段にして「選ばれている」を区別する |
| line | `--line-hairline` / `--line-strong` | `rgba(255,255,255,0.08)` / `rgba(255,255,255,0.16)` | 無彩色の hairline。寒色 tint を外す |
| ink | `--ink-primary` / `--ink-secondary` / `--ink-tertiary` | `#eceef2` / `#a2a6ad` / `#6d7278` | 無彩色の文字。階層は明度差で作る |
| accent | `--accent` / `--accent-soft` / `--accent-line` | `#7aa2ff` / `rgba(122,162,255,0.15)` / `rgba(122,162,255,0.45)` | 彩度を抑えた青系 1 色。シアンの冷たさを抜く |
| semantic | `--ok` / `--warning` / `--danger` | `#55b786` / `#eda744` / `#ef6a64` | 無彩色面の上で読める彩度 |
| semantic soft(新規) | `--ok-soft` / `--warning-soft` / `--danger-soft` | `rgba(85,183,134,0.14)` / `rgba(237,167,68,0.14)` / `rgba(239,106,100,0.14)` | 状態色の淡い面。バッジ・帯・menu checked が token だけで成立する |
| label | `--label-1` … `--label-8` | baseline と同値 | 素材分類色は面の色味とは別系統。低彩度を維持 |
| radius | `--radius-sm` / `--radius-md` / `--radius-lg` | `6px` / `8px` / `12px` | control は 6px、浮遊面は 8〜12px。panel・行・メニュー項目は 0/小のまま |
| elevation(新規) | `--shadow-popover` / `--shadow-dialog` | `0 12px 32px -12px rgba(0,0,0,0.55)` / `0 24px 64px -24px rgba(0,0,0,0.65)` | 浮遊面の深さ。panel 間・行内には影を使わない |
| motion | `--motion-fast` / `--motion-press`(新規) | `120ms` / `90ms` | 色・境界の遷移を 120ms に統一。押下は 90ms の微小 feedback |
| density | `--head-w` / `--tl-*` / `--toolbar-h` 等 | signal と同値 | 情報密度の契約は変えない |

#### 部品規約の差分

- **面と境界**: 境界は「面より一段明るい無彩色」の hairline 2 段(hairline/strong)のみ。面の色味・グラデーション・装飾的な影は使わない
- **accent の用途を限定**: playhead・keyframe・選択・focus・現在時刻にだけ accent を使う。menu highlight・hover・panel 面・tab には accent を使わず、T3Code の `bg-accent`(muted surface)と同じ役割分担にする
- **選択行**: `accent-soft` の全面 tint をやめ、`--bg-selected` の中立な一段明るい面 + 左端 2px の accent bar + 主要文字の weight 強調にする。面で選択を主張せず、accent は bar・境界・keyed 値に限定する
- **Button**: `--radius-sm`、bg-control 面 + hairline。hover は面の明度差のみ。`:active` は `scale(0.97)` + 90ms。`focus-visible` は 2px の inset ring(`--line-focus`)。disabled は `opacity: .55` で統一。primary は accent 面 + `--ink-inverse` 文字 + 上端 inset highlight(`0 1px rgb(255 255 255 / 0.14)`)
- **IconButton**: transparent 既定、hover で `--bg-control-hover`、active(toggle)は accent-soft 面 + accent 文字 + hairline。group 内は `--control-h-sm` のまま
- **Input/Select**: `--bg-sunken` 面 + hairline、focus で 2px ring。error は `--danger` の輪郭、warning は `--warning`
- **Menu/ContextMenu/Popover/Dialog/Tooltip**: `--bg-overlay` + `--radius-md`(menu/popover/tooltip は `--radius-sm`〜`md` の段差を許す)+ `--shadow-popover`。項目は `--row-h`、highlight は `--bg-hover`、checked は `--accent` の check glyph、shortcut は右端の mono。区切り線は両端を `--space-2` 削る
- **Panel/Tabs/Toolbar/Splitter**: panel-head・tabstrip・toolbar の高さと hairline 構造は維持。tab active は `--bg-app` 面 + accent 下線のまま。splitter hover は `--accent-line` のまま
- **Scrollbar**: panel の scrollbar は 6〜8px の細い thumb(`--line-strong`)、track は透明
- **motion**: color/border/background の遷移は `120ms var(--ease-out)` を標準とする。twirl の rotate・switch の slide 等の既存の機能的 motion は維持。浮遊面の出現は `opacity + translateY(2px)` の 100ms fade を許す。`prefers-reduced-motion` を尊重する

これらは §2–§5 の状態・格子・契約を置き換えない。geometry-check が保証する head/track 行対応・PropertyRow 3 列・tab 一意性・playhead 一致は variant 間で同一に保つ。

#### 適用

`mockups/app.html`・`mockups/system.html`・`mockups/index.html` は `?variant=` を省略すると slate を適用し、`?variant=baseline|editorial|precision|workbench|signal` で比較案を再現する。slate の差分は `css/variants/slate.css` に閉じ込め、情報設計の差分は signal の DOM 構造をそのまま使う。`tokens.css`/`ui.css` の構造契約と geometry-check の保証は variant 間で同一に保つ。

### 1.13 次期デザインの受入契約 — コンポーネント体系とツールUXの再成熟

**Slate は統合済みの比較ベースラインであり、完成案としては未受入である。** §1.12 と旧 variant の記述は再現用の現行実装仕様として保つ。次期設計には本節の要求を優先し、採用時には該当する Foundations・部品・情報設計の正本を更新して、矛盾する旧規約を残さない。

#### 目的と境界

STRATA は After Effects 型のレイヤー制作モデルを持つコンセプトデザインである。Codex・T3Code の実画面と参照可能な実装から、役割別デザインシステム、視覚階層、文脈に応じた操作、ペインとメニューの構成、状態遷移の規律を取り入れる。根拠は [参照分析](../research/modern-desktop-tool-references.md) に置く。配色や角丸の模倣ではなく、映像制作の操作対象に適した形へ再構成する。

機能スコープは freeze する。レイヤー・コンポジション・プロパティ・時間軸・直接操作と既存の機能・時間・状態モデルを維持する。AI 機能、チャット UI、映像処理エンジン、新機能・機能パリティの拡大は対象外。情報設計、DOM、部品構造、幾何契約は品質向上に必要なら改訂できる。Signal の情報設計は出発点であり不変条件ではない。

AI Slop からの脱却は、無彩色化やレトロ・計測器風への回帰を意味しない。装飾のためのカード、過剰な角丸・グラデーション、テキストバッジへの依存、均一な情報階層、極端な低明度、不要な等幅・大文字表記を避け、情報と操作の意味に根拠のある造形を選ぶ。特定の配色・角丸値・variant 名は要求しない。

#### Foundations とコンポーネント所有権

- 基礎値 → 意味・役割 → 部品固有の参照というトークン階層を設計する。面・前景・境界・hover・pressed・selected・focus・disabled を意味で分離し、値が同じでも責務を区別する。色・スペーシング・文字・行高・寸法・グリッド・角丸・重なり・モーションを一貫させる。
- 部品が造形と操作状態を所有し、利用側は variant・size・semantic role を選ぶ。局所 CSS の積み重ねや variant による旧部品の上書きを完成形とせず、共通体系を整備する。
- アイコンは線幅・重心・判読性・操作領域を検証する。文字サイズ・ウェイト・行高は情報の優先度で決め、等幅は桁揃えが必要な値に限る。Slate の tertiary 色の低コントラストを再評価し、読ませるラベル・補助情報を disabled と同等の扱いにしない。
- Button、IconButton、Input、Select、Menu、ContextMenu、Panel、Tabs、Toolbar、Splitter、Tooltip 等の汎用部品と複合部品について、内部構造・サイズ・状態・利用条件・組み合わせを先に成立させる。

#### 制作固有の造形と情報設計

- ニュートラルなサーフェスと、洗練された機能色・分類色を両立する。旧低彩度 label palette と立体的な layer bar を固定しない。レイヤー、キーフレーム、グラフ、素材分類、選択、フォーカスの色相・明度・彩度・コントラストと相互関係を設計し、フラットな bar 表現も実物で比較する。色だけを情報の唯一の手掛かりにしない。分類色をレイヤー種別に固定することは要求しない。
- Timeline: layer bar、操作アイコン、プロパティ行、時間軸と名前の面積配分。操作列の小さなアイコンの密集を解消し、レイヤー名・値・キーフレームの対応を保つ。
- Inspector: 数値・色・選択入力をプロパティの性質に応じた形にし、状態と階層を読めるようにする。Project: 素材名とメタデータ、サムネイル、選択状態の関係を整理する。
- Toolbar、PanelHeader、Tabs、ContextMenu、GraphEditor: 操作対象・頻度・文脈に基づいて構成し、描画領域を圧迫しない。必要な操作へのアクセスと情報密度を保つ。
- 画面の主従、面、境界、余白、文字、操作フィードバックをアプリ全体で一貫させる。機能を省いて見栄えを良くすることや、テーマ変更のみで到達を主張することは認めない。

#### カタログと受入

`mockups/system.html` は実画面と同じトークン・コンポーネント・構造規約を使用する。特に旧ワークスペース標本を現行の構成と一致させる。独立した手書き見本にせず、同一部品の状態・サイズ・色彩・内部構造・組み合わせを実寸で比較できる品質評価面にする。値・寸法・状態の表示は実装から導出する。

採用前に Foundations と代表部品の実物を評価し、その体系を主要画面へ展開する。比較は同一制作データ・同一操作状態で行い、配色のみ異なる案や pixel diff の大小を品質改善の根拠としない。

受入証跡は以下に集約する。

- Slate と改善案の同一条件の WebP。主要画面、代表操作状態、カタログ全体・主要セクション、汎用・制作固有部品の状態比較を含む。通常の合成状態を代表画像とし、特殊状態は分離する。
- 参照原則が実際の造形・UX に反映された箇所とその判断根拠。既存の機能・時間・状態モデルを保つ最小十分な契約検証。
- 撮影対象 SHA、再現条件、成果物への直接リンク、実画像で評価した造形・色彩・情報階層・操作体系の結果と残課題。動的な体験を変更した場合は短い画面収録も用いる。

幾何検証は構造契約の証明であり、視覚品質の合格判定ではない。測定可能な不具合は DOM 等で裏取りするが、造形・情報設計・操作体系の不合理は視覚的・操作上の根拠で判定する。測定できないことを理由に棄却しない。外部レビュアーの利用枠・認証を進行条件にせず、利用可能なレビューや外部からの指摘を活用し、未実施は明記する。reviewer の approve 数・PR 数・Issue の close 数を完成条件にしない。

### 1.14 採用方向 — current(コンポーネント体系)

Current は共有実装の既定方向であり、§1.15 の受入を `482abc0` 時点で記録した(証跡と残課題は `docs/verification/2026-12-02-strata-ux/`)。受入条件は §1.13・§1.15 に従う。

§1.13 の受入契約に基づく再構成を、`tokens.css`/`ui.css` の共有 baseline として採用する。既定 render(`?variant` 省略)は `current` であり、slate 以下の variant は `css/variants/` の再現差分として残す。比較の根拠と WebP は `docs/verification/2026-12-02-component-system/` に記録する。

- token は 3 段の参照階層を持つ。基礎値(`--p-*`)→ 意味・役割(`--bg-*`/`--ink-*`/`--line-*`/`--accent`/semantic)→ 部品固有(`--btn-*`/`--menu-*`/`--input-*`/`--selected-*`/`--focus-ring` 等)。面・前景・境界・hover・pressed・selected・focus・disabled は意味で分離し、値が同じでも token を区別する。variant は役割 tier までを上書きし、部品 tier は共有のまま保つ
- inspector の値は性質別の typed value で描く。`pv-num`(数値+単位分離)/`pv-color`(swatch+hex+eyedropper)/`pv-choice`(label+chevron)/`pv-text`(文字列)を `.p-value` の内側表現とし、3 列 grid の契約(§5.4.3)は変えない(この前提は §1.16 の次期候補では外す)
- timeline head の操作列は 16px cell・12px icon に整理する。`.tl-wide` の head 幅は current で 320px、signal 系 variant では 288px とし、操作の意味・順序は変えない
- Project の素材行は `.footage.media`(thumb + `fbody` + `fmeta`)で、名前を一次情報・type/size/duration を副情報へ分ける
- `system.html` は同じ token・部品・構造規約を使う品質評価面とし、旧ワークスペース標本を現行 markup へ揃えた。token 値・寸法・状態は `data-tok`/`data-space`/`data-type`/`data-radius` から導出する

これらは §2–§5 の状態・格子・契約を置き換えない。geometry-check が保証する構造契約は variant 間で同一に保つ。

### 1.15 実画面の造形・UX の受入条件

Current は §1.13 に対するコンポーネント体系の実装ベースラインであり、視覚・UX の最終受入を意味しない。3 層トークン、型別入力、分類色、共有状態モデルは有効な資産として活用する。次の設計では、部品の定義数や CSS の整備ではなく、それらを用いた制作画面の品質を成立させる。

#### 空間構成と操作の階層

After Effects 型の制作モデルを維持しながら、Codex・T3Code のように現在の作業対象と主要操作が自然に読み取れる構成へ再設計する。既存の Signal 由来の配置を前提にせず、同じ制作状態を使った代表画面の構成案で判断する。配色・角丸だけが異なる案は構成案として数えない。

- アプリの上部 chrome、パネルの見出し・タブ・操作群、作業面の関係を共通の空間規則で設計する。全領域を同じ強さの線・文字・面で区切らず、主役と従属操作を識別できるようにする。
- Timeline はレイヤー名、種別、操作列、展開プロパティ、現在値、キーフレームを同時に把握できる構成とする。13 レイヤーの fixture を使用し、折りたたみ状態だけでなく、代表レイヤーの展開状態でも画面の密度と操作性を評価する。既存の 34px レイヤー行・18px プロパティ行・16px 操作セルを固定せず、文字・アイコンの判読性と表示行数の配分を見直す。
- Inspector では入力可能な値、表示専用の値、キー設定済みの値を区別する。数値・色・選択・文字入力はそれぞれの操作に適した造形とし、すべてを同じ黒い短い矩形にしない。通常ラベル、セクション見出し、値、補助情報の文字と余白に明確な階層を持たせる。
- Project は素材名を主役とし、補助情報の改行・省略・一覧密度・スクロール境界を設計する。主要コンポジション名やメタデータが見切れる場合には意図した省略・スクロールであることを判別できるようにする。
- Graph Editor は編集対象・編集操作・表示操作と描画面を一体の構図として扱う。Review と Finish では確認・出力に必要な情報を優先し、編集時の操作や階層を惰性で複製しない。

#### 視覚言語と部品の造形

- モダンな色彩は無彩色の暗さやアクセント色の変更だけでは成立しない。サーフェスの明度関係、タイポグラフィ、操作部品の寸法と密度、境界の強弱、素材分類色の適用面を合わせて評価する。
- Current の分類色パレットは保全候補とするが、バーへの固定 26%/42% tint は不変条件ではない。通常・選択・非表示、映像・音声・図形の実物を比較し、分類色と文字の可読性、選択との識別、タイムライン全体のリズムが成立する塗り方を採用する。装飾的な立体バーへ戻さない。
- 操作アイコンは標本の 16px アイコンだけで評価せず、実画面で縮小されたアイコン群を対象にする。判読しにくい細線・密集状態を解消し、操作の有効・無効・選択・hover の意味を形状と面・文字・色で一貫させる。
- 既存機能に対する文脈的操作、メニュー、入力、選択・フォーカスの体験を設計対象とする。機能数の拡大、チャット UI の導入、単なるテーマ追加は対象外。

#### カタログと比較証跡

共通 CSS クラスを手書きの HTML に付与するだけでは、カタログと実画面の部品構造の共有を保証できない。少なくとも変更する主要複合部品・制作固有部品は、同じ描画定義または共通の標本生成経路から実画面とカタログを生成する。fixture の違いを許すが、構造・状態・寸法の乖離を許さない。状態・サイズ・内部構造・組み合わせを比較できる標本を、意味のある面積配分で配置する。

比較の基準は実際に過去に撮影した Slate と Current の保存画像とする。新しい共有 DOM・CSS で旧 variant を再描画した画像は、色・テーマの比較には使えるが旧実装全体の比較には使わない。比較対象のコード SHA と撮影条件を明示し、撮影対象を取り違えない。代表画面で構成・造形・操作状態の改善を検証してから他画面へ展開する。

受入は §1.13 に従い、実画像と必要な操作状態をもとに判断する。幾何検証、pixel diff、外部レビュアーの verdict だけを品質の根拠にしない。レビュー経路の停止を理由に改善を打ち切らず、未検証事項は受入状態から分離する。

#### 採用結果(2026-12-02、Issue #347)

Work Unit #349–#352 として `release-0-1-0` へ着地し、対象 SHA `482abc0` で受入証跡を記録した。

- 空間構成: chrome(濃い app 面)・panel head(一段明るい chrome)・canvas/ruler(sunken)の 3 層規則を `body.variant-current` スコープで導入。tab は seg control と同じ socket/plug 表現、panel splitter を強化
- Timeline: head の操作列を整理し、layer bar の label scrim・選択・非表示状態を再設計。scroll 端の半見え行は `.tl-head`/`.tl-rows` への scroll-fade で「崩れ」でなく scroll 状態として読ませる。graph は全 segment の接線 stem と出・入両 handle dot を current のみで表示
- Inspector: typed value(`pv-num`/`pv-color`/`pv-choice`/`pv-text`)に加え、読み取り専用は `pv-read`、section ごとの hierarchy を整理。`.prop` の value 列は既定 100px 固定だが、収まらない metadata がある EC・review side column では `minmax(…, 1.2fr/1.4fr)` の伸縮列を許す。ただし panel/column 内の全行は同一 grid を維持し、value x の一致(geometry-check の prop-columns 契約)を崩さない(§1.16 の次期候補では値幅を内容なりとし、右端揃えの prop-trail 契約へ改訂済み)
- Project/Viewer/Review/Finish: pselect の `spec` 副情報、previewPanel transport の整理、infoPanel の Project Item section、review の折りたたみ timeline、render queue の `.li`+`.progress` 構成を current に適用
- Catalog 共有化: `mockups/ui-kit.js` が timeline 行モデル・propRow・panelHead・pselect・footage 行・scope art の builder を app.html と system.html に提供し、catalog 標本は実画面と同一の描画経路から生成する。fixture の値だけが異なり、構造・状態・寸法は共有される

#### 空間構成の再設計(2026-12-02 第 2 ラウンド、Issue #347)

round 1 の着地後、独立視覚レビューが代表 Composite の空間構成を未達と判定したため、現行レイアウトを前提にしない構成案を `?variant=focus` / `?variant=rails` として実レンダリングして比較し、focus 構成(chrome を薄く timeline へ縦を再配分し、行高・icon 描画を密度側へ寄せる案)を採用した。`rails`(timeline を中央列へ置く案)は panel 分割規約を崩すため不採用とし、両 variant は `css/variants/` に再現差分として残す。

- chrome: menubar 26px / toolbar 32px、timeline は composite 364px・graph 340px、statusbar 2xs。上段 panel の可視高は減るが scroll で到達可能であり、13 行 fixture の視認性を優先する配分とした
- Timeline: graphic 行 30px / sub 行 17px / bar 24px(audio・video 行も同率で圧縮)、ops icon は 16px cell を維持して描画 13px・stroke 2、`h-s` 行の layer 名を 2xs。非表示行の dim は opacity .55 とし muted の判読性を確保
- EC: prop value 列を `minmax(108px, 1.2fr)` に伸縮可能化。`?tlopen=1` で group 展開状態を URL 再現可能にした
- Catalog: `variant-current` の chrome 規約を共有し、viewer 状態標本を縦積みから 1 標本内の横並び比較へ再構成、timeline 標本へ `tl-wide` を付与して app と head 幅を揃えた

round 2 の証跡・比較 WebP・実測値は `docs/verification/2026-12-02-strata-ux-round2/` を正とする。評価と残課題(Solo feedback・Finish scope/queue 精度・Review 固有価値・細部コントラスト)は `docs/verification/2026-12-02-strata-ux/STRATA-UX.md` を正とする。比較は `884a67a`(旧 current)と `ad727f6`(slate)の保存画像を基準とし、旧実装を新 DOM で再描画した画像は使わない。

#### 空間構成の再設計(2026-12-02 第 3 ラウンド、Issue #347)

round 2 の独立視覚レビューが「高さ再配分に留まり構成思想が独立していない」「3 領域同時作業の質が未評価」と判定したため、構造の異なる構成案を実レンダリングで比較し直した。候補は focus(round 2 採用の横配置)・rails(Project/EC を stage 全高の side rail、viewer+timeline を中央 column に積む案)・deck(上段 Project+広い viewer、下段 timeline+EC の計器帯案)の 3 つ。

採用は **rails 構成**。DOM 実測で Project・EC の panel-body overflow が 57px/70px → 0 になり、全プロパティ・全素材項目が scroll なしで可視になることを確認した。track 領域は 1280px → 738px(4s comp で約 184px/s)に縮むが、layer bar・label・keyframe diamond は判読可能で、3 領域同時作業の質を優先した。なお finish/review stage は round 2 時点で既に同型の rail 構成を使っており、composite/animate をそれへ揃えた形になる。`deck` は EC が 480px でも 14 項目中 10 項目しか可視にならず(overflow 161px)、viewer 最大化と引き換えに 3 領域同時作業を損なうため不採用。focus・deck は `css/variants/` に再現差分として残し、rails は current と同一描画になる。

- 空間: `?variant=current` は workbench 系 stage builder(全高 side rail + 中央 column)を使う。Project 240px / EC 300px と rail 内の密度差分(pselect thumb 56×32・footage thumb 40×24・media 行 36px)は評価済みの rails 値をそのまま採用し、候補比較の計測値と現行を一致させた。これにより `?variant=rails` は current と同一描画になる。旧配置の再現は `?variant=focus`
- chrome 階層: toolbar を chrome 面(panel head/tab strip と同じ「作業帯」)、statusbar を panel 面(内容と同じ「読み取り帯」)へ移し、menubar(app 面)との 3 段差を明確化。menubar/toolbar/statusbar が同じ app 面+strong border で並ぶ均一さを解消
- Timeline 操作列: ops を「レイヤー状態」(表示・solo・lock・shy)と「関係」(parent・matte)の 2 群に分け、群間に hairline を置く。parent/matte は対象を持たない layer で `na` として沈め、「off(切ってある)」と「適用外」を区別する
- Inspector: keyed の値 well を accent で 7% 染め、値の字級を 2xs→xs に上げて「値が第一の情報」の階層を強めた。read-only(`pv-read`)は従来どおり枠なし
- Layer bar: 分類色 tint を 26%→36%(selected 42%→50%)に上げ、下地を panel-raised から canvas と同じ sunken へ変更。「canvas 上の色付きブロック」として読めるようにした
- Catalog: appframe 標本を採用構成と同じ DOM(project rail | center[tabstrip+viewer+timeline] | EC rail)へ再構成し、EC head を tabstrip から panel-head へ更新。標本高を rail 内容量に合わせて縮め、Masks section を collapsed 状態で示して状態比較を補強

round 3 の証跡・候補比較画像・DOM 実測値は `docs/verification/2026-12-02-strata-ux-round3/` を正とする。比較の before は `a539380`(round 2 採用時点)で、全状態を同一 URL 条件で撮影した。

#### レビュー指摘の解消と残課題の統合(2026-12-02 第 4 ラウンド、Issue #347・#359–#361)

round 3 独立レビューの条件付き PASS を受け、Review 画面の回帰修正と分離済み残課題 #359–#361 を `release-0-1-0` へ統合した(merge commit `6f2ec61`)。構成選定(rails)は変更しない。

- Review の timeline は current で折りたたみを既定とし、`?tlopen` は review stage で解釈しない固定確認状態とする。行モデルは `groupsOpen`(実際に prop 行が出ているか)を持ち、折りたたみ時も layer bar が配下 prop の keyframe を集約表示する。keyframe がどこにも出ない状態を作らない
- Solo は排他状態として viewer・timeline・panel head が同じ事実を参照する。solo 中は非対象 layer とその子行を減光し、対象行に accent bar を付ける。timeline head に solo ボタン、行内 solo アイコンで切替・解除できる
- ops 列は ruler の corner に `Switches`/`Transform` の見出しを置き、アイコン群の種別を読めるようにした
- RGB Parade は 3 信号を独立した IRE 列として横に並べ、Vectorscope はターゲット位置の graticule を持つ。Render Queue は実行中 job の選択状態と `Pause`/`Cancel` 操作、Output Module との対応を head の job 名で示す
- Review の右カラムは Info/Project Item の複製をやめ、Markers(seek 操作)と Work Area の確認固有パネルとする。Graph Editor の左 gutter は channel 一覧(対象 prop の切替)に使う
- `Props`/`Auto-Z`/`IODS` の略語は `Properties`/`Auto-Zoom`/`Timing` へ改める。非表示 layer の bar label・context menu の disabled 項目は判読できるコントラストを保つ
- Render Queue と Review panel は `ui-kit.js` の `renderQueuePanelHtml`/`reviewPanelHtml` を正本とし、app と catalog が同じ描画経路を共有する。catalog は current 系 variant でのみ colhead・solo ボタン・graph channel を注入し、variant ごとの app 表示と一致させる

round 4 の証跡は `docs/verification/2026-12-02-strata-ux-round4/` と最終候補の `docs/verification/2026-12-02-strata-final/` を正とする。

長尺 comp・高密度 keyframe・複数レイヤー展開状態での時間軸評価は 2026-12-03 に実施した。track 領域 738px は fixture の comp 尺(3–6 秒)では 123–246px/秒を確保するが、mockup が時間軸 zoom を持たないため comp 尺約 11.5 秒を超えると ruler の major label が衝突し、高密度 keyframe は約 60 秒で diamond の判読限界に達する。これは rails 構成の回帰ではなく mockup の未実装操作に起因する制約であり、head 列・既存の表示操作の有効性は維持される。実測値と評価画像は `docs/verification/2026-12-02-strata-final/STRATA-FINAL.md` 追記検証を正とする。

### 1.16 制作ツール固有の視覚言語とプロパティUX

2026-12-03 の利用者差戻し（#347、基準候補 `7be7417`）。§1.15 までの採用結果は比較ベースラインであり、最終受入ではない。映像ソフトの制作モデルに Web UI の既定表現を重ねるだけではなく、制作対象・操作・時間変化に適した現代的な視覚言語を成立させる。旧 variant の再現規約と採用履歴は保つが、次期候補の受入において本節を優先する。

#### 視覚言語

- 選択対象の左端ラインを汎用的な選択表現にしない。Project、Timeline、Graph channel、Render Queue 等の選択対象ごとに、対象の面・明度・輪郭・文字と周囲の関係から選択を読み取れるようにする。素材分類色、現在地、フォーカス、hover、押下、keyed、Solo はそれぞれ意味を区別する。機能上の境界・playhead・分類色の指標まで一律に排除しない。
- 角ばったタブと下線主体のハイライトを再設計し、丸みのある選択面を採用する。タブ、ボタン、入力、リスト選択、複合部品、メニュー・浮遊面の角丸は、部品寸法・余白・親子関係に整合する体系で決める。固定の角丸値や全要素のカード化・ピル化は要求しない。
- Web で実装しやすいという理由で表現を採用せず、映像制作での選択、連続操作、密度、視認性、直接操作の目的に基づく。時間軸・グラフ・描画面では連続性と精度を維持する。黒い小矩形の反復や均一な境界を避け、型別入力・役割別の面と階層を一体として設計する。

#### プロパティとレイアウト

- Figma 等の映像制作ソフト以外の制作ツールを実画面と操作体系から参照し、レイアウト、関連するプロパティの空間的配置、選択対象に応じた操作群、詳細の段階的展開を STRATA の制作モデルに翻訳する。外観の模倣ではなく、採用・不採用の理由を参照分析へ残す。
- Inspector の固定 3 列・固定値幅・keyframe affordance の左端固定を次期設計の前提としない。頻用値、軸別操作、関連設定を適切にまとめ、詳細へ到達できること。選択対象の種類に適した構成を持ち、現在値、キー設定・軸の対応、読み取り専用状態を明確にする（§5.4.3）。
- Timeline の階層展開は時間変化の把握に、Inspector の配置は値の編集に最適化してよい。ただし同一プロパティ・時刻・選択状態の意味を共有し、Timeline の head/track 対応を保持する。
- Rails の採用を不変条件にしない。新しいプロパティ操作体系に照らして画面配分を再評価し、Viewer・Timeline・Inspector の作業領域を用途ごとに成立させる。長尺・高密度の既知の判読限界を考慮するが、未実装の時間軸 zoom や映像処理機能の追加は本差戻しの対象外。

#### 受入

代表 Composite の通常・選択・展開・値編集・メニュー状態を同じ制作データと viewport で基準候補と比較し、視覚言語と操作体系を一体として評価する。

Inspector の再設計では、基準候補の縦列構成に対し、関連する軸・数値・選択肢を意味に応じて空間配置した構造的に異なる代表試作を少なくとも1案、実寸で比較する。行の順序変更・区切り線・CSS の実装方式だけの差は構造比較に数えない。Transform と Text の代表操作で、初見の操作発見、軸の対応、反復操作位置の安定性、詳細への到達、占有面積、可読性を評価する。タブ・入力・選択面の丸みも親子関係と用途が異なる状態で比較する。特定の2列配置や角丸値を先に固定せず、比較結果から採用する。比較用の一時試作は恒久 variant として残す必要はない。意味のある改善を採用し、全 stage と共有カタログへ反映する。固定列や旧選択表現に依存する契約検証は新しい構造と状態の保証へ改訂し、既存機能・時間・状態モデル・共有描画定義を維持する。既存の動画・長尺評価は基準候補の証跡として保全し、変更した状態だけ必要な検証を更新する。

比較画像、参照分析、代表操作の状態遷移、部品の状態・サイズ・親子関係の実物、変更範囲の契約検証を証跡とする。新しいテーマや variant の量産、単純な CSS の丸角化、既存機能の削減を合格としない。利用者受入と release-class の承認境界は維持する。

### 1.17 採用方向 — v0.3.0 visual & control redesign

Issue #393 / PR #394 を正本とする v0.3.0 の採用契約。詳細な配置・制御・状態の正本は `docs/concept/visual-control-redesign/` の `spec.md`・`interaction-model.md`・`workspace-information.md`、parameter / workspace 基盤の要求正本は `docs/concept/modular-foundation/spec.md`、決定経緯は `docs/adr/ADR-0008.md`・`docs/adr/ADR-0009.md` を参照する。

- **topology**: `canvas`(平面/canvas 型)を暫定採用する。`dockwin` は fallback として比較・隔離保持し、削除しない。
- **theme**: hue family は採用しない。画面全体を特定色相に染めず、無彩色主体・機能色限定で再構成する。色は surface / ink / semantic / selection / focus / time / category の role で読み、色相そのものを契約にしない。
- **control**: semantic slot・control family・state vocabulary は `interaction-model.md` が正本。旧来の固定 3 列・値 well・個別 state 実装を supersede する。
- **information placement**: persistent / contextual / on-demand の分類と FR-05〜FR-10 の配置は `workspace-information.md` が正本。PROJECT 分類 rail の常設、footer/status の説明 parameter 常設、timecode の三重表示、layer 操作列の全常設を supersede する。
- **supersede 対象**: §1.1 Label の分類 rail 既定、§1.9 の個別 state 表現、§3.5 PropertyRow の固定構造、§4.10 ProjectPanel/FootageItem の label rail、§4.2 Timeline の layer 操作列・timecode 配置、§5.3 StatusBar の常設 parameter、§5.4.3 の固定列前提。これらは本節と v0.3.0 正本が優先する。
- **選択の輪郭**: 採用面では選択を「面 + 明度 + 文字」で示し、内側リング・inset ring・四辺に近い装飾枠を選択の既定表現にしない。輪郭は focus-visible・操作面・媒体・計測面の契約(§5.8)に限る。§1.16・§5.8 中の「面 + 輪郭」はこの区別で読む。
- **timeline head**: 採用面では head の常設列を identity + 高頻度 ops(vis/solo/lock)に圧縮し、transfer controls・IODS・低頻度 ops(shy/parent/matte)は menu / disclosure / Inspector へ移す。§5.8 の「optional column を固定 slot で保持し head 幅を変えない」規約は採用面では適用せず、head 幅は常設列の内容に従う。
- **PROJECT 行**: 採用面では name / kind / duration を 1 行の主 slot に置き、type / size / spec の第二行 meta 帯を既定にしない。詳細は列 menu または Item Info disclosure が担う。
- **時刻**: 目盛は短い位置ラベル、precision timecode は transport / viewer の編集可能 field を primary home とし、statusbar は同じ値の read-only mirror に留める。EC の閉じ section 数は Effect Controls panel が示し、statusbar の説明 aid にしない。
- **timeline scroll**: 採用面では `.tl-head`/`.tl-rows` に下端 fade(mask)を掛けない。最終行や行内操作が gradient に隠れると scroll 到達性と操作性を損なうため、scroll 可能なのは `.panel-body` の一覧に限る。§4.2 系の scroll-fade 記述はこの区別で読む。
- **将来構想**: FC-01〜FC-13 は `future-concepts.md` の未決要求として保持し、実装済みとみなさない。

## 2. 汎用プリミティブ

デスクトップアプリケーションとして必要な基本部品。すべて Foundations の token と状態規約に従う。

### 2.1 ボタン系

| 部品 | 説明 | バリアント |
| --- | --- | --- |
| Button | 標準ボタン | primary(accent)・secondary(raised)・ghost(透明)・danger |
| IconButton | アイコンのみのボタン | default・active(toggle)・disabled |
| SplitButton | ボタン+ドロップダウン | 標準ボタンの右に chevron |
| ToolButton | ツールバーのツール選択 | default・active(選択中) |

サイズは `--control-h`(24px)を標準とし、`--control-h-sm`(20px)を補助に使う。角丸は `--radius-sm`。

### 2.2 入力系

| 部品 | 説明 | バリアント |
| --- | --- | --- |
| TextInput | 1 行テキスト入力 | default・focus・error・disabled |
| NumberInput | 数値入力。スピンボタン付き | 整数・小数・単位付き |
| SearchInput | 検索フィールド。虫眼鏡アイコン付き | default・active |
| Checkbox | チェックボックス | checked・indeterminate・disabled |
| Radio | ラジオボタン | selected・disabled |
| Switch | オン/オフの切替 | on・off・disabled |
| Slider | 水平スライダー | default・disabled |
| Fader | レベル用の縦スライダー | default・meter 付き |

入力フィールドは `--bg-sunken` を面に使い、focus 時に `--line-focus` の輪郭を付ける。数値入力は等幅書体を使う。

### 2.3 選択系

| 部品 | 説明 | バリアント |
| --- | --- | --- |
| Select | ドロップダウン選択 | closed・open・disabled |
| Combobox | 入力+ドロップダウンの複合 | default・open |
| SegmentedControl | 排他的な選択肢の切替 | horizontal・vertical |

Select は `--bg-raised` を面に使い、開いた状態で `--bg-overlay` のリストを表示する。選択肢は `--row-h` の高さで、hover 時に `--bg-hover` を適用する。

### 2.4 メニュー系

| 部品 | 説明 | バリアント |
| --- | --- | --- |
| MenuBar | 画面上部のメニュー列 | File・Edit・Composition・Layer・Effect・View・Window・Help |
| Menu | ドロップダウンメニュー | default・submenu・disabled |
| MenuItem | メニューの 1 項目 | default・hover・disabled・checked・shortcut |
| ContextMenu | 右クリックメニュー | Menu と同じ構造 |
| Separator | メニュー内の区切り | 水平線 |

MenuItem は `--bg-overlay` の面に `--text-xs` で表示し、shortcut は右寄せの等幅文字で示す。submenu は右端に chevron を表示する。

### 2.5 パネル系

| 部品 | 説明 | バリアント |
| --- | --- | --- |
| Panel | 枠付きの面。header・body・footer を持つ | docked・float・collapsed |
| PanelHeader | パネルの見出し行 | title・tabs・controls |
| TabStrip | パネル内のタブ列 | document tabs・panel tabs |
| Tab | タブの 1 つ | default・active・dirty・closable |
| Splitter | パネル間のドラッグ可能な境界 | horizontal・vertical |
| Toolbar | ツールバー | tool group・separator・spacer |
| ToolGroup | ツールバー内の関連ツールのまとまり | default・active |

Panel は `--bg-panel` を面に使い、header は `--panel-head-h` の高さで `--line-hairline` の下境界を持つ。Tab は丸みのある選択面で active を表現し、親面・隣接部品と輪郭を整合させる（§1.16）。

### 2.6 一覧・表

| 部品 | 説明 | バリアント |
| --- | --- | --- |
| List | 縦の一覧 | default・selected・disabled |
| ListItem | 一覧の 1 項目 | default・hover・selected・disabled |
| TreeView | 階層構造の一覧 | expanded・collapsed |
| TreeItem | ツリーの 1 項目 | default・hover・selected・disabled |
| Table | 表形式のデータ | header・row・cell |
| TableRow | 表の 1 行 | default・hover・selected・disabled |
| TableHeader | 表の見出し行 | sortable・sorted |

ListItem・TreeItem・TableRow は `--row-h` の高さを持ち、selected は対象自体の面・明度・輪郭で示す。左端ラインを選択の既定表現にしない（§1.16）。TreeItem は展開/折りたたみの chevron を左端に持つ。

### 2.7 表示系

| 部品 | 説明 | バリアント |
| --- | --- | --- |
| Tooltip | ホバー時の補助説明 | top・bottom・left・right |
| Popover | クリックで開く小さな面 | default・with arrow |
| Dialog | モーダルダイアログ | default・with footer |
| ProgressBar | 進行状況のバー | default・indeterminate |
| Spinner | 読み込み中の回転 | default |
| StatusDot | 状態を示す小さな点 | ok・warning・danger・info |
| Kbd | キーボードショートカットの表示 | default |
| ColorSwatch | 色見本 | small・large |
| EmptyState | データがない状態の表示 | with icon・with action |

Tooltip は `--bg-overlay` の面に `--text-2xs` で表示し、対象要素の近くに配置する。Dialog は `--bg-overlay` の面に `--radius-md` の角丸を持ち、背後に半透明の overlay を敷く。

## 3. 複合コンポーネント

汎用プリミティブを組み合わせた、アプリケーションの構造を構成する部品。

### 3.1 DockLayout

パネルを dock 可能な領域に配置するレイアウト。splitter でサイズを変更でき、パネルは tab で切り替えられる。

- 水平・垂直の splitter を持つ
- パネルは header・body・footer を持つ
- パネルは collapse/expand できる
- パネルは float して独立ウィンドウにできる(Should)

### 3.2 TabbedPanel

複数のパネルを tab で切り替える面。右カラムの Effect Controls・Effects & Presets・Preview・Info・Render Queue・Scopes がこれに該当する。

- tab は親面と整合した丸みのある選択面で active を表現する
- tab は閉じるボタンを持つ
- tab は dirty 状態(未保存の変更)を示す点を持つ

### 3.3 ToolbarCluster

ツールバー内の関連ツールのまとまり。tool group・separator・spacer で構成する。

- tool group は関連する tool を視覚的にまとめる
- separator は group の間に水平線を引く
- spacer は残りの空間を埋める

### 3.4 Section

パネル内の折りたたみ可能なセクション。Effect Controls の Transform・Effects・Masks・Matte 等がこれに該当する。

- header は `--panel-head-h` の高さで、twirl(折りたたみ)アイコンを持つ
- body は `--space-2` の余白を持つ
- collapsed 時は header のみ表示する
- 折りたたみは header の click で toggle し、開閉状態は URL state に畳む(app の `?ec=`)。collapsed の section は body を描画しない

### 3.5 PropertyRow

Effect Controls 内の 1 つのプロパティの行。label・value・stopwatch を持つ。

- label は `--text-2xs` で左寄せ
- value は性質別の typed value とし、配置は操作群の関係に応じて §5.4.3・§1.16 に従う
- stopwatch はキーフラウを示す小さなアイコン
- hover 時に `--bg-hover` を適用する
- v0.3.0 では固定の label/value/stopwatch 3 列ではなく `interaction-model.md` の semantic slot を使う

### 3.6 MenuBar

画面上部のメニュー列。File・Edit・Composition・Layer・Effect・View・Window・Help を持つ。

- `--menubar-h` の高さ
- `--bg-panel` を面に使い、下に `--line-hairline`
- hover 時に `--bg-hover` を適用する
- 開いたメニューは `--bg-overlay` の面に表示する

## 4. 映像制作固有コンポーネント

STRATA のコアとなる、コンポジティングに特化した部品。

### 4.1 CompositionViewer

コンポジションの結果を表示する面。

- `--bg-sunken` を面に使い、aspect ratio を維持する
- 透過部分は checkerboard パターンで表示する
- guide・safe area・ruler・overlay(layer 名・mask・path)を重ねて表示できる
- motion path overlay は layer label 色の軌跡と keyframe dot で示し、現在時刻の位置だけ accent marker にする(authoring viewer のみ。review / output preview には出さない)
- 速度 tangent は path 上の keyframe に引く label-1 の線分で、長さは速度に比例させ、hold(速度≈0)の区間には出さない
- auto-orient along path は layer を進行方向へ回転させる。選択枠は回転を含む外接矩形で示し、軸平行の枠を残さない
- preview quality は draft で finishing(grain・vignette)を省き、status bar の Quality 表記と実際の描画を一致させる。resolution は half/full/quarter を切り替えられる(低解像度側は comp art のみに適用し、overlay は sharp に保つ)
- 現在時間を示す timecode を右下に表示する

### 4.2 Timeline

レイヤーの積層と時間変化を表示・編集する面。

- `--bg-panel` を面に使い、下部に配置する
- 上部に TimeRuler(時間目盛り)を持つ
- 各レイヤーは LayerRow として表示され、layer bar・keyframe diamonds・waveform を含む
- WorkAreaBar で preview/render の範囲を示す
- GraphEditor に切り替えると、keyframe の値と速度を曲線として表示する

#### LayerRow

タイムラインの 1 レイヤーの行。

- `--layer-row-h`(20px)の高さ、展開時は `--layer-row-h-open`(24px)
- 左端に layer type icon・操作列(visibility・solo・lock・shy・parent・matte)を持つ。操作列は種類を問わず同じ順序・同じ幅で置く
- layer bar は `--track-h-*` の高さで、in/out・keyframe diamonds・waveform を含む
- layer marker は keyframe diamond より一段小さい面持ちの diamond で、bar 上の注釈として置く(comp marker は ruler 上の別系統)
- selected 時は対象の面・輪郭で示し、分類色や時間軸の対応を損なわない（§1.16）
- hover 時に `--bg-hover` を適用する

タイムラインの行は 2 段で構成する。

| 段 | 行 | 内容 |
| --- | --- | --- |
| layer | LayerRow | レイヤー 1 つ。操作列・layer bar を持つ |
| property | PropertyRow | 展開したプロパティ 1 つ。ストップウォッチ・名前・現在値を head 列に、キーフレーム diamond を track 列に同一行で持つ。独立した空白キーフレーム行は置かない |

2 段の行は head 列と track 列で同一の行高・同一の並びを保つ。property 行を head 列だけに描いて track 列とずらす構成は禁止(§5.4.4 と同じ契約)。

#### LayerBar

タイムライン上のレイヤーの時間範囲。

- `--bg-raised` を面に使い、`--line-hairline` の境界
- in/out の端にトリムハンドルを持つ
- keyframe diamonds を時間位置に表示する
- audio レイヤーは waveform を表示する
- selected 時は対象の面・輪郭で示し、分類色や時間軸の対応を損なわない（§1.16）

#### KeyframeDiamond

キーフレームを示す小さな菱形。

- `--icon-size-sm`(14px)のサイズ
- default は `--ink-secondary`、selected は `--accent`
- hover 時に `--ink-primary` に変化する
- keyframe が選択されている場合は `--accent` で塗りつぶす

#### GraphEditor

キーフレームの値と速度を曲線として編集する面。

- `--bg-sunken` を面に使う
- 横軸は時間、縦軸は値(または速度)
- キーフレームは点、補間は曲線として表示する
- ドラッグで値・速度を編集できる
- speed graph と value graph を切り替えられる

#### WorkAreaBar

タイムライン上のプレビュー・書き出し範囲。

- `--bg-overlay` の半透明の面で表示する
- 両端にトリムハンドルを持つ
- ルーラーの下に配置する

### 4.3 EffectControls

選択中レイヤー/エフェクトのパラメータを編集する面。

- `--bg-panel` を面に使う
- Section(Transform・Effects・Masks・Matte・Audio)で構成する
- PropertyRow で各プロパティを表示する
- EffectHeader でエフェクトの有効/無効・reset を制御する

#### EffectHeader

エフェクトの見出し行。

- `--panel-head-h` の高さ
- 左端に enable checkbox、右端に reset ボタンを持つ
- collapsed 時は header のみ表示する

#### PropertyGroup

プロパティのグループ。Transform・Effects・Masks 等。

- Section と同じ構造だが、より小さい
- twirl で折りたたみ可能

### 4.4 EffectsAndPresets

エフェクト・preset の一覧と検索。

- `--bg-panel` を面に使う
- 上部に SearchInput を持つ
- カテゴリ別に TreeView で表示する
- drag & drop でレイヤーに適用できる

### 4.5 PreviewPanel

プレビュー制御。

- `--bg-panel` を面に使う
- quality・resolution・frame rate・cache を制御する
- preview の開始/停止・frame step を持つ
- cache の状態を表示する

### 4.6 InfoPanel

選択対象の情報。

- `--bg-panel` を面に使う
- layer・property・keyframe の値と状態を表示する
- KeyValue のペアで表示する

### 4.7 RenderQueue

書き出しキュー。

- `--bg-panel` を面に使う
- queued comps・output module・status・progress を表示する
- RenderQueueItem で各 comp の状態を示す

#### RenderQueueItem

キューの 1 項目。

- `--row-h` の高さ
- status icon(ok・warning・danger・progress)を左端に持つ
- comp 名・output module・status を表示する
- progress bar を下部に表示する

### 4.8 ScopesPanel

色の客観的表示。

- `--bg-panel` を面に使う
- waveform・vectorscope・histogram を同時に表示できる
- `--bg-sunken` を面に使う
- comp viewer の現在フレームを反映する

### 4.9 AudioWaveform

音声レイヤーの波形。

- `--bg-sunken` を面に使う
- RMS の envelope を `--ink-secondary` で塗り、peak を `--line-strong` で線として重ねる
- ステレオは左右チャンネルを分けて表示する

### 4.10 ProjectPanel

プロジェクトの素材とコンポジションの一覧。

- `--bg-panel` を面に使う
- 上部に SearchInput を持つ。検索は item 名の部分一致で一覧を filter し(app の `?q=`)、残った item がある group のみ表示する。0 件の時は no-match を示し、footer の件数は filter 後の値に連動する
- bins・footage・compositions・assets を TreeView で表示する
- footage は thumbnail・label 色・duration を持つ
- v0.3.0 では行頭の分類 rail を既定にせず、group + kind icon + label chip/filter で分類する。label 色は冗長 cue に留める(§1.17)

#### FootageItem

プロジェクトパネルの footage 項目。

- `--row-h` の高さ
- thumbnail(16:9 または 4:3)を左端に持つ
- label 色は冗長 cue に留め、行頭 rail を既定にしない(§1.17)
- footage 名・duration・type icon を表示する
- selected 時は対象の面・輪郭で示し、分類色や時間軸の対応を損なわない（§1.16）

### 4.11 CompositionTabs

開いているコンポジションのタブ列。

- `--bg-panel` を面に使う
- tab は comp 名を表示し、active は丸みのある選択面で示す（§1.16）
- tab は閉じるボタンを持つ
- tab は dirty 状態を示す点を持つ

## 5. ワークスペース

アプリケーション全体の構造。

### 5.1 AppFrame

アプリケーションの最上位フレーム。

- `--bg-app` を面に使う
- MenuBar・Toolbar・DockArea・(optional)StatusBar で構成する
- DockArea は Panel を配置する領域で、splitter でサイズを変更できる
- 装飾枠・機能のない縦罫線を置かない。線は測定可能な境界・状態・操作対象を示す時だけ引く(§5.8)
- 任意要素の表示切替で行高・列位置・領域幅を変えない。固定 slot の内側で出し入れする(§5.8)

### 5.2 Workspace Presets

作業対象に応じた panel 配置のプリセット。

| Preset | 配置 | 用途 |
| --- | --- | --- |
| Composite | Project・Composition・Timeline・Effect Controls | コンポジションの構成と編集 |
| Animate | Project・Composition・Timeline(graph editor)・Graph Editor | キーフレームとモーションの編集 |
| Finish | Project・Composition・Scopes・Render Queue | 色・音・納品の仕上げ |
| Review | Project・Composition・Preview・Info | プレビューと確認 |

プリセットは Window メニューから切り替えられる。ユーザーは配置を変えた後、独自のプリセットとして保存できる(Should)。

### 5.3 StatusBar

画面下部の状態表示(Should)。

- `--bg-panel` を面に使い、上に `--line-hairline`
- v0.3.0 では現在時間の編集可能 primary field・選択対象・cache/error・非既定 aid indicator に限定し、zoom/fps 等の説明 parameter を常設しない(`workspace-information.md` FR-05/FR-09)
- `--text-2xs` で表示する

## 5.4 内部構造と組合せの規約

個別部品の見た目ではなく、**複合部品が内部をどう持ち、どんな順序で積み重なるか**の規則を固定する。実装は `mockups/css/ui.css` に従う。

この節の規則は「画面が 1 枚出来上がっているか」を検査するためのものである。規則違反は、DOM 幾何の測定で必ず露見する。違反した状態は視覚レビューを待たずに欠陥として扱う。

### 5.4.0 共通前提

- すべての内側余白は `--panel-pad`(8px)、head の水平余白は `--panel-head-pad`(8px) の **1 値だけ**を使う。場面ごとに 6px や 10px を作らない
- 高さは「役割」で決める。Panel head / TabStrip / Toolbar / Menubar は `--panel-head-h` / `--tabstrip-h` / `--toolbar-h` / `--menubar-h` の token に従う。current は density 差分として `--menubar-h: 26px` / `--toolbar-h: 32px` を使い、variant は同じ役割 token を上書きできる。**役割どうしの高さを入れ替えない**
- 幅を持つ列(値列・affix 列)は `token` 側で 1 回だけ決め、全行が同じ x に揃う。行ごとに `width` を上書きしない
- 1 画面・1 パネル内で、同じ役割の要素は同じ高さ・同じ余白・同じ境界を持つ。差異は「意味の差」にのみ許す

### 5.4.1 Panel — 3 段固定構造

```
panel-head  (32px, hairline 下境界, 必須)
  └ title (10px uppercase secondary) | spacer | controls (右寄せ)
panel-body  (flex:1, overflow:auto, 内側余白は呼び出し側が決める)
panel-foot  (任意, hairline 上境界)
```

- **head は省略しない**。空の head ではなく、必要な操作(right controls)を置く
- **body の内側余白は body 自身では持たない**。`panel-body` は padding 0。内容的余白は中の `.section` / `.list` / `.prop-group` が持つ(この方が各セクションが独立に整列できるため)
- head の `title` は `white-space: nowrap`。1 段的なレイアウト崩れが起きない
- 右カラムのように幅が狭いパネルでは、head の controls が title を押し出さない。title 側が ellipsis になる

### 5.4.2 TabStrip — 1 行・折返し禁止

- 高さ `--tabstrip-h`(28px) 固定。**タブのラベルは 1 行に収める**。`white-space: nowrap` + `text-overflow: ellipsis` とし、折返さない
- `max-width: 160px`。幅が足りないときは ellipsis で落とす
- 列がパネル幅を超えるときは **横スクロール**する(`overflow-x: auto`、スクロールバーは隠す)。タブを 2 段に折り返さない
- active は丸みのある選択面で示す。dirty と close は選択状態と識別できる独立した情報・操作として維持する
- **1 つの列に、同じ名前の tab を 2 つの TabStrip へ置かない**。1 本の panel に 2 本の strip を置くのは許すが、その場合タブ名は重複させない(重複すると「どちらが有効なタブか」が読めなくなる)。重複は geometry-check の `tab-unique` 契約で検出する

### 5.4.3 プロパティの配置と整列

- Inspector はプロパティの意味・頻度・相互関係に応じて操作群を構成する。位置・スケール等の複数軸、関連する値、頻用操作と詳細設定に適した横配置・グループ・段階的展開を許容する。全パネルを単一の固定 3 列へ揃えることは要求しない。
- 同じ種類の操作群の内部では入力・ラベル・単位の整列、余白、サイズを一貫させる。異なる操作群でも対応する値が誤読されず、長い値や名前に到達できること。
- 通常の Inspector の操作群・順序は、プロパティの意味・型・相互関係と選択対象の種類から決める。keyframe の設定・削除や現在時刻の変化だけでは同一対象の操作位置を変えない。keyed/keyable は操作の状態であり、通常配置の分類軸ではない。アニメーション済み項目への絞り込みは明示的な別表示モードとして扱えるが、追加実装は必須ではない。値の整列は操作群内の意味的対応を保証し、異なる群を一律に右端揃えにしない。
- アニメーション可能なプロパティ・軸と keyframe affordance の対応、現在値、keyed/未設定/読み取り専用の識別を維持する。左端の固定位置は必須ではない。詳細展開によって頻用操作や時間変化の状態を隠さない。
- 値は性質別に表現する。数値・単位・比率・timecode は必要に応じて桁を揃え、色・選択・文字列には用途に適した入力を使う。
- Timeline の property 行は §5.4.4 の head/track 対応を維持する。Inspector の空間配置を Timeline の行構造へ強制しない。
- 旧 current の固定 3 列とその geometry-check は既存実装の比較基準であり、次期構造を採用する際は新しい整列・状態対応を検査する契約へ更新する。

### 5.4.4 TimelineRow — head 列と track 列の同一契約

タイムラインは「左のレイヤー名列」と「右のトラック列」の 2 段構造で、両者は **同一の行列入同一の行高**を持つ。

| 種別 | 行高 (`--tl-row-h-*`) | bar 高 (`--tl-bar-h-*`) | 差 |
| --- | --- | --- | --- |
| graphic / text / adjustment | 36px | 32px | 4px |
| audio | 48px | 40px | 8px |
| video footage | 64px | 56px | 8px |

- head 列と track 列は **同じ高さクラス**(`h-g` / `h-a` / `h-v`)を行ごとに持たなければならない。片方だけ違うクラスを持つと行頭ラベルと track が 1 段ずれる
- layer bar は行の中央揃え(`top:50%` + `translateY(-50%)`)。行の上端・下端に寄せない
- 行高と bar 高の差(4px / 8px)は「行が呼吸するための余白」であり、種別ごとに異なる。**bar 高は常に行高より小さい**
- **bar は layer の label colour で tint する**。単一の raised 面だと「どの layer か」が読めず、kind 固定色だと layer 間の識別ができない。Cavalry の Time Editor・AE の label colour 運用と同じ考え方。selected は tint を強めて accent の境界で持ち上げる(色相は失わない)
- graph editor の curve と keyframe marker も対象 property の layer の label colour で描く。選択 keyframe だけ accent で持ち上げる
- すべての layer bar(graphic・video・audio)に **layer 名**を記入する(After Effects と同じ)。null layer はバーを持たないので対象外。bar が無地の繰り返しになると読めない
- video の bar は frame の連なり(フィルムストリップ)で中身を示す。audio の bar は peak/rms の 2 段の波形
- ルーラーの時刻目盛は **1 軸の等間隔**とする。major tick の間隔が一定でないルーラーは禁止(実測可能な欠陥)
- **ルーラー・bar・playhead・graph editor は同じ時刻モデルから位置を導く**。別々の割合を手書きすると目盛とバーがずれる
- graph editor の plot はルーラーの目盛開始位置と同じ origin を持つ。playhead が 1 本の時刻軸を指す
- head 列と track 列のスクロールは同期する。片方だけスクロールする構成にしない

### 5.4.5 Toolbar — group / separator / spacer

```
toolgroup (sunken 面 + hairline 枠, 内側 1px, icon-btn を密集)
tsep      (1px × 20px の縦罫線)
tspacer   (残りを埋める elastic な余白)
```

- group 内の icon-btn は `--control-h-sm`(20px)、group 外の単独 icon-btn は `--control-h`(24px)
- group は「同時に 1 つだけ有効になる」一群にのみ付ける。選択.singleton でない操作(undo/redo)は group 内に置かない
- separator は group 間の区切りにのみ置き、group 内の要素の間には置かない
- toolbar の最右に置く workspace 切替は `SegmentedControl` を使い、toolgroup とは別の visual weight にする
- toggle button が増えても stage seg を見切れさせない。toggle 群は横 scroll container(`.tscroll`)に収め、seg は scroll 対象外の右端に固定する
- 頻度の低い viewer aid(Lock・Channel・ROI・Snapshot・Motion Path・Auto-Orient・Tangents)は個別 button にせず `Aids` dropdown に集約する。menu は Menu と同じ構造で、active な aid があれば button を active にし、各項目は check-slot で状態を示す。overlay・表示 mode の toggle(Guides・Grid・Markers・Unit・Res 等)は button のまま残す
- tool palette は「同時に 1 つだけ active」な選択群で、click で選択 tool を切り替える(app の `?tool=`)。既定 tool への復帰は param を除去する。並びは pro tool の palette 順を維持する

### 5.4.6 Menu — 同一の項目構造を共有

```
menubar (28px, bg-panel, hairline 下境界)
  └ .mi (padding 0 8px, hover で bg-hover)

menu    (bg-overlay, radius-md, min-width 200px, padding 4px 0, shadow)
  └ .mitem (24px)
      ├ check-slot (16px)
      ├ label (flex:1)
      ├ shortcut (mono 10px tertiary, 右寄せ)
      └ submenu chevron (右端)
```

- menubar の項目と menu の項目は、**label / shortcut / chevron の並びが同じ**である。menubar 側だけ shortcut を出さない、という原則を破らない
- menu は画面外に出ないよう、flipped(上方向)に開く。開いた menu は hover した項目に `accent-soft`
- disabled は `--ink-tertiary` のみ。opacity 低下で済ませない

### 5.5.7 部品の組合せ規則

| 組み合わせ | 規則 |
| --- | --- |
| Panel + TabStrip | TabStrip は panel-head の **代替**であり、併用しない。head が必要な場合は TabStrip の中に head 相当の title 要素を置く |
| Section + PropertyRow | Section の body は padding 0 で、PropertyRow 自身が `--panel-pad` を左右に持つ。Section ごとに padding を変えない |
| Panel + List | List の行は `--row-h`(24px) 固定。Thumbnail を持つ行も高さは変えない(thumbnail は 26px だが行内に収める) |
| Toolbar + Button | toolbar 内の button は `--control-h-sm`。 panels 内の button は `--control-h`。**同一行に 2 つの高さを混ぜない** |
| Viewer + overlay | comp の外側に置く information(resolution / timecode / safe area)は comp の内側 artwork に混ぜない。viewer は「作品」と「viewer の chrome」を分離する。**不透明な comp の外側に checkerboard を敷かない**(checkerboard は透過の表現である) |
| Timeline + GraphEditor | GraphEditor はタイムラインの **別モード**であり、同一画面内で graph と layer stack を二重に表示しない。graph には必ず対象プロパティ名と軸の単位を書く |
| Timeline + Ruler | ルーラー・layer bar・playhead は **同一の時刻モデル**から位置を導く。目盛間隔が一定でないルーラーは禁止 |
| Timeline + EffectControls | graph editor が扱うプロパティの値は、Effect Controls の同じ行と **同一の計算式で**出す。別の式で計算すると、同じ時刻の同じプロパティが別の値を報告する(実測された欠陥)。値を持つものはすべて 1 か所で計算し、参照で配る |
| GraphEditor + Keyframe | 補間は **単調**にする。通常の Hermite は局所極値で overshoot して曲線が折り返す。Fritsch-Carlson の単調 3 次補間なら(keyframe が通る点で折り返さない) |
| Viewer + Artwork | comp の内側に焼き込む情報は、**作品に属する情報だけ**にする。timecode や解像度は viewer の chrome の領域で、作品には入れない(どちらが現在の状態か曖昧になる) |
| Panel + PropertyRow | Section の内側に置く PropertyRow と Section の外側に置く単独 PropertyRow は同じ余白を持つ(`--panel-pad`)。両者が同じ段落で並んでも段差が出ない |

### 5.8 装飾枠・構造線・任意要素の占有規則

見た目の「区切り」と「構造の境界」を分ける。装飾は情報を増やさず、線を増やすほど階層は読みにくくなる。

- **縦の hairline は測定可能な境界だけに使う**。許可するのは、列境界(`.tl-head` / `.tl-corner` の `border-right`、`.splitter`、`.idx-side`)、時間軸の目盛・境界(`.tl-ticks .tick`、`.g-time-tick`、`.g-val-tick`、`.workarea`、`.playhead`、`.snap-guide`、`.g-bound`)、制御面の内側境界(`.toolgroup`、`.pv-vec .pv-v`)に限る。これらは位置・時刻・操作対象を断定する
- **内容や状態を持たない 1px の縦線・枠は禁止**。操作群の前後だけを区切る `::before` / `.g-sep` / `.opsep` / `.iods` の `border-left`、値 readout の左 `border-left`、tab の右 `border-right`、seg 内部の `border-left` は装飾である。group 分けは余白・面・radius で示し、線は「どこまでが同じ列・時刻・操作か」を断定するときだけ引く
- **任意要素は固定 slot の内側で出し入れする**。表示 toggle・検索・sort・列選択・keyframe 状態・section 展開は、既存の行高・列 x・panel 幅・head/track 対応を変えない。幅が要る列は常時確保するか、領域全体の layout mode として明示的に切り替える。URL param で `--head-w` のような列幅が暗黙に変わる再配置は禁止
- **current の timeline head 幅は optional column の有無で変えない**。ops / xops / iods は固定幅の slot として扱い、非表示時も列位置を保つ。幅を返す場合は timeline 全体の layout mode として別契約にする
- **四辺を閉じる枠は操作面と媒体に限る**。button / input / select / menu / popover / dialog / tooltip / checkbox / switch / slider / swatch / thumbnail / specimen / layer bar / graph keyframe marker / viewer chrome(timecode・resolution・state・transport)・計測プレート(scope plot・graph readout)のように、押せる・選べる・時間範囲・計測対象を持つ対象は四辺の枠や内側輪郭を持てる。readout・section・group の面・選択状態・tab は四辺枠で囲まず、面 + radius + 余白 + 内側リング(inset ring)で関係を示す。`.p-value` の静止状態は枠も面も持たず、編集可能な値だけが hover / focus または `.pv-e` / `.pv-v` の内側リングで操作面を示す
- **PropertyRow の任意要素は固定 slot の内側に置く**。affix は 16px の 3 状態 slot(空白 / keyable diamond / keyed icon)で、値セルは型 modifier(`pv-num` / `pv-choice` / `pv-text` / `pv-color` / `pv-vec` / `pv-read`)が内側 affordance(unit・編集面・軸 label・link・swatch・hex・eyedrop・chevron・mini slider)を収める。これらの出し入れで行高・label の左端・affix 列・値の右端を動かさない。`pv-read` は編集 affordance を一切持たない。`.pg-rows` の subgrid 列系が inspector の共有列で、`.ppair` の各 cell も label → affix → value の順を保つ
- 選択・tab・inspector 値は §1.16 の面 + 輪郭の言語を使い、左端ラインや下線 accent で代替しない

### 5.8.1 造形品質(AI Slop)の判定基準

§5.8 は機械的に検査できる契約を定める。ここでは rendered 画像を独立に評価したときに抽出された「AI 生成 UI に典型的な造形の失敗」を、再発しない規則として正本化する。判定基準の詳細は `scripts/quality/ai-slop-spec.md`、v0.1.0 全画像の評価結果は `docs/verification/2026-12-03-v020/v010-shots/reviews-slop/` にある。

- **識別子としてのメディアは構図で差をつける**。thumbnail・filmstrip・scope trace のような生成メディアは、palette 違いの同一構図では clip・信号を識別できない。footage は ridge(風景)/ studio(室内)/ forest(林間)で horizon・光源・シルエットをすべて変え、scope trace は決定的な高周波 noise を持つ実測らしい波形にする
- **catalog の specimen は内容高を持つ**。`.cat-grid` は `align-items: start` とし、高さの違う標本に同じ footprint を強制しない。疎な例が空白を抱え、密な例の階層が flatten される均一カード化を避ける
- **specimen の境界は surface の段差で示す**。全標本に同じ四辺罫線を引くと「枠の中の枠」になり、小さな操作子まで panel と同じ視覚重量を持つ。`.cat .specimen` は `bg-raised` + radius + 余白で境界を作り、外周線を持たない
- **列見出し・状態表示は読み取りに必要なコントラストを確保する**。timeline の `.tl-colhead .cg` のような走査用ラベルは `ink-secondary` 以上とし、tertiary に落とさない
- **装飾 gradient は情報を運ばない限り使わない**。layer bar の label scrim のように可読性のための局所的な処理は許可するが、bar 全体を彩る gradient は分類色の tint 面(§5.8)で代替する
- **文章の wrap は balance させる**。見出しが phrase の途中で折れるのを `text-wrap: balance` で防ぐ
- **走査対象の文字は tertiary に落とさない**。clip 名・測定値・footer readout のように内容を読むための文字は `ink-primary`、それを補助する数値は `ink-secondary` までとし、`ink-tertiary` は装飾的な副情報に限る
- **参照データと実コンポーネントを面で区別する**。catalog で token・色・尺度のような測定プレートを並べる区画は `.cat-grid.plates` で specimen を `bg-sunken` に沈め、操作子の標本(`bg-raised`)と figure/ground を分ける
- **catalog の列数は標本数と内容に合わせる**。標本が少ない区画を 4 列 grid に置くと関連する標本が離れて見え、`cols-2` のように行を埋める列数を選ぶ。逆に参照表が主内容の区画は 4 分割をやめて内容の幅を取る
- **固定個数の見本集合は列数を固定する**。`auto-fill` に任せると端数が次の段へ 1 個だけ落ち、palette の末尾が孤立した「迷子の swatch」になる。色数が決まっている集合は `sw6`/`sw8` のように列数を明示する
- **既定の開場面は accent で識別する**。同じ面への入口が複数ある一覧(index の workspace 切替)では、既定の 1 つだけを `accent` で示し、残りは `ink-primary` に留める
- **生成メディアの空・光は作品の grade として設計する**。title card の空を紫→橙の滑らかな ramp で塗ると「AI の gradient mesh」に見える。作品の色設計(teal-ink の空・低彩度の稜線・暖色の地平線)として stop を選び、光の強度は被写体より一段弱くする
- **catalog の長い標本列は小見出しで区切る**。1 つの `cat-grid` に 10 個以上の標本が並ぶと、機能の異なる標本(操作子・一覧・overlay・feedback)が同じ重さで連続し「均質な specimen wall」に見える。`h3.span-all` で意味のある束に分け、見出し自体は小さく保って標本の階層を侵食しない
- **選択は 1 つの手段で示す**。timeline row の選択を「面の明度 + 2px inset bar + clip の accent border」のように重ねると、選択のためだけのもう 1 枚の枠になる。面(`--bg-selected`)と clip の accent border が意味を担うなら、行端の inset bar は置かない(Solo の `box-shadow` inset のような別機能の手段は対象外)
- **作品内のタイポグラフィは書体・case・tracking で階層を分ける**。title card の kicker・見出し・byline をすべて uppercase + 広い letter-spacing にすると、サイズ差だけが階層の手がかりになり「機械的に tracking した文字の反復」に見える。役割の違う行は mono / sentence case / 通常 tracking へ振り分ける
- **作品内の記号は被写体の文脈に接地させる**。空の中央に浮く円環は reticle・target marker と読まれ「目的不明の装飾」になる。太陽・月のような図版の記号は地平線・稜線など被写体の構造に接する位置へ置き、奥行きは輪郭線の反復ではなく面(霞の斜面)と線(彫り線)の役割分担で作る
- **入口ページの hero headline は type scale の上限を超えてよい**。index の h2 を scale 最大値に留めると artwork・本文・補足 rail と同じ視覚重みに flatten される。主張の大きさが役割である箇所では scale 外のサイズを取り、focal を 1 つ作る
- **一覧の識別情報は既定幅で読める状態に保つ**。project 行のように名前が同一性を担う一覧で、既定の panel 幅に対して全件の名前が途中で切れる構成は「省略の美学」ではなく情報の欠落である。名前を最優先に面積を配分し、種別・尺・spec は短い cue か開示経路へ移す。長名・狭幅での省略は許容するが、全文への明示経路を必須とする
- **scroll 領域の端を装飾 gradient で隠さない**。`.panel-body` のような scroll 容器の下端に fade を掛けると、最後の可視行が暗く沈み操作対象が阻害される。内容の到達性は scroll 自体で担保し、fade は情報を運ばない装飾として置かない
- **選択の装飾枠・分類 rail を既定にしない**(§1.17)。selected 行/bar への四辺 frame・outline・inset ring・左端の色 rail は、面と文字による選択表現が成立した後では視線を奪う二重の枠になる。focus-visible と canvas の編集枠は機能として区別する

## 5.5 視覚品質の検証経路

DOM 幾何の測定だけでは視覚品質は判定できない。本 project の visual-review は次の 3 段構えで、**いずれも quota に依存しない経路**を正とする。

| 段 | 内容 | 手段 |
| --- | --- | --- |
| 幾何検証 | 契約違反の検出(行高の不一致、列幅の不整合、目盛の不揃い、overflow) | `bun scripts/quality/geometry-check.mts` |
| 撮影 | 画面の WebP 化 | `scripts/mockups/capture.sh <dir>` |
| 視覚レビュー | 造形の完成度・整合性・可読性・作品としての成立 | `scripts/quality/visual-review.sh <dir>` |

### 5.5.1 幾何検証(`scripts/quality/geometry-check.mts`)

§5.4 の契約を **rendered DOM** に対して測定する。視覚レビューは遅く高く、幾何違反は早く安い。目盛の不揃いや列のずれは、写真だけでは気づけない。

検出する契約:

- timeline の head 列と track 列が 1:1 で、行高が一致する
- layer bar が行内に収まり、行の中央に揃う
- **ルーラーの major 目盛が等間隔**である(1 本の時刻軸上の並び)
- 同じ整列グループのプロパティ値が定義した grid に揃い、異なる配置の操作群も意図した整列・対応を保つ（旧 fixture の固定列検証は新構造の採用時に更新する）
- keyframe affordance が対応するプロパティ・軸と一意に結び付き、他の操作と混同されない（旧 fixture の位置検証は新構造の採用時に更新する）
- タブが折返さない
- 不透明な comp の外側に checkerboard がない
- graph editor が対象プロパティと両軸のラベル・目盛を持つ
- 同じ列の 2 つの TabStrip が同じ名前の tab を持たない(`tab-unique`)
- current で装飾用の縦罫線・枠が描かれない(`decorative-lines`。既知の装飾 hook に加え、機能 allowlist にない細い縦線を DOM 全体から検出する)
- current で操作面・媒体・選択面の allowlist にない要素へ四辺を閉じる枠が描かれない(`decorative-frames`)
- `pv-read` が編集 affordance(contenteditable・`.editable`・入力面・chevron・eyedrop・slider・link)を持たない(`pv-read`)
- current で timeline の optional column 表示切替が head 幅・行高・head/track 対応を変えない(`optional-geometry`)

この gate は **視覚品質の合格判定ではない**。通った状態は `unverified` として記録する。

### 5.5.2 視覚レビュー(`scripts/quality/visual-review.sh`)

review 対象の WebP を PNG に復号し、**独立した headless Claude Code セッションに Read ツールで画像を渡して** spec に対する verdict を得る。

- `agent review`(agy executor)とは別系統のため、agy の Gemini / Claude-GPT quota の枯渇に影響されない。**quota 回復を進行条件にしない**
- レビューアーは実装を見ない。画像と spec だけを受け取るため、cold review として成立する
- ツールを `--allowedTools Read` に制限し、`Write` / `Edit` / `Bash` を明示的に deny して、レビューアーに副作用を持たせない。**実行の前後で作業ツリーを比較し、差分があれば gate を落とす**(要求ではなく検証で守る)
- 撮影は 1600×900 の 1x である。UI 文字は 9〜11px で判読の限界にあるため、**文字列の読み違い・窓端での切れ・列のギザギザした見え方は誤検出 가까운**。レビューアーは certainty のないものを defect として断定せず `needs-verification` として報告する。測定可能な指摘は **DOM で実測して裏を取る**。造形・情報設計・操作体系に関する指摘は §1.13 の評価規則に従う
- verdict は JSON で `reviews/<name>.json` に残る。`unverified` は「判定できなかった」を意味し、合格ではない

### 5.5.3 順序

```
実装 → geometry-check → capture → visual-review → 反映
```

幾何検証が通らない状態で視覚レビューに進むのは、見えないものを探す時間を捨てる。逆も真で、幾何が通っても視覚レビュー抜きでは「合格」と言わない。

## 6. コンポーネントカタログによる検証

`mockups/system.html` が本システムの全部品を 1 画面に並べる。状態ごとに並べることで、状態の取りこぼしと、状態間の視認性差を一度に検査できる。

カタログに並べるもの:

- Foundations: token hierarchy(primitive → role → part の参照鎖)・surface・line・ink・accent・semantic・label のスウォッチ、spacing、type scale、radius、icon
- 汎用プリミティブ: button・icon button・input・select・checkbox・radio・switch・slider・menu・context menu・panel・tabstrip・splitter・list・tree・table・tooltip・popover・dialog・progress・spinner・status dot・kbd・color swatch・empty state
- 複合コンポーネント: section・property row・effect header — 制作ドメインの情報構造を持つ面
- 映像制作固有: composition viewer・timeline(layer row・layer bar・keyframe diamond・graph editor・work area)・effect controls・effects & presets・preview・info・render queue・scopes・audio waveform・project panel・composition tabs
- ワークスペース: app frame・workspace presets・status bar

カタログの構成規則:

- 部品は **.section ごとに並べる**。`.cat-grid` は明示 grid(既定 4 列、`grid-auto-flow:dense`)を使い、行内の標本 card の下端を stretch で揃える。全段幅を使う標本は `.span-all` / `.wide`(`grid-column: 1 / -1`)。行優先で関連項目を散らしたくない一覧系は `.even`(auto-fill)を使う
- 各標本には `.spec-label`(mono 10px tertiary)で **名前**を明示する。ラベル-less の標本は「何の部品か分からない標本」として扱う
- Foundations は「値 → 使い所」の順で並べる。swatch には必ず token 名を添える
- **カタログに表示する token の値(hex・px・radius)は markup に手書きしない**。`data-tok` / `data-space` / `data-type` / `data-radius` を宣言し、system.html の script が `tokens.css` の computed value を書き戻す。手書き値は token 変更時に静かにずれる(実績: ink-3 が旧値を表示し続けた)
- 状態は部品の隣に並べる(default / hover / active / selected / disabled / error / focus)。状態ごとに別 section にしない
- GraphEditor・CompositionViewer のような画面部品は、app の実画面と同じ契約を共有して描画する(実画面とカタログで高さが違う標本は契約違反)
- カタログは「内部構造が読める」ことを優先する。1 つの部品について **Parts の解剖図(内部の並び) → States(状態の並び) → Usage(実画面での見え方)** の 3 段を同じ section に置く

## 7. 参照

- 領域・機能・操作体系: `docs/concept/product-definition.md`
- 画面構成: `docs/concept/information-architecture.md`
- 視覚方向の判断根拠: `docs/concept/vision.md`
- コンポジティング系ツールの baseline: `docs/research/compositing-baseline.md`
- プロツール実画面の UI 構造 baseline(After Effects / Figma / Blender / Cavalry): `docs/research/pro-tool-ui-baseline.md`
  - PropertyRow の keyframe affordance を**ラベルの左**に置く根拠
  - 値を右カラムの固定幅スロットに置く根拠
  - Playhead を ruler 上端の三角マーカー + 縦線とする根拠
  - layer bar を label colour で塗る根拠
  - 「comp viewer 右上の情報オーバーレイ」は AE 由来ではないという注意
- プロツール実画面の UI 構造 baseline: `docs/research/pro-tool-ui-baseline.md`

