# Review — デザインシステム内部構造契約の正本化(2026-11-30, round 5)

Issue #63 / PR #66 の成果物検証。

## 対象

- `docs/concept/design-system.md` — §5.4「内部構造と組合せの規約」を全面的に書き直し
  (Panel / TabStrip / PropertyRow / TimelineRow / Toolbar / Menu の内部構造と、
  部品どうしの組合せ規則)、§5.5「視覚品質の検証経路」を新設
- `docs/research/pro-tool-ui-baseline.md` — After Effects / Figma / Blender / Cavalry の
  実画面 UI 構造 baseline(公式ドキュメント・公式スクリーンショットより)
- `mockups/comp-art.js` — 「FIELD NOTES — Title Sequence」の作品と音声波形の共有モジュール
- `mockups/app.html` — タイムラインを単一時刻モデルへ再構成、graph editor の軸・単位・
  対象プロパティ、scope の軸、layer bar の色面とラベル、フィルムストリップ
- `mockups/system.html` — カタログを app と同じ構造契約へ揃えた
- `scripts/quality/geometry-check.mts` — 決定論的 DOM 幾何 gate
- `scripts/quality/visual-review.sh` — quota 非依存の視覚レビュー経路

## 再現手順

```bash
scripts/mockups/capture.sh docs/verification/2026-11-30-app-r5
bun scripts/quality/geometry-check.mts --port <port>
scripts/quality/visual-review.sh docs/verification/2026-11-30-app-r5
```

## 検証内容

### 幾何検証(DOM bounding box, 1600×900)

全 4 stage で PASS。検出している契約:

| 契約 | 結果 |
| --- | --- |
| timeline の head 列と track 列が 1:1 で行高一致 | PASS |
| layer bar が行内に収まり行の中央に揃う | PASS |
| ルーラーの major 目盛が等間隔 | PASS |
| プロパティ value 列が 1 パネル内で同一 x | PASS(composite 1504 / review 1348) |
| keyframe affordance が value より左 | PASS |
| タブが折返さない | PASS |
| 不透明 comp の外に checkerboard がない | PASS |
| graph editor が対象プロパティと両軸のラベルを持つ | PASS |
| graph の playhead とルーラーの playhead が同一 x | PASS |
| scope が軸と単位を持つ | PASS |
| viewer chrome が作品と混ざらない | PASS |
| status bar と選択中の行が同じ対象を指す | PASS |

**gate は初回実行で実欠陥を検出した**(-detection の実効性を示す):

1. review ステージが手書きルーラーで、major 目盛が 276px / 414px / 414px と不揃いだった
2. keyframe stopwatch を持つ行の markup が壊れ、value 列が 16px に潰れていた

### 独立画像レビュー — quota 非依存経路

`agent review`(agy executor)の Gemini bucket と Claude-GPT bucket は**両方とも枯渇**している
(RESOURCE_EXHAUSTED)。進行条件にできないため、headless Claude Code セッションに
Read ツールで画像を渡す経路(`scripts/quality/visual-review.sh`)でレビューした。
レビューアーは実装を見ない(画像と spec のみ)ため cold review として成立する。

| ラウンド | 対象 | verdict | 主な指摘 |
| --- | --- | --- | --- |
| r8 | app-animate | request-changes | graph の値目盛が軸に付いていない・timecode と作品 metadata の重複・effect header の affordance 位置・graph の時刻目盛の欠落 |
| r8 | app-composite | request-changes | footage サムネイルが単色の塗り・タイトルのアクセントブロックが浮いて見える・status bar のラベルが途中で切れている |
| r8 | app-finish | request-changes | scope に軸も単位もない・選択対象が status bar と食い違い・queue の文字が連結 |
| r11 | app-composite | **approve** | レイアウト契約・行の整列・目盛の間隔・playhead の同期はすべて問題なし。残る指摘は craft 上の提案のみ |
| r11 | app-animate | request-changes | graph の時間軸が右端で切れる・readout と曲線が食い違う・曲線の折れが連続に見えない・作品内に余分なマーク |
| r11 | app-review | request-changes | Info の property label が 3 文字に切れている・2 つの tab 列が競合・layer が 2 つしかない |
| r12 | app-composite | request-changes | 作品のアクセントマークが浮いて見える・viewer の zoom 表示が実描と食い違う・サムネイルが単色の塗り |
| r12 | app-finish | request-changes | 同上のアクセントマーク・右カラム下端の空き・scope のラベルと単位が軸から離れている |
| r12 | index | request-changes | 内容が画面の中央の細い帯に留まる・2 列の見出しレベルがそろっていない |

**この経路が実際に見つけた欠陥**(実装側からは見えなかったもの):

| ラウンド | 発見 | 原因 |
| --- | --- | --- |
| r8 | graph の playhead とルーラーの playhead が 100px 以上ずれていた | 両者の座標原点が別だった |
| r8 | graph の readout が曲線と食い違っていた | 曲線から読めずハードコードしていた |
| r11 | Effect Controls の Scale と graph の readout が違う値だった | 両者が別々の式で計算していた |
| r11 | Review preset の property label が 3 文字に切れていた | affix セルを欠いた行が label を 16px 列に押し込んだ |
| r11 | graph の値目盛が軸に付いていない | 目盛のコンテナが二重にオフセットし、plot がラベルをクリップしていた |
| r12 | グラフの曲線が極値で折り返していた | Hermite 補間が overshoot していた(単調補間へ変更) |
| r12 | active タブの下線が消えていた | 横スクロールする tab strip が bottom:-1px の要素を clip していた |

指摘は本ラウンドで反映済み。再レビュー結果は `reviews/*.json` に残る。

独立レビューは**合格の判定ではない**。ここでは「何が見つかったか」を証跡として残す。

### 反映した craft

- **scope** に Vectorscope の graticule と Waveform の IRE 目盛・軸を追加。
  素の円や素の曲線は「何を計った trace なのか」が読めない
- **footage サムネイル**を地平線と光源を持つ合成ミニチュアへ(単色の塗りではない)
- **video レイヤーの bar** をフィルムストリップ化(AE と同じ)
- **layer bar** を種別ごとの色面で塗り、layer 名を bar の中に記入。
  Cavalry の Time Editor が layer の label colour を bar に継承するのと同じ考え方
- **メディア名**を Project / Timeline / status bar で一致。status bar は実際の選択を指す
- **作品と viewer chrome の分離** — timecode と解像度は viewer 側にのみ置き、
  作品には作品の構成要素(エピソードのスラッグ)だけを焼き込む
- **一覧行**の名前と右端の値に最低 1 余白を置く

## 残課題

- カタログ(system.html)全体の標本品質は更なる向上余地がある
- comp 作品のユーザーはまだ「映像」として受け取るか未検証(実機の映像却是との比較が必要)
- 実画面での pixel 値は各廠が非公開のため未計測。spacing token の実測正当化には
  各 tool の実 screenshot を同一縮尺で撮り直す作業が要る

