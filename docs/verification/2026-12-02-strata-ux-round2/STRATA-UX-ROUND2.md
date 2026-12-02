# STRATA 実画面 UX 再構成 round 2 — §1.15 受入証跡(構成再設計)

結論: round 1(`482abc0`、証跡 `docs/verification/2026-12-02-strata-ux/`)の着地後、独立視覚レビューが §1.15 の「代表 Composite で品質を成立させる」を未達と判定した。round 2 では現行レイアウトを前提にせず、実物の構成案を variant として実レンダリングし、代表 Composite で勝者を決めて current へ採用、他 stage と catalog へ展開した。

対象 SHA: branch `347` の HEAD commit(本書を含む。mockup・証跡は同一 working tree で撮影・検証した。PR #363 の head を正とする)。比較の「before」は `release-0-1-0` HEAD `95b0341` を別 worktree で serve して同一条件で撮影した。

## 構成案の比較(実レンダリング)

`?variant=focus` / `?variant=rails` を新設し、chrome 寸法・timeline 高さ・行高・icon 描画を variant css に閉じ込めて比較した。`focus` = chrome を一段薄く(menubar 26px / toolbar 32px)timeline へ縦を再配分し、行高を種別ごとに引き締め(graphic 30px / sub 17px / bar 24px)、ops icon を 13px・stroke 2 に強化。`rails` = timeline を中央列内へ置く配置案。`css/variants/focus.css`・`rails.css` に再現差分として残す。

採用は **focus 構成**。ブラインド比較(左右を伏せた JSON 評価)で B(focus 系)が勝ち、根拠は上段/下段の縦配分(約 55/45)と全 13 行の視認性。`rails` は panel 分割の規約を崩すため不採用とし、variant として保存する。

## 採用内容(current への反映)

- `body.variant-current` に focus の寸法値を採用(ui.css 末尾「workspace composition」節): menubar 26px / toolbar 32px、timeline は composite 364px・graph 340px、graphic 行 30px / sub 行 17px / bar 24px、audio・video 行も同率で圧縮
- ops icon: cell 16px を維持し描画を 13px に、`icons.svg` の stroke を 1.5→2 に強化(細線つぶれの解消)
- EC の prop value 列を `minmax(108px, 1.2fr)` に伸縮可能化、statusbar を 2xs、`h-s` 行の layer 名を 2xs
- `?tlopen=1` で timeline group を展開した状態を URL 再現可能にし、13 行 fixture の展開状態でも密度を評価可能にした
- catalog(system.html)を app の current と同一 chrome 規約へ揃え(`variant-current` 付与)、viewer 状態標本 5 件の縦積みを 1 標本内の横並び比較へ再構成、timeline 標本に `tl-wide` を付与、複合標本の固定幅による空白を解消

## 撮影条件

- viewport 1600×900、deviceScaleFactor 1、lossless WebP。`playwright screenshot --channel chrome` + `cwebp -lossless`
- before: `95b0341` の worktree、after: branch `347` の working tree。同一 port 条件・同一 URL
- stage: composite / animate / finish / review。操作状態: `?tlopen=1`(timeline 展開)、`?solo=Text — Title`、`?ctx=layer`

## 比較 WebP(左=before `95b0341`、右=after)

| 状態 | WebP |
| --- | --- |
| composite | [before-vs-after-app-composite](before-vs-after-app-composite.webp) |
| composite + timeline 展開 | [before-vs-after-app-composite-open](before-vs-after-app-composite-open.webp) |
| composite solo | [before-vs-after-app-composite-solo](before-vs-after-app-composite-solo.webp) |
| layer context menu | [before-vs-after-app-composite-ctx-layer](before-vs-after-app-composite-ctx-layer.webp) |
| animate(graph) | [before-vs-after-app-animate](before-vs-after-app-animate.webp) |
| finish | [before-vs-after-app-finish](before-vs-after-app-finish.webp) |
| review | [before-vs-after-app-review](before-vs-after-app-review.webp) |
| catalog 全体 | [before-vs-after-system-full](before-vs-after-system-full.webp) |

## after の代表画面

- [app-composite](app-composite.webp) / [app-composite-open](app-composite-open.webp)(timeline 展開)/ [app-composite-solo](app-composite-solo.webp)/ [app-composite-ctx-layer](app-composite-ctx-layer.webp)
- [app-animate](app-animate.webp)/ [app-finish](app-finish.webp)/ [app-review](app-review.webp)
- [system](system.webp)/ [system-full](system-full.webp)— catalog(実画面と同一の ui-kit.js 描画経路)

## 実測値(composite、1600×900)

| 領域 | before `95b0341` | after |
| --- | --- | --- |
| menubar / toolbar | 28px / 36px | 26px / 32px |
| timeline 高さ | 288px | 364px(+76) |
| viewer 高さ | 465px | 約 427px |
| timeline head/track 行 | 13/13 | 13/13 |
| Project panel body overflow | 19px | 57px |
| EC panel body overflow | 32px | 70px |

上段 panel は timeline への再配分で可視高が約 60px 減り、Project/EC の末尾は scroll 領域へ移った。両 panel は scroll 可能で、内容自体は不変(overflow は scrollHeight−clientHeight の差)。この配分は「13 行 fixture の視認」とのトレードオフとして意図的に選んだ。

## 契約検証

対象 working tree(branch `347`)で実行。

- `mise run check`(vendored skills contract): **PASS**
- `bun run check:geometry`: **PASS**
  - composite / review: 13 head / 13 track の 1:1 対応、rulerMajors 5、propValueX 一致
  - animate: graph facts 成立、finish: rulerMajors 0(尺なし面)を期待どおり確認
- variant regression: `focus` / `rails` は `variant-current` の DOM・部品規約を共有し、寸法差分のみ variant css に閉じる。`baseline` 等の既存 variant の構造契約は不変

## 残課題・未実施

- 上段 panel の scroll 増分(Project +38px・EC +38px の隠れ量増)は許容判断。さらなる圧縮が必要なら panel 側の情報密度を別 WU で扱う
- Solo feedback(#359)・Finish scope/queue(#360)・Review 固有価値(#361)は round 1 から継続して open
- 外部レビュアー(quota 制約で claude/agy とも停止)は未実施。構成比較は DOM 実測 + ブラインド JSON 評価 + 同一条件画像で代替し、レビュアー verdict を品質の根拠にしていない
- `release-0-1-0` → `main` のマージと正式リリースは明示承認待ち
