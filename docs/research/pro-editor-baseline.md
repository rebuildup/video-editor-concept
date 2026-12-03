# プロ編集環境のベースライン分析

> **Superseded**: 本書は NLE 型編集環境を対象とした分析であり、STRATA のコンポジティング型への転換(Issue #48)により現行の baseline ではない。現行の baseline は `compositing-baseline.md` を参照。

Issue #33 の成果物。`product-definition.md` の機能定義と `information-architecture.md` の画面設計は、この文書で確定した「プロとして成立するための下限」に対して検証する。目的は競合の模倣ではなく、**到達すべきベースラインの具体化**である。

分析対象は DaVinci Resolve、Premiere Pro、Final Cut Pro、Avid Media Composer の 4 製品。公開されている公式ドキュメント・ユーザーガイド・実画面の記述に基づく。実機での操作検証は行っていないため、観察事実と推定を区別して記す。

## 1. 各製品の実画面構成

### DaVinci Resolve 21(Edit ページ)

- **領域の分割**: 左にブラウザ群(Media Pool / Effects Library / Edit Index を切替、全高または半高)、上に Viewer 2 面(Source Viewer / Timeline Viewer)、下に Timeline、右に Inspector とパネル群。Interface toolbar で各パネルの表示を切替える。
- **読み順**: Media Pool で素材を選び → Source Viewer で in/out を取り → Timeline へ追加 → Timeline Viewer で確認 → Inspector で調整、という左上から右下への流れ。
- **パネルの可変性**: パネルは表示/非表示と高さ(全高/半高)を切替できる。小さい画面では領域が自動再配分される。
- **出典**: Blackmagic 公式 Editor's Guide、Resolve Academy の UI ガイド。【検証済み: 公式文書】

### Adobe Premiere Pro

- **領域の分割**: 既定の Editing ワークスペースは Source Monitor(左上)、Program Monitor(右上)、Project panel(左下)、Timeline(右下)の 4 分割。Effects Controls、Lumetri Color、Audio Track Mixer、Essential Sound 等はドック/フロート可能なパネルとして追加する。
- **workspace プリセット**: Assembly / Editing / Color / Effects / Audio / Captions and Graphics / Libraries / Graphics / Export のプリセットが用意され、タスクごとに配置を切替える。
- **パネル操作**: Shift+1〜7 で Project / Source / Timeline / Program / Effect Controls / Effects の各パネルへフォーカスするショートカットが定着している。
- **出典**: Adobe 公式ドキュメント、Post Production Institute、Edits Now。【検証済み: 公式文書と複数の解説記事で一致】

### Final Cut Pro

- **領域の分割**: 左に Browser(Libraries / Events)、中央上に Viewer、下に Magnetic Timeline、右に Inspector。Color は Inspector 内のカラー補正セクションで、独立ページを持たない。
- **特徴**: トラック概念を捨てた Magnetic Timeline。Primary Storyline(物語の背骨)と Connected Clips(周辺素材)の包含構造で、クリップ移動時に隣接が自動で詰まる。トラックは必要時のみ Secondary Storyline として現れる。
- **出典**: Apple 公式ユーザーガイド、Randy Ubillos のインタビュー、Frame.io の分析。【検証済み: 公式文書】

### Avid Media Composer

- **領域の分割**: Record monitor / Trim monitor / Composer monitor の 3 面構成が特徴。ソースモーダルで素材を選び、レコードモードでタイムラインへ転写するセグメント編集の系譜を持つ。
- **操作**: JKL シュトルとフレームフィードバックを重視し、トリム・スリップ・スライドをすべて JKL で行う。判断は常に動く映像を見て下す。
- **派生**: NewsCut/ScriptSync では transcript(文字起こし)と映像を同期させ、テキスト編集が映像の切断に直結する。
- **出典**: Avid 公式ドキュメント、Splice Now の解説。【検証済み: 公式文書。NewsCut の詳細は【未検証】部分あり】

## 2. 相互作用の事実

プロ編集ソフトに共通する操作意味論。BENCH の操作体系はこれを下限として満たす。

| 操作 | 共通の意味論 | 出典 |
| --- | --- | --- |
| トリム | 端点を動かして in/out を変更。ripple(隙間を詰める)/roll(接合点を両側で動かす)/slip(中身をずらす)/slide(隣接を保って位置をずらす)の 4 種が独立した操作として存在する | 各製品の公式リファレンス |
| blade(切断) | playhead 位置で選択中の clip を分割する。ショートカットは各社で定着済み(Premiere: Cmd/Ctrl+B、Resolve: Cmd/Ctrl+B) | 【検証済み】 |
| snapping | 移動中の clip を playhead・他 clip の端・マーカーへ吸着させる。候補は視覚的に示される | 【検証済み】 |
| mark(in/out) | source / program の再生位置に in/out を打ち、区間を再現可能にする | 【検証済み】 |
| playhead | 現在位置を示す縦線。scrub(ドラッグで連続移動)と frame 送り(←/→)の両方を持つ | 【検証済み】 |
| undo | 履歴ベース。Cmd/Ctrl+Z / Shift+Z が事実上の標準 | 【検証済み】 |
| JKL | J=逆再生、K=停止、L=早送り。押し続けると速度が段階的に上がるシャトルが Avid 系の伝統 | 【検証済み】 |
| link/unlink | 音声と映像の結合。移動・trim・削除が同期して行われる | 【検証済み】 |
| waveform | オーディオ track にピーク/RMS の波形を表示。レベル判断の必須情報 | 【検証済み】 |
| scope | 映像の客観的な明るさ・色を示す波形モニタ・ベクトルスコープ。カラー判断の必須情報 | 【検証済み】 |

## 3. 画面密度の観察

1600×900 を基準として、主要画面で同時に見えているもの。

| 製品 | 画面 | 同時に見えるもの |
| --- | --- | --- |
| Resolve Edit | 全体 | Media Pool(左)・Source/Timeline Viewer(上)・Timeline(下)・Inspector(右)。パネルを全て開くと timeline の高さは画面の 40% 程度まで圧縮される【推定: 公式スクリーンショットと解説記事からの推定。実測ではない】 |
| Premiere Editing | 全体 | Source/Program Monitor(上段 2 面)・Project/Timeline(下段 2 面)。既定では Effects Controls や Lumetri は非表示で、必要時にドックする |
| FCP | 全体 | Browser・Viewer・Magnetic Timeline・Inspector。色と音声は Inspector 内のセクションで、独立パネルを持たない |
| Avid | 全体 | 3 monitor + timeline + bin。トリムモードで専用の trim UI が timeline を置き換える |

共通する観察:

- **timeline は常に画面下部の最大面積**を持つ。映像編集の主戦場は timeline であり、他の面はその補助である。
- **viewer は 2 面以上**(source と program、または record/trim/composer)を同時に持つ。「元を見ながら結果を確認する」往復が編集の基本動作だからである。
- **パネルは既定で全部見えない**。必要なものだけを表示し、workspace プリセットで切替える。情報を全部並べるのではなく、作業に応じて配置を変える設計が標準。

## 4. ベースライン機能チェックリスト

BENCH の prototype が満たすべき下限。各項目は「プロの編集者が日常的に使う操作」であり、欠けると編集作業が成立しない。

### 素材と選別

- [ ] 素材一覧(bin)の表示・検索・sort
- [ ] proxy / 低解像度での即応再生
- [ ] source monitor での in/out 指定と mark
- [ ] 再生位置の frame 単位移動(←/→)と秒単位移動(Shift+←/→)
- [ ] JKL シャトル(段階的な速度変化)
- [ ] clip の rating/flag(採用・保留・不採用に相当)
- [ ] 複数 clip を選別して sequence にまとめる操作

### 編集

- [ ] timeline 上の複数 track 表示(video + audio)
- [ ] clip の選択(単一・連続範囲)
- [ ] trim(少なくとも ripple と roll の 2 種。slip/slide は Should)
- [ ] blade による分割
- [ ] insert / overwrite による素材の配置
- [ ] ripple delete(隙間を詰める削除)
- [ ] snapping(接合点への吸着)
- [ ] undo/redo
- [ ] playhead の表示と scrub
- [ ] clip の移動(ドラッグ)

### 判断の共有

- [ ] timecode の常時表示(HH:MM:SS:FF)
- [ ] marker/note の打ち込みと表示
- [ ] version の書き出し
- [ ] 音声波形の表示
- [ ] カラー scope(波形・ベクトルスコープ)の表示

## 5. ベースラインからの差分候補

上記のベースラインを満たした上で、BENCH が独自に扱う領域固有の差分は `product-definition.md` の「この領域でしか成立しない点」に集約される。ベースライン分析の段階では、既存ソフトが**扱っていない**操作を特定することが目的である。

- 複数 deployment の同時比較(既存ソフトは 1 event = 1 clip 列)
- 採用 rating が編集 state として機能すること(既存ソフトの flag は annotation)
- 工程をページ分割せず同一 timecode 軸で連続処理すること(Resolve のページ制・Premiere の workspace 制と対照的)
- 縁の書き込みとしての注記(既存ソフトの marker は矩形の annotation)

これらはベースラインの**代替**ではなく**上乗せ**である。ベースラインを欠いたまま独自性だけを追うと、操作体系が既存の編集作業を満たせない。

## 6. 未検証事項

- Resolve の Color ページと Fairlight ページの実画面構成は、公式ドキュメントの記述に基づく。実機での panel 配置・既定 workspace の詳細は【未検証】
- Premiere の Lumetri Color / Essential Sound の詳細な操作体系は【未検証】(公式ドキュメントの存在は確認済み)
- Avid の trim mode の UI 詳細は【未検証】
- 画面密度の数値(パネルサイズ・timeline 高さの比率)は公開スクリーンショットと解説記事からの推定であり、実測ではない【未検証】
- FCP の Magnetic Timeline の内部モデル(Storyline/Connected Clip のデータ構造)は【未検証】

## 参照

- `docs/research/existing-nle-analysis.md` — 設計思想レベルの分析。本書は画面構成と操作体系の事実に絞る
- Blackmagic Design DaVinci Resolve Editors Guide(公式)
- Adobe Premiere Pro 公式ドキュメント
- Apple Final Cut Pro ユーザーガイド(公式)
- Avid Media Composer 公式ドキュメント
- Resolve Academy / Edits Now / Post Production Institute の UI 解説記事
