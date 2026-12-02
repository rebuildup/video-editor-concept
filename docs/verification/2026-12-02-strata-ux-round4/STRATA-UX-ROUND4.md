# STRATA 実画面 UX 再構成 round 4 — round 3 レビュー指摘の解消と残課題(#359–#361)

結論: round 3 独立視覚レビューが条件とした Review 画面の回帰を解消した。残課題として分離されていた #359(Solo feedback・ops 列)・#360(Finish scope/queue)・#361(Review 固有価値・graph dead space)も同一 working tree で実装済み。rails 構成の採用判断は変更していない。

対象 SHA: branch `347` の HEAD commit(本書を含む。mockup・証跡は同一 working tree で撮影・検証した。PR #363 の head を正とする)。比較の「before」は PR #363 の round 3 時点 HEAD `15eedfc` を別 worktree で serve して同一 URL 条件で撮影した。

> 追記(2026-12-03): 本書の残課題にあった長尺・高密度状態での時間軸評価と、収録 MP4 の内容検証は、最終候補の `2026-12-02-strata-final/STRATA-FINAL.md` 追記検証で実施済み。

## Review 回帰の解消(major 指摘)

round 3 で `stageWorkbenchReview` が `tlCore(false)` を呼び、current で Title のプロパティが展開されたまま描画されていた。確認用の既定状態は折りたたみであり、`stageReview` と同じ `tlCore(false, CURRENT_V2)` に揃えた。`?tlopen=1` は review stage では解釈しない — review の timeline は「確認対象を欠落なく見せる」固定状態であり、展開操作は composite/animate の編集面が担う。

行モデル側の不整合も併せて直した。`tlBuildRows` は collapsed 時に group/prop 行を出さないが、layer bar の keyframe 集約が「展開中の prop が keyframe を持つか」で判定していたため、折りたたみ状態では Title の keyframe がどこにも表示されなかった。行モデルに `groupsOpen`(実際に prop 行が出ているか)を持たせ、折りたたみ時は layer 自身の `kf` が無くても配下 prop の keyframe 時刻を bar に集約する(`tlBarKeyframes`)。これで「折りたたんでも keyframe の存在が失われない」契約になり、#359 の「Title の keyframe summary が Layers bar に反映されない」指摘も同時に解消する。

DOM 実測(review、1600×900): prop 行 20 → 0、group 行 8 → 0 で折りたたみに復帰。composite 既定状態でも bar の keyframe diamond が 9 → 17 個に増え、Title の keyframe が可視化された。

## #359 — Solo feedback と timeline ops 列

- Timeline panel head に solo ボタンを追加(`SIGNAL_IA` 系 variant)。押すと選択 layer を solo/解除し、`?solo=<layer>` の URL 状態と一致する。行内の solo アイコンもクリックでその行を solo でき、同じ行の再押下で解除する
- solo 中は対象外の layer とその子行を `solo-muted` で減光し、対象行に accent の左 bar(`soloed`)を付ける。viewer が solo 層だけを映す事実と timeline の見え方を一致させた。実測: solo 状態で muted 24 行(12 layer × head/track)、soloed 2 行
- ops 列の判読性として、ruler の timeline corner に `Switches` / `Transform` の列見出しを追加し、アイコン群の右端に揃えた
- `Vignette`/`Mask_Path` の bar label は `dim` の減光から外して可読を確保。context menu の disabled 項目は `ink-disabled` から `ink-tertiary` + 低 opacity へ変え、項目名が読めるコントラストにした

## #360 — Finish の scope 描画と render queue

- `RGB Parade` を 3 列並列へ修正した。従来は R/G/B を同一 X 軸に重ねた実質 overlay だったが、各信号を独立した 0–100 IRE の列として横に並べ、列境界を強めの線で示す。catalog 標本(`comp-art.js`)と app の scope panel が同じ生成関数を共有する
- `Vectorscope` の graticule を実務仕様へ寄せた。外周・50% リング・中心 crosshair に加え、R/Mg/B/Cy/G/Yl のターゲット位置へ色付き box とラベルを置いた
- Render Queue は `Rendering 65%` の job を選択状態にし、`Render`/`Add` を `Pause`/`Cancel` へ切替。`OUTPUT MODULE` の head に対象 job 名(`Social_Cut`)を表示して選択行との対応を明示し、queue と module の間を spacer で詰めて余白を解消。進捗バーは 4px にして視認性を上げた

## #361 — Review 固有 UI と graph dead space

- Review 右パネルの `INFO`/`PROJECT ITEM`(左カラム・statusbar と重複)をやめ、Review 固有の `Markers`(marker 一覧を seek 操作にする)と `Work Area`(In/Out/Duration)に再構成した。コメント管理・承認 workflow 等の新機能は追加していない(freeze 維持)
- Graph Editor 左側の dead space を channel 一覧(`.g-channels`)に変え、分類色 dot・prop 名・現在値を並べて対象切替の操作面にした。旧 `GPROPS` の簡易一覧は current 以外の variant で維持
- 略語の可読化: `Props` → `Properties`、`Auto-Z` → `Auto-Zoom`、`IODS` → `Timing`(statusbar の `IODS Off` も `Timing Off` に統一)
- `Spec` の codec ellipsis は 300px 列の意図した省略として維持し、全文は `title` 属性で保持する判断とした

## 撮影条件

- viewport 1600×900、deviceScaleFactor 1。`playwright`(Chrome channel)で PNG 撮影し `cwebp -lossless` で WebP 化
- before: `15eedfc` の worktree(port 8475)、after: branch `347` の working tree(port 8474)。全状態で同一 URL 条件
- 状態: `?stage=composite` / `?stage=composite&solo=Text — Title` / `?stage=composite&tlopen=1` / `?stage=animate` / `?stage=finish` / `?stage=review` / `system.html`(viewport・fullPage)

## 比較 WebP(上=before `15eedfc`、下=after)

| 状態 | WebP |
| --- | --- |
| composite(既定・折りたたみ) | [before-vs-after-app-composite](before-vs-after-app-composite.webp) |
| composite solo | [before-vs-after-app-composite-solo](before-vs-after-app-composite-solo.webp) |
| composite + timeline 展開 | [before-vs-after-app-composite-open](before-vs-after-app-composite-open.webp) |
| animate(graph) | [before-vs-after-app-animate](before-vs-after-app-animate.webp) |
| finish | [before-vs-after-app-finish](before-vs-after-app-finish.webp) |
| review | [before-vs-after-app-review](before-vs-after-app-review.webp) |

## after の代表画面

- [composite](composite.webp)/ [composite-solo](composite-solo.webp)/ [composite-open](composite-open.webp)
- [animate](animate.webp)/ [finish](finish.webp)/ [review](review.webp)
- [system](system.webp)/ [system-full](system-full.webp)

## round 3 証跡との関係

round 3 の `before-vs-after-app-review.webp` は、before(`a539380`)が折りたたみ・after(`15eedfc`)が展開という UI 状態の不一致を含んでいた。これはコード側の回帰であり、証跡の撮影ミスではない。本ラウンドの review 比較は before=`15eedfc`(回帰状態)・after=修正後で撮っており、折りたたみ復帰と右パネル再構成の差分だけを示す。構成比較(rails 採用)の証跡は round 3 の `measurements.json` と `cand-*.webp` がそのまま有効。

## 契約検証

対象 working tree(branch `347`)で実行。

- `mise run check`(vendored skills contract): **PASS**
- `bun run check:geometry`: **PASS**
  - composite / review: 13 head / 13 track の 1:1 対応、prop 行 0(折りたたみ契約)
  - before review は prop 20 / group 8 を含み、回帰状態であることを DOM でも確認

## 残課題・未実施

- rails 構成による track 領域 738px(約 184px/s)・graph plot 818px(約 204px/s)の縮小は round 3 から継続する評価項目。短尺 fixture では問題ないが、長尺・高密度 keyframe 状態での操作領域の妥当性は既存 fixture の範囲で別途比較が要る。Composite と Animate に同一構成を強制するかは本ラウンドの対象外
- Project の縦 overflow 0 は横方向 metadata の省略を意味しない。選択素材の詳細行の省略は #361 の metadata 見直しとして `title` 属性での保持に留め、列構成の再検討は行っていない
- 独立した視覚レビューは未実施。本書と WebP は修正内容の検証証跡であり、受入 verdict ではない
- `release-0-1-0` → `main` のマージと正式リリースは明示承認待ち
