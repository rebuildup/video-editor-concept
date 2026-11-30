# Review — r11(2026-11-30)

Issue #72 / #73 / #74 / #81 の統合候補に対する検証ラウンド。
タイムラインの layer/property/keyframe 行モデル、グラフエディターの
プロパティ選択・補間編集、ビューア直接操作、コンテキストメニュー、
カタログ specimen を含む。

## 対象

- SHA: `8d0a7de`(release-0-1-0 HEAD、この撮影と同一ツリー)
- `mockups/app.html` — ROWS flat model(head/track 共有 renderer)、
  op columns、graph editor(GRAPH_PROPS / gmode / 補間)、viewer `.vsel`、
  context menus(MENUS + `?ctx=` 再現)、scope/Output Module 修正
- `mockups/css/ui.css` — `.tl-head > .tl-row` 固定、`.ctxmenu`、
  `.gsel`/`.gpt` 形状、graph 上マージン、`.scope-time` 背景
- `mockups/css/tokens.css` — `--ink-tertiary` #6e7178 → #86898f
- `mockups/system.html` — timeline specimen を行モデルに整合、
  context-menu / graph controls / keyframe 補間形 / viewer 選択 overlay を追加
- `scripts/quality/geometry-check.mts` — bar を所有 `.tl-row` に pairing

## 再現手順

```bash
scripts/mockups/capture.sh docs/verification/2026-11-30-app-r11
# 追加状態(ctx menu / graph variants)は playwright で個別撮影:
#   /app.html?ctx=layer|prop|kf|viewer
#   /app.html?stage=animate&prop=position|&gmode=speed|&interp=hold
bun scripts/quality/geometry-check.mts   # mockups/ を serve した状態で
```

## 検証内容

### 幾何検証(DOM bounding box)

全 4 stage で PASS。composite / review は head 23 行 / track 23 行の
1:1 対応を維持。bar は所有 row 内に中央配置の契約を保持。

### 独立画像レビュー経路の状況

- `visual-review.sh`(headless Claude Code): 認証期限切れで全 shot `unverified`
- `agent review`(agy): Gemini / Claude-GPT bucket とも残量 0(2026-12-03/04 reset)
- `codex exec`: r10 の 11 枚をレビュー済み。途中で usage limit に到達
  (2026-12-01 00:42 reset)し、r11 の codex 再レビューは未実施

quota・認証を制作停止理由にしない方針に従い、codex が挙げた指摘は
**すべて DOM 実測で裏取り**し、実在する defect のみ修正した。
画像そのものの再目視は reviewer quota 回復後の課題として残す。

### 指摘への対応(実測済み)

| 指摘 | 判定 | 対応 |
| --- | --- | --- |
| context menu が statusbar の readout を隠す | confirmed | openMenu の clamp を statusbar 上端に変更。実測 menuBottom 870 < statusTop 878 |
| graph の軸タイトルが先頭値目盛と重なる | confirmed | `.graph` 上マージン 16→34px。実測 axisBottom 612 < topLabelTop 616 |
| waveform の時間目盛が trace と重なる | confirmed | `.scope-time span` に bg を付与(IRE 目盛と同じ手法) |
| Output Module 見出しが divider に接する | confirmed | s-head padding を `var(--space-2)` に揃え、headX=1308 で `.li` と一致 |
| 補助テキストの低コントラスト(index 含む) | confirmed | `--ink-tertiary` を #86898f へ(約 5:1) |
| Parent value が語中で切れる | confirmed → #80 で ellipsis 化済み | 今回 scrollW>clientW だが text-overflow:ellipsis で末尾省略表示 |
| viewer 選択枠が eyebrow を横切る | confirmed → #80 で bbox 拡大済み | eyebrow right=737 < selRight=780 を実測確認 |
| keyframe marker が property 行の 1 つ下 | **意図的構造** | 要求差分の「対応するキーフレーム行」に従う prop/kf 行ペア。head/track で同一 y を維持 |
| timeline 最下行が statusbar で切れる | **正常** | `.tl-rows` は scroll 可能(scrollH 748 > clientH 264)。一覧 UI の通常表示 |
| Gaussian Blur 行が Timeline header に切れる | **再現せず** | 実測で下に 15px の余白。レビュアーの誤検出または修正前画像 |

## 残課題

- r11 画像自体の独立レビューは未実施(quota)。DOM 実測による defect
  解消確認までが本ラウンドの検証範囲
- Parent value は依然 ellipsis で末尾が省略される(値域の情報は
  tooltip/選択時の編集で担保する設計)
- comp 作品の「映像としての成立」は未検証(実機映像との比較が必要)
- 人間受入は未実施。実装完了・統合完了・視覚品質の成立を区別する
