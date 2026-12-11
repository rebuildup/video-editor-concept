# D06 統合シナリオ — NOVA 操作列を workspace 構成操作としてなぞる

[scenario.md](../scenario.md) の O1〜O12 を、ADR-0010 の構成モデル(文脈タブ / pane / project navigation / detached window)と [workspace-ops.md](../workspace-ops.md) の操作語彙で実際になぞり、既定構成の妥当性と残る未決を検証する記録。mockup は `mockups/unified-ops.html` を基準に、各操作で必要になる構成の差分を記述する。

> **U04 対応以降の mockup の形**: `unified-ops.html` は query param の固定 markup ではなく、単一 fixture store から全 surface(タブ・explorer・canvas pane・detached window・topbar・status)を再描画するレンダリング型 mockup である。open/dock/undock/close/solo/選択/変数 mode/値編集/trim/playhead/検索は実 click handler が共有 state を変更し、全投影へ即時伝播する。query param は再現可能な**初期状態**としてのみ残る(`?view=` `?mode=` `?trim=` `?beat=` `?nav=` `?only=` `?sel=` `?panes=` `?cut=`)。操作の実行証拠は `scripts/mockups/unified/d06/matrix/interact.mts` の click probe(17 項目 PASS、証跡 `d06/interact/`)に記録する。実編集 engine は非対象であり、ここで検証するのは「同じ fixture/state を読む複数の実寸投影が実操作で一貫して更新される」ことまでである。

## 構成状態の表記

`tabs:` 開いている文脈(対象×投影)、`panes:` dock 配置、`nav:` project navigation の状態、`float:` detached window。時刻は全て shared time `0:00:38:12` を基準にした例示であり、固定値の正本ではない。

## 操作ごとの構成

| # | 必要な文脈と配置 | 構成操作 | unified-ops.html との対応 |
| --- | --- | --- | --- |
| O1 rough cut | `Master_90s seq` のみ。navigator 不要 | open(seq) | 実 click で検証済み: explorer/tab から open→dock、`?only=seq` は dock≠open の縮退を初期状態として再現(dock される pane が 1 つでも open 対象は tab に残る) |
| O2 comp 化 | seq 編集中に `Hero_Title_12s cmp` を **expand beside** で隣に開く。戻りは tab 切替 | open + expand beside | 既定の 2 pane(seq+comp)がこの状態。tab の `+`/open で 3 つ目の pane を実際に追加できることを interact probe で確認(Cutdown_15s_161) |
| O3 親子+matte | comp pane 内で完結。layer stack と viewer が同一 pane に同居 | 追加操作なし | comp pane の viewer+layerstack が該当。layer stack click → shared selection(text2)が viewer 強調・inspector・status に同時伝播することを probe で確認 |
| O4 変数 bind | `Brand vars value` を tab で開き、inspector の Fill/Content と往復。comp は開いたまま | open(value) | `Brand vars` tab を click で dock すると値投影(vars 行・overrides・mode 切替)が開く。definition 値の編集(`tagline` の値変更)が comp viewer の表示へ即時伝播することを probe で確認 |
| O5 mode 伝播確認 | JP→EN 切替後、Master と 3 cutdown を順に確認 | navigate + tab active | vars 投影の JP/EN mode 切替を click で行い、comp viewer の tagline・detached EndCard の表示が同時に `Sound, made visible.` へ変わることを probe で確認。`?mode=en` は同じ状態の初期値再現 |
| O6 nest trim | seq pane(親時刻)と comp pane(nest 内時刻)を**同時に見続ける**必要がある → expand beside が必須条件 | expand beside 維持 | comp pane の `+4f` trim 操作を click すると comp local が `0:04:12→0:04:16` に進み、seq 側の master frame は不変のまま — 両 pane が同じ shared state を読んでいることを probe で確認 |
| O7 instance override | LowerThird を nest した 2 箇所を seq timeline で選び分け、inspector で差分表示 | open(seq)+inspector | fixture の V2 lane に `lt-1`/`lt-2` の stable instance ID を持つ 2 instance(50–54s / 76–80s)を置き、`lt-2` のみ `accent` override を持つ。timeline clip を click すると inspector が `LowerThird_Brand · lt-2` と override 詳細を表示し、`lt-1` では override 詳細が出ない負例も probe で確認。vars 投影の overrides 行・badge は同じ fixture から導出され、`@seq 0:52` 表記と badge の矛盾は解消 |
| O8 audio routing | `A1 chain signal` を tab で開き routing/automation を確認 | open(signal) | `A1 chain` tab の dock で信号投影(node chain + automation lane)が開く。`?view=sig` は同じ投影の初期状態 |
| O9 拍グリッド | seq pane の timeline に拍表示を重ねる。別 pane 不要 | pane 内表現 | minitl の beatgrid overlay が該当。`?beat=1` で 120BPM・4/4 の beat/bar グリッドを表示(初期状態) |
| O10 cutdown 派生 | **navigate が必須**: explorer で Master_90s → in/out 指定 → Cutdown_15s_916 を open | navigate + open | `?cut=916` で cutdown を開いた初期状態を再現: 9:16 viewer は実測 1053×1872(1080p で 446×792)の読める大きさ、独自 timebase(`0:00:08:00`/`frame 192/360`)、`derived Master_90s · in 0:34–0:49` の導出表示、15 秒分の実 timeline(4 clips/3 lanes)を持つ。explorer の検索で対象を絞り込めることも probe で確認 |
| O11 4K 同時編集 | Viewer+Timeline+Graph+Mixer+Variables の同時表示要求 | expand beside ×N + detach | `?panes=o11` で seq/comp/inspector/variables の 4 pane + detached window の密度検証状態。各投影は実寸だが簡略形であり、完全な編集面の同時操作密度は未検証(残る未決へ) |
| O12 書き出し | mode 切替は topbar、出力は project 単位の操作 | mode switch + 出力 dialog(未実装) | mode-switch JP/EN が該当 |

## 構成モデルの検証結果

- **expand beside は O2/O6 で必須、O11 で拡張的に使う**。D03 の 3 案比較で「split(seq/comp)を既定寄りに」という暫定判断と一致し、操作列からも裏付けられた
- **navigate は O5/O10 で必須**。頻度は低いが「対象を切り替える」操作は explorer 検索+階層で足り、pin/tree 常駐は不要という workspace-ops.md の判断を支持する
- **detach は O11/O12 の参照確認用途が主**。共有 time/selection を維持する float-win の表現で要件(UP-08/09、F7)を満たす構造になっている
- **tab は「対象×投影」の単位**として O4/O8 のような短時間参照に適する。開きすぎた場合の overflow は未決のまま

## U01〜U05 レビュー対応状況

- **U01(`?cut=916` の viewer が 2×4px の空白)**: 解消。cutdown 状態では対象の aspect(9:16)に合わせた viewer(4K で 1053×1872、1080p で 446×792)を割り当て、15 秒分の独自 timebase を持つ実 timeline(4 clips / 3 lanes / playhead / `0:00:08:00`/`frame 192/360`)を描画する。`derived Master_90s · in 0:34–0:49 · 1080×1920` の導出表示で親 sequence との関係も読める。`?cut=916` capture + interact probe(11 番)で確認
- **U02(override badge と vars 行の矛盾)**: 解消。V2 lane の 2 instance は fixture 上の stable ID(`lt-1`/`lt-2`)を持ち、badge(`lt-2 · accent≠`)・vars 投影の overrides 行・inspector の選択詳細は全て同じ fixture から導出される。`lt-2` 選択で override 詳細が出て `lt-1` では出ない負例を probe(3 番)で確認。`@seq 0:52` 表記は instance の sequence 上の位置を指す
- **U03(実寸の編集面)**: 部分的に解消。seq pane は minitl(lane header・clip・playhead・beatgrid・clip click→inspector)を持つ実寸面、comp pane は viewer+layer stack+inspector、cut916 は aspect 適合 viewer+独自 timeline を持つ。音声 lane・automation lane・変数横断編集も fixture として配置済み。**限界**: 各面は代表操作に耐える密度の簡略形であり、全パラメータ・全操作を持つ完全な編集面ではない(実編集 engine は非対象)。o11 の同時編集密度は引き続き残る未決
- **U04(query param 固定 markup のみ)**: 解消。mockup を単一 fixture store からのレンダリング型へ再構成し、open→dock・detach→float・dock 復帰・close・solo・選択移動・mode 切替・値編集・trim・playhead・検索が実 click で共有 state を変更し全投影へ伝播することを `scripts/mockups/unified/d06/matrix/interact.mts` の 17 項目 probe で検証(`d06/interact/`)。query param は再現可能な初期状態としてのみ残る
- **U05(案B確定の差し戻し)**: 対応済み。[ADR-0010](../../../adr/ADR-0010.md) の決定 1 を暫定へ修正し、[meaning-model.md](../meaning-model.md) で案A非断絶版と案B を F1〜F7 の具体例で再比較。役割語彙上限・frame master・edge 最小集合は確定前に固定しないと明記。意味モデル確定と SA-05 受入は保留

### D03 指摘への対応(継続記録)

- **D03-03(時刻・frame・位置の手書き不一致)**: `unified-ops.html` では共有 fixture を正本とし、timecode・frame 番号・playhead 位置・ruler tick・clip の left/width を `data-sec`/`data-span` 属性から JS で導出する。実測で `0:00:38:12` / `frame 924/2160` / playhead `42.78%` が全て fixture と一致。`unified.html`(D03 artifact)は手書き値のまま比較記録として保存
- **D03-04(説明的 chrome の再発)**: status bar の操作凡例・explorer の注釈文・kind chip の色付き枠を撤去し、kind chip は neutral 表現に変更。`.vcomp` の解像度/fps 表示と `.where` の投影情報は製品 UI の状態表示として残す

## 残る未決・次の検証

- **意味モデルの確定(U05)**: 案A 非断絶版と案B の F1〜F7 契約比較、最小契約の ADR 記録、B03b 回帰確認が必要。確定までは workspace 側の決定(対象・文脈・配置の分離)のみが accepted
- **完全な編集面の同時操作密度**: `?panes=o11` は実寸の簡略投影の同居を示すが、全パラメータを持つ編集面を同時に開いた時の操作密度は実装 spec で検証する
- **文脈タブ overflow menu の中身**: `⋯` affordance は実装済みだが、overflow tab の一覧・選択 UI は未設計
- **graph/mixer 投影の有無**: UP-10 の FC 対応表に従い、Graph(signal flow)と Mixer(channel)は独立 module として後続 spec へ送るのが妥当か。信号投影は routing の最小表現であり、FC-07 以降の本実装ではない
- **書き出し面**: O12 の出力バリエーション(mode×解像度×対象)を示す UI は本構成モデルの範囲外。別 surface として設計が必要
- **owner 受入(SA-05)**: 価値と視覚方向の受入は所有者判断。意味モデル確定と合わせて保留。visual-review は claude CLI 認証切れで UNVERIFIED のまま

## 証跡

- `mockups/unified-ops.html` — 単一 fixture store から描画するレンダリング型 mockup。実 click で open→dock・detach→float・close・solo・選択・mode 切替・値編集・trim・playhead・検索が共有 state を更新し全投影へ伝播する。query param(`?view=` `?mode=` `?trim=` `?beat=` `?nav=` `?only=` `?sel=` `?panes=` `?cut=`)は再現可能な初期状態
- `scripts/mockups/unified/d06/matrix/interact.mts` → `docs/verification/2026-12-11-unified-production/d06/interact/` — click probe の 17 項目 PASS 記録と各段階の screenshot(manifest-interact.json)。D03/D05/D06 の全 capture/probe は `scripts/mockups/unified/` に保存し、`scripts/mockups/unified/evidence.sh` で mockups/ を serve して一括再生成できる
- `docs/verification/2026-12-11-unified-production/d05/` — 既定構成の 4K/1440p/1080p capture + manifest(overflow 無し)
- `docs/verification/2026-12-11-unified-production/d06/` — `manifest-states.json` で param 行列 17 状態 × 4K/1080p を再取得(cut916 は 9:16 viewer 1053×1872 + 実 timeline)。旧来の個別 manifest(mode/trim/beat/nav/onlyseq/sel/o11/cut/taboverflow)も初期状態再現として保持
- D03 証跡 `docs/verification/2026-12-11-unified-production/d03/` — 3 配置例の比較画像(配置例として保持)
