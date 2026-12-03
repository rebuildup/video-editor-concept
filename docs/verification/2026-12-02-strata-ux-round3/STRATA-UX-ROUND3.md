# STRATA 実画面 UX 再構成 round 3 — §1.15 受入証跡(構成思想の比較と一体改善)

結論: round 2 の独立視覚レビューが「focus は高さ再配分に留まり構成思想が独立していない」「rails を panel 規約だけで棄却しない(§1.13 は契約改訂を許容)」「3 領域同時作業の質が未評価」と判定した。round 3 では構造の異なる 3 構成案を同一条件で実レンダリング比較し、DOM 実測で rails 構成を採用。chrome 階層・timeline 操作列・Inspector 値ウェル・layer bar・catalog 標本を一体で改善した。

対象 SHA: branch `347` の HEAD commit(本書を含む。mockup・証跡は同一 working tree で撮影・検証した。PR #363 の head を正とする)。比較の「before」は `a539380`(round 2 採用時点 = focus 構成)を別 worktree で serve して同一 URL 条件で撮影した。

> 追記(2026-12-03): 本書の残課題にあった長尺 comp・高密度 keyframe の時間軸評価は、最終候補の `2026-12-02-strata-final/STRATA-FINAL.md` 追記検証で実施済み。結果は「mockup が時間軸 zoom を持たないことに起因する制約」であり、rails 構成の回帰ではない。

> 訂正(round 4): `before-vs-after-app-review.webp` は before が折りたたみ・after が Title 展開済みという UI 状態の不一致を含む。原因は `stageWorkbenchReview` が current で timeline を展開描画していたコード側の回帰であり、round 3 独立レビューの major 指摘として `2026-12-02-strata-ux-round4/` で解消した。review の正しい比較証跡は round 4 を参照。

## 構成案の比較(実レンダリング + DOM 実測)

候補は `?variant=focus`(round 2 採用の横配置: Project/EC が上段 455px、timeline が全幅下段)/ `?variant=rails`(Project/EC を stage 全高の side rail、viewer+timeline を中央 column)/ `?variant=deck`(上段 Project+広い viewer、下段 timeline+EC の計器帯)。全て 1600×900・同一 fixture・同一 UI 状態で撮影し、`measurements.json` に計測値を保存した。

| 領域(composite) | focus / before | rails / after | deck |
| --- | --- | --- | --- |
| Project panel | 280×455、overflow 57px | **240×820、overflow 0** | 280×455、overflow 57px |
| EC panel | 320×455、overflow 70px | **300×820、overflow 0** | 480×364、props 14 中 10 のみ可視・overflow 161px |
| viewer | 998×427 | 1058×427 | **1319×427** |
| timeline track 領域 | **1280px** | 738px | 799px |
| timeline panel 幅 | 1600px(全幅) | 1058px(中央 column) | 1119px |

採用は **rails 構成**。判定根拠は 3 領域同時作業の質:

- Project・EC が stage 全高を得て、fixture の全内容が scroll なしで可視になる(overflow 57/70px → 0)。focus/deck では Social_Cut・Gaussian Blur 等が通常状態で見えず scroll が必要だった
- 対価として track 領域は 1280px → 738px(4s comp で約 184px/s)。bar・label・keyframe diamond は判読可能で、行高モデル(30/42/54px)は round 2 の値を維持した
- finish/review stage は `a539380` 時点で既に同型の rail 構成を使っており、composite/animate をそれへ揃えた。stage 間で構成が揃う副次効果もある
- `deck` は viewer を最大化するが、EC が 480px でも 14 項目中 10 項目しか可視にならず、Project も 455px に留まるため 3 領域同時作業を損なう。不採用
- `rails` は current と同一 DOM・同一寸法を描画する(`rails.css` の 240/300 を current へそのまま採用)。旧配置の再現は `?variant=focus` が担う

## 採用内容(current への反映)

- 空間: `current` は workbench 系 stage builder(全高 side rail + 中央 column)を使う。`app.html` の stage 選択で `current` を `wbStages` に接続し、Project 240px / EC 300px と rail 内密度(pselect thumb 56×32・footage thumb 40×24・media 行 36px・panel-body 末尾余白 space-4)を `html[data-variant="current"]` スコープで適用 — 全て評価済みの rails 値であり、`?variant=rails` は current と同一描画になる。`?variant=focus` は round 2 構成の再現として baseStages のまま
- chrome 階層: toolbar を chrome 面(panel head/tab strip と同じ作業帯)、statusbar を panel 面(読み取り帯)へ移し、menubar(app 面)との 3 段差を明確化。3 帯が同じ app 面+strong border で並ぶ均一さを解消
- Timeline 操作列: ops を「レイヤー状態」(表示・solo・lock・shy)と「関係」(parent・matte)の 2 群に分け群間に hairline を追加(`ui-kit.js` の `tlLayerOps`)。parent/matte は対象を持たない layer で `na` class により沈め、「off」と「適用外」を区別
- Inspector: keyed の値 well を accent 7% で染め、`.p-value` の字級を 2xs→xs に上げた。`pv-read` は従来どおり枠なし
- Layer bar: 分類色 tint を 26%→36%(selected 42%→50%)に上げ、下地を panel-raised から canvas と同じ sunken へ変更
- Catalog: appframe 標本を採用構成と同じ DOM(project rail | center[tabstrip+viewer+timeline] | EC rail)へ再構成し、EC head を tabstrip から panel-head へ更新(実画面の `effectHead` と同じ)。標本高を 780→740px に縮めて rail 下部の空白を抑え、Masks section を collapsed 状態で示して状態比較を補強

## 撮影条件

- viewport 1600×900、deviceScaleFactor 1。`playwright`(Chrome channel)で PNG 撮影し Pillow で lossless WebP 化
- before: `a539380` の worktree(port 8473)、after: branch `347` の working tree(port 8472)。全状態で同一 URL 条件
- 状態: composite / `?tlopen=1`(timeline 展開)/ `?solo=Text — Title` / `?ctx=layer`(layer context menu)/ `?stage=animate|finish|review` / `system.html`(viewport・fullPage)
- 候補比較: after に対し `?variant=focus|rails|deck` を同一 7 状態で撮影(`cand-*.webp`)

## 比較 WebP(左=before `a539380`、右=after)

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

round 2 の指摘「before/after で UI 状態が不一致」を解消するため、全比較は同一 URL パラメータで撮影した(before も `?tlopen=1` / `?solo=` / `?ctx=layer` を同じ意味で解釈する)。

## after の代表画面

- [composite](composite.webp)/ [composite-open](composite-open.webp)/ [composite-solo](composite-solo.webp)/ [composite-ctx-layer](composite-ctx-layer.webp)
- [animate](animate.webp)/ [finish](finish.webp)/ [review](review.webp)
- [system](system.webp)/ [system-full](system-full.webp)

## 候補比較画像と評価記録

- focus: [cand-focus-composite](cand-focus-composite.webp) ほか同 7 状態(`cand-focus-*.webp`)
- rails: [cand-rails-composite](cand-rails-composite.webp) ほか同 7 状態(`cand-rails-*.webp`)。after と同一描画
- deck: [cand-deck-composite](cand-deck-composite.webp) ほか同 7 状態(`cand-deck-*.webp`)
- DOM 実測値: [measurements.json](measurements.json)(全 35 条件の panel 寸法・overflow・可視行数)

## viewport 内の実際の可視範囲(composite、正確な記述)

round 2 の「全 13 行視認」の記述は保存画像と一致しなかったため、今回は DOM 実測で報告する。

- 通常状態(`app.html`): layer 行 13 のうち **9 行が timeline viewport(286px)と交差**。内訳は Grade〜Titles_Seq の graphic 8 行(各 30px)と、下端で部分表示される hero_001 video 行(54px 中約 46px)。broll_042・Warm Grade・VO_take3・ambient_loop の 4 行は scroll 領域にあり通常状態では見えない。`.tl-head` の scrollHeight 462px / clientHeight 286px(隠れ 176px)
- 展開状態(`?tlopen=1`): group 展開で layer 行の交差は **5 行**(Grade〜Lower Third)に減り、prop/keyframe sub 行を含め scroll が必要。これは before/after で同一(行高モデル不変)であり、構成変更による退行ではない
- before/after で timeline の行高・行数・scroll 量は完全に同一。変わったのは track 領域の横幅(1280→738px)と side rail の縦配分のみ

## 実測値(composite、1600×900)

| 領域 | before `a539380` | after |
| --- | --- | --- |
| menubar / toolbar | 26px / 32px | 26px / 32px |
| Project panel | 280×455、overflow 57px | 240×820、overflow 0 |
| EC panel | 320×455、overflow 70px | 300×820、overflow 0 |
| viewer | 998×427 | 1058×427 |
| timeline | 全幅 1600px、track 1280px | 中央 column 1058px、track 738px |
| layer 行の viewport 交差 | 9/13(8 全行+hero_001 部分) | 9/13(同一) |

## 契約検証

対象 working tree(branch `347`)で実行。

- `mise run check`(vendored skills contract): **PASS**
- `bun run check:geometry`: **PASS**
  - composite: 13 head / 13 track の 1:1 対応、rulerMajors 5、propValueX 一致
  - animate: graph facts 成立、finish: rulerMajors 0、review: 27 head / 27 track
- 構成変更は `body.variant-current` / `html[data-variant="current"]` スコープに限定し、baseline 等の既存 variant の構造契約は不変。`focus`/`deck` は再現差分として `css/variants/` に残る

## 残課題・未実施

- track 領域 738px(約 184px/s)での長尺 comp・高密度 keyframe の判読性は未検証。4s fixture では問題ないが、尺が伸びた場合の work area/navigator との併用は別途評価が要る
- animate stage の graph plot は 1360px → 818px に縮んだ(rails 構成で timeline/graph が中央 column に閉じるため)。4s comp で約 204px/s は編集可能な密度だが、曲線の微調整では before より操作余裕が減る。stage 別構成(graph を全幅下段へ逃がす案)は本ラウンドの比較対象に含めておらず、必要なら次ラウンドの候補とする
- Project/EC rail 下部には内容終了後の余白が残る(fixture 内容量に対し panel が高い)。内容を増やすか panel-foot を置くかは fixture 設計の判断であり、今回は空間構成の採用を優先した
- Solo feedback(#359)・Finish scope/queue(#360)・Review 固有価値(#361)は継続して open
- 外部レビュアー(quota 制約)は未実施。構成比較は DOM 実測 + 同一条件画像で代替し、レビュアー verdict を品質の根拠にしていない
- `release-0-1-0` → `main` のマージと正式リリースは明示承認待ち
