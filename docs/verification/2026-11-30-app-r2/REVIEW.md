# Visual/geometry review — workspace layout fix + realism pass(2026-11-30, round 2)

Issue #56 / branch `56` の成果物検証。

## 対象

- `mockups/css/ui.css` — `.app .dock` を `flex-direction: column` に修正し、`.main`/`.left`/`.right`/`.bottom`/`.center` に `min-width:0`/`min-height:0` を付与。タイムラインが右端に押し込まれる破綻を解消
- `mockups/app.html` — モーショングラフィックスのサンプルプロジェクト(Title_Sequence)へ更新。layer stack を Adjustment/Text/Shape/Footage/Audio の5層に、Effect Controls を Source Text+Transform 構成に
- `scripts/quality/visual-review-spec.md` — agent review 用 spec を project-local に追加

## 再現手順

```bash
scripts/mockups/capture.sh docs/verification/2026-11-30-app-r2
```

## 検証内容

### 幾何検証(DOM bounding box, 1600×900)

全4 stage で以下を確認:

| stage | main row | bottom panel | statusbar |
|---|---|---|---|
| composite | y=68 h=549 w=1600 | y=618 w=1600 h=260 | y=878 |
| animate | y=68 h=469 w=1600 | y=538 w=1600 h=340(graph) | y=878 |
| finish | y=68 h=810 w=1600 | なし | y=878 |
| review | y=68 h=609 w=1600 | y=678 w=1600 h=200 | y=878 |

- タイムライン/graph panel が全幅 1600px で下端に配置されることを確認(旧版は右端の細い列に押し込まれていた)
- `scrollHeight=900` で縦 overflow なし
- Project(280px)/center(可変)/right(280-320px)の包含関係と splitter 位置が全 stage で一貫

### agent review(独立画像レビュー)

`agent review run` を `app-{composite,animate,finish,review}` + `system` の5画像に対して実行したが、**quota 枯渇(RESOURCE_EXHAUSTED, ~105h後に reset)により verdict 未取得 = unverified**。結果 JSON は `review-*/` に保存。DOM 幾何検証のみをもって視覚品質の合格とは扱わない。

## 残課題

- agent review quota 回復後に `agent review run --image <webp> --spec-file scripts/quality/visual-review-spec.md` を再実行し、指摘を反映すること
- カタログ(system.html)の体系的グリッド化は未着手(次ラウンド)
- rendered image の人間/画像対応エージェントによる目視評価は依然として未実施
