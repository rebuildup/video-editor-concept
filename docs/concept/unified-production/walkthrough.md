# D06 統合シナリオ — NOVA 操作列を workspace 構成操作としてなぞる

[scenario.md](scenario.md) の O1〜O12 を、ADR-0010 の構成モデル(文脈タブ / pane / project navigation / detached window)と [workspace-ops.md](workspace-ops.md) の操作語彙で実際になぞり、既定構成の妥当性と残る未決を検証する記録。mockup は `mockups/unified-ops.html`(D05 の合成状態)を基準に、各操作で必要になる構成の差分を記述する。

## 構成状態の表記

`tabs:` 開いている文脈(対象×投影)、`panes:` dock 配置、`nav:` project navigation の状態、`float:` detached window。時刻は全て shared time `0:00:38:12` を基準にした例示であり、固定値の正本ではない。

## 操作ごとの構成

| # | 必要な文脈と配置 | 構成操作 | unified-ops.html との対応 |
| --- | --- | --- | --- |
| O1 rough cut | `Master_90s seq` のみ。navigator 不要 | open(seq) | `?only=seq` で縮退状態を実装: dock は seq pane のみ、他の開いている文脈は tab に残る(dock ≠ open の区別) |
| O2 comp 化 | seq 編集中に `Hero_Title_12s cmp` を **expand beside** で隣に開く。戻りは tab 切替 | open + expand beside | 現在の 2 pane(seq+comp)がこの状態 |
| O3 親子+matte | comp pane 内で完結。layer stack と viewer が同一 pane に同居 | 追加操作なし | comp pane の viewer+layerstack が該当 |
| O4 変数 bind | `Brand vars value` を tab で開き、inspector の Fill/Content と往復。comp は開いたまま | open(value) | tabs の `Brand vars` が該当。`?view=vars` で値投影の最小形を実装済み |
| O5 mode 伝播確認 | JP→EN 切替後、Master と 3 cutdown を順に確認。**navigate で対象を切替えつつ tab を開き直す**より、comp tab を順に active 化する方が速い | navigate + tab active | explorer の COMPOSITIONS 群 + tabs の並びが該当 |
| O6 nest trim | seq pane(親時刻)と comp pane(nest 内時刻)を**同時に見続ける**必要がある → expand beside が必須条件。`?trim=4` で comp local が `0:04:12→0:04:16` に進み nest clip に `trim +4f` badge、master frame は `924/2160` 不変(F1 の時間変換を表示として再現) | expand beside 維持 | 2 pane 構成の存在理由そのもの。`?trim=4` capture で前後状態を確認 |
| O7 instance override | LowerThird を nest した 2 箇所を seq timeline で選び分け、inspector で差分表示。V2 lane に 2 つの `LowerThird_Brand` instance(50–54s / 76–80s)を置き、後者に `accent≠` override badge。vars 投影の overrides 行(`1 instance · LowerThird @seq 0:52`)と対応 | open(seq)+inspector | minitl V2 lane の 2 instance + override badge が該当。選択は Hero_Title instance に維持 |
| O8 audio routing | `A1 chain signal` を tab で開き routing/automation を確認。`?view=sig` で信号投影(node chain + automation lane)の最小形を実装済み | open(signal) | tabs の `A1 chain` + `?view=sig` が該当 |
| O9 拍グリッド | seq pane の timeline に拍表示を重ねる。別 pane 不要。`?beat=1` で 120BPM・4/4 の beat/bar グリッドを A1 lane 上に表示(beat 0.5s=0.556%、bar 2s=2.222% を tempo fixture から導出) | pane 内表現 | minitl の beatgrid overlay が該当。`?beat=1` capture で確認 |
| O10 cutdown 派生 | **navigate が必須**: explorer で Master_90s → in/out 指定 → Cutdown_15s_916 を open。縦長 deliverable は aspect の違う viewer が欲しい → comp/seq viewer の aspect は対象依存。`?cut=916` で cutdown を開いた状態を実装: 9:16 viewer(実測 aspect 0.564)・独自 timebase(`0:00:08:00`/`frame 192/360`)・tab/explorer の対象切替を同時に表示 | navigate + open | `?cut=916` capture で aspect・timebase・対象切替を確認 |
| O11 4K 同時編集 | Viewer+Timeline+Graph+Mixer+Variables の同時表示要求。構成モデルでは「同時に見たい投影を tab+pane で並べる」が答え。`?panes=o11` で 7 cell(seq viewer/timeline/mixer・comp viewer/signal・inspector/variables)の密度検証状態を実装。4K/1080p とも overflow 無しで全投影が同居できることを確認 | expand beside ×N + detach | `?panes=o11` capture で密度を実測。各投影は簡略形であり完全な編集面ではない |
| O12 書き出し | mode 切替は topbar、出力は project 単位の操作。workspace 構成への影響なし | mode switch + 出力 dialog(未実装) | mode-switch JP/EN が該当 |

## 構成モデルの検証結果

- **expand beside は O2/O6 で必須、O11 で拡張的に使う**。D03 の 3 案比較で「split(seq/comp)を既定寄りに」という暫定判断と一致し、操作列からも裏付けられた
- **navigate は O5/O10 で必須**。頻度は低いが「対象を切り替える」操作は explorer 検索+階層で足り、pin/tree 常駐は不要という workspace-ops.md の判断を支持する
- **detach は O11/O12 の参照確認用途が主**。共有 time/selection を維持する float-win の表現で要件(UP-08/09、F7)を満たす構造になっている
- **tab は「対象×投影」の単位**として O4/O8 のような短時間参照に適する。開きすぎた場合の overflow は未決のまま

## D03-02/03 指摘への対応状況

- **D03-03(時刻・frame・位置の手書き不一致)**: `unified-ops.html` では共有 fixture `FX = { seconds: 38.5, fps: 24, duration: 90 }` を正本とし、timecode・frame 番号・playhead 位置・ruler tick・clip の left/width を `data-sec`/`data-span`/`data-fx` 属性から JS で導出する。実測で `0:00:38:12` / `frame 924/2160` / playhead `42.78%` / Hero_Title span `37.78–51.11%` が全て fixture と一致することを確認した。**`unified.html`(D03 artifact)は手書き値のまま残る** — 比較記録として保存するため改変せず、採用方向の mockup である unified-ops.html 側で是正した
- **D03-02(手書き markup ≠ 共有 state の実証)**: 部分的に対応。時刻・frame・clip 位置は fixture 導出になり、`?mode=en` で変数 mode の JP→EN 伝播(tagline/cta が comp viewer・vars 投影・EndCard detached window の 4 surface で同時に切替わる)、`?trim=4` で nest trim の comp local 変化(`0:04:12→0:04:16`、master frame 不変)、`?beat=1` で拍/小節グリッドの表示を前後状態として capture した。選択状態は shared selection が comp viewer の強調・layer stack の選択行・inspector・status で一致する。既定は `TitleRig.position`(null marker + TitleRig row + TitleRig inspector)で、`?sel=text2` で子 `tagline · text2` へ移す前後状態を capture した(seq pane は nest instance の局所選択として区別して表示。初期状態で viewer 強調枠と layer 選択が tagline/text2 にずれていた不整合は修正済み)。ただし選択の操作的遷移(実際の click/drag での更新)と、これらの値が実際の編集操作でどう更新されるかの実行証明は依然として静的 mockup の限界内。walkthrough の対応表は「必要な構成」と fixture 導出の表示一致に留める
- **D03-04(説明的 chrome の再発)**: status bar の操作凡例・explorer の注釈文・kind chip の色付き枠を撤去し、kind chip は neutral 表現に変更した。`.vcomp` の解像度/fps 表示と `.where` の投影情報は製品 UI の状態表示として残す

## 残る未決・次の検証

- ~~value/signal 投影の pane 形態~~ → `unified-ops.html?view=vars|sig` で最小形を実装し、4K/1080p で capture 済み。値編集・node 編集の操作性は静的 mockup の範囲外
- ~~pane 数の上限と縮退~~ → `?panes=o11` で Master/comp viewer・timeline・signal graph・mixer・variables・inspector の 7 投影が 4K/1080p で overflow 無しに同居することを確認。残る未決は「簡略投影ではなく完全な編集面を同時に開いた時の操作密度」であり、実装 spec で検証する
- ~~文脈タブの overflow~~ → `unified-ops.html` で tab が収まらない時(1080p 実測 scrollW 1146 > clientW)に `⋯` affordance を表示する縮退を実装。menu の中身(overflow tab の一覧・選択)は未設計のまま
- **graph/mixer 投影の有無**: UP-10 の FC 対応表に従い、Graph(signal flow)と Mixer(channel)は独立 module として後続 spec へ送るのが妥当か。`?view=sig` の node chain は mixer ではなく signal routing の最小表現であり、FC-07 以降の本実装ではない
- **書き出し面**: O12 の出力バリエーション(mode×解像度×対象)を示す UI は本構成モデルの範囲外。別 surface として設計が必要
- **owner 受入(SA-05)**: 価値と視覚方向の受入は所有者判断。visual-review は claude CLI 認証切れで UNVERIFIED のまま

## 証跡

- `mockups/unified-ops.html` — 合成状態の mockup(文脈タブ 7・pane 3・detached 1・navigator 展開)。`?view=vars|sig` で side 投影、`?mode=en`/`?trim=N`/`?beat=1` で共有状態の前後状態、`?nav=closed` で project navigation を閉じた構成(到達経路は topbar の `≡ Project` に残る)、`?only=seq` で seq 単独 dock の縮退構成、`?sel=text2` で shared selection を TitleRig→子 text2 へ移す前後状態、`?panes=o11` で O11 の複数投影同時編集の密度検証状態、`?cut=916` で cutdown deliverable(9:16・独自 timebase)を開いた状態を切替
- `docs/verification/2026-12-11-unified-production/d05/` — 既定構成の 4K/1440p/1080p capture + manifest(overflow 無し)
- `docs/verification/2026-12-11-unified-production/d06/` — vars/sig 投影の 4K/1080p capture + manifest(overflow 無し、投影切替を DOM で確認)、`manifest-mode.json` + `ops-mode-en*`/`ops-mode-en-vars*`(O5 の JP→EN 伝播の前後状態)、`manifest-trim.json` + `ops-trim4*`/`ops-trim4-en*`(O6 nest trim の comp local 変化)、`manifest-beat.json` + `ops-beat*`/`ops-beat-trim4-en*`(O9 拍グリッド、他状態との合成も確認)、`manifest-taboverflow.json` + `ops-taboverflow-*`(文脈タブ overflow 時の ⋯ affordance)、`manifest-nav.json` + `ops-navclosed*`/`ops-navclosed-all*`(navigator を閉じた構成と他状態との合成)、`manifest-onlyseq.json` + `ops-onlyseq*`/`ops-onlyseq-beat*`(seq 単独 dock の縮退構成)、`manifest-sel.json` + `ops-sel-rig*`/`ops-sel-text2*`/`ops-sel-text2-en*`(shared selection の TitleRig→text2 前後状態)、`manifest-o11.json` + `ops-o11*`/`ops-o11-all*`(O11 複数投影同時編集の密度検証)、`manifest-cut.json` + `ops-cut916*`(O10 cutdown の 9:16 viewer・独自 timebase・対象切替)
- D03 証跡 `docs/verification/2026-12-11-unified-production/d03/` — 3 配置例の比較画像(配置例として保持)
