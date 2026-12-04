# v0.3.0 T02 — theme/control/topology 実寸比較案

Refs #396 / #393

## 入力

- 正本: `docs/concept/visual-control-redesign/{spec,acceptance,plan}.md`
- baseline finding inventory: `docs/verification/2026-12-04-v030-baseline/FINDING-INVENTORY.md`(V030-B-001〜011)
- 比較対象は `mockups/app.html` の variant として隔離し、`current` の DOM/CSS へは混在させない。

## 比較条件

- URL: `mockups/app.html?variant={canvas|dockwin}&stage={composite|animate|finish|review}`
- viewport: `1600x900`(全 stage)、`1280x720`(composite)
- browser: Chrome channel、DPR 1、zoom 100%、同一 fixture / timeline / font
- geometry gate: `bun scripts/quality/geometry-check.mts --variant {canvas|dockwin}` → PASS(`geometry-canvas.txt`, `geometry-dockwin.txt`, `geometry-current.txt` は current PASS の対照)

## 候補

### canvas — 平面/canvas型

- topology: `232px` media rail / stage / `300px` inspector card / timeline が stage+inspector 下を横断する一つの canvas。dock/window chrome を持たない。
- theme: warm neutral + amber signal。accent は時間・keyframe・focus・aid に限定し、selection は中立面 + 文字 weight。
- 証拠: `shots/canvas-composite-1600.webp`, `canvas-animate-1600.webp`, `canvas-finish-1600.webp`, `canvas-review-1600.webp`, `canvas-composite-1280.webp`

### dockwin — dock/window型

- topology: `268px` project window / `960px` stage window / `324px` 全高 inspector window / `960px` timeline window(stage 下のみ)。各領域を desktop 上の独立した面として inset ring + 影で持ち上げる。
- theme: cool neutral + teal signal。role/state/selection/focus/artwork の分離は canvas と同じモデルで、hue family と topology が違う。
- 証拠: `shots/dockwin-composite-1600.webp`, `dockwin-animate-1600.webp`, `dockwin-finish-1600.webp`, `dockwin-review-1600.webp`, `dockwin-composite-1280.webp`

## 比較

| 軸 | canvas | dockwin |
| --- | --- | --- |
| stage 面積(1600x900 composite) | `1036x436` | `960x406` |
| timeline 面積 | `1344x348`(stage+inspector 下) | `960x372`(stage 下のみ) |
| inspector | `300x436` top-right card。全高ではないため長い EC は scroll | `324x790` full-height window。property を常駐表示しやすい |
| project/media | `232x792` | `268x790` |
| chrome | panel chrome を減らし、面の明度・整列・余白で関係を示す | window 面を inset ring + 影で分離。dock/tab 関係を維持しやすい |
| 動線/視線 | 作品面→timeline が大きく、左 rail→stage→右 inspector→下 timeline の一筆書きに近い | inspector 全高で左右の視線往復が増えるが、property 参照中の文脈は安定 |
| 将来の複数 view | canvas 上の領域として stage/timeline/aux を再配置しやすい | window/dock として resize/tab 化しやすい |
| リスク | inspector が card 化すると長い property 群で scroll が増える | window chrome が残り、chrome 削減目標(FR-04)には canvas より不利 |

role/state/selection/focus/artwork の分離は両案で同じにする: surface は `bg-app/panel/raised/sunken`、state は hover/pressed/selected の中立面、focus は accent ring、artwork は中立 frame + 影、accent は時間・keyframe・aid に限定する。差は hue family(canvas=amber / dockwin=teal)と topology であり、色相固定ではなく role で色を読む構造になっている。

## 所有者確認点

- topology: flat canvas(`canvas`)か dock/window(`dockwin`)か。v0.3.0 の基調にする空間モデルを決める。
- theme hue: warm amber(`canvas`)か cool teal(`dockwin`)か。signal 色は時間・keyframe・focus・aid の意味記号として一系統に絞る。
- inspector: timeline 優先の top-right card(`canvas`)か、property 常駐の full-height window(`dockwin`)か。
- PROJECT/media: `232px` rail か `268px` window か。PROJECT list vs grid、time display split、320px head の layer-control disclosure は T04 で採用 topology に合わせて再設計する。
- 未採用案は削除せず、比較証拠として `?variant=` で再現できる状態に隔離する。

## 推奨(判断材料)

第一候補は `canvas`。作品面と timeline の面積が大きく、chrome を減らし、将来の複数 view を canvas 上の領域として拡張しやすい。`dockwin` は inspector 常駐と dock/tab の操作系を重視する場合の fallback として残す。最終採用は所有者確認後に ADR または正本更新へ記録する。

## 採用判断(2026-12-04)

- topology: `canvas` を暫定採用する。`dockwin` は fallback として `?variant=dockwin` に隔離保持し、削除しない。
- theme: `canvas` / `dockwin` 両案の hue family は不採用。画面全体を特定色相に染める設計を廃止し、無彩色主体・機能色限定で再構成する。
- 判断軸: topology と theme は独立に判断する。T03/T04 統合後の実画像で最終採用を決め、暫定案を完成扱いしない。
- T04 への引継ぎ: PROJECT/media・inspector・time display・layer controls は `canvas` topology 前提で再設計し、theme hue には依存させない。

## Non-scope

- `current` への最終適用は T05 以降。T02 では variant として隔離する。
- FC-01〜FC-13 の機能実装、release→main は対象外。
