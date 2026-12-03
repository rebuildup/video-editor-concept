# Review — 視覚レビュー第 3 ラウンド(2026-11-30)

Issue #64 / r8。r7 で独立レビューが挙げた指摘を反映し、r8 で再レビューした。

## 対象

- `mockups/index.html` — インデックス画面を全面再構成(カード一覧から、app と同じ 3 分割の骨格へ)
- `mockups/app.html` — Review ステージの右カラムを 2 パネル化、Review の timeline を合成の layer 構成と一致、toolbar の Snap を削除
- `mockups/comp-art.js` — wordmark のアクセントピリオドを tspan 化、波形を実際の環境音形状に、vectorscope の trace を測定値の散布に
- `mockups/css/ui.css` — panel divider、scope の幅、catalog の段組み
- `mockups/system.html` — 間隔 scale に 1:1 の track、radius / border を 2 段へ
- `scripts/quality/geometry-check.mts` — `tab-unique` 契約の追加
- `scripts/quality/visual-review.sh` — reviewer を read-only に固定し、作業ツリー汚染を検出
- `scripts/quality/visual-review-spec.md` — 判読限界の記述と確度ラベル

## 再現手順

```bash
scripts/mockups/capture.sh docs/verification/2026-11-30-app-r8
bun scripts/quality/geometry-check.mts --port 8471   # mockups/ を serve した状態で
scripts/quality/visual-review.sh docs/verification/2026-11-30-app-r8
```

## 検証内容

### 幾何検証(DOM bounding box, 1600×900)

全 4 stage で PASS。`tab-unique` を新規に追加し、**検出能力の検証も行う**。
壊れた markup(Preview パネルと Info パネルの両方に `Info` タブ)を意図的に戻して、
gate が `[review] tab-unique: tab "Info" appears in 2 strips of the same column`
で落ちることまで確認した。落ちない検査は検査にならない。

### 独立画像レビュー — quota 非依存経路

`agent review`(agy executor)の Gemini bucket と Claude-GPT bucket は枯渇したままなので、
`scripts/quality/visual-review.sh` の headless Claude Code 経路を使う。

**reviewer を read-only に固定した**。前ラウンドまでは `acceptEdits` で起動していたため、
reviewer が作業ツリーに scratch script を書き込んでいた。書き込み系 tool を deny し、
さらに実行の前後で作業ツリーを比較して差分があれば gate を落とすようにした。

### 判定は提案であり、受け取って実測する

撮影は 1600×900 の 1x で、UI 文字は 9〜11px である。r7 の独立レビューには
「`Blurrieness` という誤字」「窓端の value cell が clipping」「右揃えの value 列が
sawtooth」といった誤検出が含まれていた。実測すると value cell は x=1504 / right=1592 で
揃っており、文字は `Blurriness` だった。

spec に判読限界の記述と確度ラベル(`confirmed` / `needs-verification`)を入れた結果、
r8 の指摘は確度を明示する形に変わった。**受け取った指摘は DOM で実測して裏を取り、
裏を取れなかったものは直さず、誤りとして記録する。**

### r8 の verdict

| 対象 | verdict | 指摘 |
| --- | --- | --- |
| app-animate | approve | 0 |
| app-finish | approve | 0 |
| app-composite | approve | 2 minor(1 は実 defect、1 は誤検出) |
| index | approve | 1 minor(左 nav の下部余白) |
| app-review | unverified | reviewer 出力の JSON parse 失敗 |
| system / system-full | unverified | 同上 / quota 枯渇(429) |

reviewer 出力の parse 失敗は tool 側の不具合だった。最初の `{` と最後の `}` の間を
丸ごと JSON として解釈していたため、後続の散文を含めると壊れる。
最初の JSON オブジェクトだけを `raw_decode` で読むよう直し、失敗時の書き出しも
shell の printf から Python の encoder に替えた。修正後の再レビューが r9 になる。

### r8 の指摘の扱い

| 指摘 | 判定 | 対応 |
| --- | --- | --- |
| r8 app-composite: wordmark 直後の青い小矩形が編集ハンドルに見える | confirmed | 作品から削除した。アクセントは冒頭の rule とロワーサードの縦棒に集約する。**同じ指摘が r7 / r8 / r11 / r12 と毎回出ている。装飾を足すより、意味のある箇所に絞った** |
| r8 app-composite: SOURCE TEXT の value cell だけが裸の文字 | **false** | 原寸で切り出した画像では、TRANSFORM と同じ sunken の枠と右揃えが入っている。swatch が値の手前にあるため 1x では長く見えただけ |
| r8 index: 左 nav の下部が空 | 採用(軽微) | 索引 rail として許容範囲。見た目の追加では埋めない |

## このラウンドで直したもの

| 指摘 | 判定 | 対応 |
| --- | --- | --- |
| r7 app-composite: 音声 track の波形が平坦な帯に見える | confirmed | 波形を環境音形状(events を重ねた burst 列)へ作り直し、ピークと谷が読めるようにした |
| r7 app-review: 右カラムに tab strip が 2 本あり、同じ `Info` が二重に並ぶ | confirmed | Preview / Info を 2 つのパネルに分け、境界を hairline 1 本で示す形にした。`tab-unique` 契約で再発を止める |
| r7 app-review: Info の `Layers 5` と timeline の 2 行が食い違う | confirmed | Review の timeline を合成の layer 構成(5 layer)と一致させた。timeline panel の高さも 288px へ |
| r7 app-composite: wordmark のアクセント矩形が「S」の上に重なる | confirmed | 別 text 要素の絶対位置指定をやめ、同じ text 要素の tspan にして直後に接続させた |
| r7 app-composite: toolbar と timeline header の Snap が二重 | confirmed | toolbar 側を削除(AE と同じ位置づけ) |
| r7 system: Foundations の 4 列 grid で右下 quadrant が空く | confirmed | grid を multi-column に置き換え、段の高さを自動で詰めた |
| r7 index: 内容が画面の中央の細い帯に留まる / 見出しレベルがそろっていない | confirmed | インデックスを app と同じ 3 分割(ナビ rail / 作業面 / 検査 rail)へ再構成。作品と主張を 1 つの帯に並べた |
| r7 index: 間隔 scale の bar が 4px / 8px で同じ長さに見える | needs-verification → 実測で妥当 | bar は元から実寸(1:1)だが、裸では長さが読めなかった。track を敷いて比較できるようにし、`bar の長さは実寸(1:1)` と明記した |
| r7 index: 作品と本文の左端がそろっていない | confirmed | 作品と本文を同じ帯に並べ、帯の左端をそろえた |
| r7 finish: vectorscope の pane が広く、plot の右に余白が残る | confirmed | pane を plot と同じ幅にして、instrument の footprint をそろえた |
| r7 finish: vectorscope の trace が装飾的な扇形 | confirmed | 作品の 3 色系統のクラスタに落とした散布(測定値として読める形)へ変更 |
| r7 app-finish / app-review: 右カラムの value が窓端で切れて見える | **false** | DOM 実測で value cell は x=1504 / right=1592(窓端から 8px の余白)。cell の右端は揃っている |
| r7 app-animate: `Blurrieness` の誤字 | **false** | DOM の文字列は `Blurriness`。1x の撮影で誤読された |
| r7 app-composite: ルーラーの目盛と縦罫線の pitch が違う | **false** | 目盛は 1 秒間隔で等間隔。縦線は layer bar の端と work area |
| r7 app-composite: comp が viewer's 左端に寄り、右に余白が残る | **false** | frame は viewer 内で中央配置(778×437 / viewer 998×497) |

## 残課題

- catalog の `surface` swatch は暗い面どうしなので、区別の原理が色相以外に残っていない
- comp 作品の「映像としての成立」は未検証(実機映像との比較が必要)
- プロツールの実画面との pixel 値は各廠が非公開のため未計測
- 独立レビューは合格の判定ではない。r8 の指摘も実測で裏を取り、誤りは誤りとして記録する
