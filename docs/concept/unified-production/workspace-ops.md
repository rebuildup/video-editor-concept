# D05 workspace 構成操作と project navigation

[ADR-0010](../../adr/ADR-0010.md) の決定を制作操作へ落とす設計記録。固定 mode を採用しない代わりに、「対象を開く/隣に展開/独立させる/閉じる」と「project navigation」「文脈タブ」の 3 要素で作業空間を構成する。対応 mockup は `mockups/unified-ops.html`。

## 構成要素

| 要素 | 役割 | 対応する ADR-0010 の軸 |
| --- | --- | --- |
| 文脈タブ(context tab) | 開いている制作対象を列挙・選択・閉じる。各 tab は対象 + 投影種別(sequence edit / comp edit / value / signal)を持つ | 編集文脈 + 開いている対象の管理 |
| pane | 文脈タブに割り当てられた画面領域。viewer/timeline/layer stack/inspector 等の投影を収める | パネル配置 |
| project navigation | project 内の object を探し・開く共通面。全ての作業空間構成から到達可能 | 制作対象の探索(文脈切替とは別) |
| detached window | pane を独立 window 化した状態。共有 time/selection は維持し、配置だけが自由 | パネル配置の最大自由度 |

## 操作語彙

| 操作 | 意味 | 典型の使い方(scenario 対応) |
| --- | --- | --- |
| open | project navigation から対象を選び文脈タブ+pane を開く | O2 comp 化後の Hero_Title を開く、O10 で cutdown sequence を開く |
| expand beside | 開いている文脈を隣に分割して同時表示 | O6 nest trim(seq)と comp 内確認の同時編集、O11 の複数 view |
| detach | pane を独立 window として切り離す | EndCard 等の参照確認を主作業の邪魔にしない(O12 出力前確認) |
| close | 文脈タブを閉じる。対象自体は project に残る | 一時的な確認用 context の後始末 |
| navigate | project navigation を開閉・検索・階層移動 | O10 cutdown の派生元選択、asset の差し替え |

## project navigation の構成(制作操作からの設計)

所有者の指定「常駐 Tree・要求時 Explorer・検索・階層移動の組合せは制作操作から設計する」に対し、NOVA の操作列で必要になる頻度で決めた:

- **既定は要求時 explorer**。制作中に project 全体を見る必要があるのは O10(cutdown 派生)・asset 差し替え・別 comp への移動といった「対象を切り替える」瞬間に限られ、常時の一覧閲覧は不要。全構成で topbar の `Project` から到達できる drawer/overlay とする
- **検索を第一級に置く**。90 秒・複数 comp・変数を持つ project では階層を辿るより名前/種別検索が速い。explorer 先頭に search field を常設し、結果は object 種別 chip 付きで列挙
- **階層移動は explorer 内に限定**。Sequences/Comps/Assets/Variables の 4 群 + 展開で足り、pin や常駐 tree は持たない。頻繁に使う対象は文脈タブが既に担っているため重複させない
- **開く操作は explorer → open**。対象を選ぶと既定の投影(sequence なら編集投影、comp なら合成投影)で文脈タブが開く。投影の選択(value/signal view)は tab 内の切替として分離する

## 文脈タブの規則

- tab は「対象 × 投影」を 1 単位とする。同じ対象を編集投影と値投影で同時に開ける(変数編集中に comp を見る、等)
- tab の並びは開いた順。閉じた tab は project の対象を失わない(文脈だけを閉じる)
- active tab は下線形状で示し、色だけに依存しない(mockup では視覚確認のみ、a11y は D06 以降)
- pane が 1 つの tab に複数割当たることはない。1 対象が複数 pane に出るのは「別文脈の投影」として tab が分かれるため

## 既定構成の導出(暫定)

NOVA の代表操作列から頻度の高い文脈の組合せを数えると:

- **編集の主文脈は sequence(Master_90s)**。O1/O6/O9/O10 が集中し、timeline+viewer が必須
- **精密合成は comp 単位**。O2〜O4 は Hero_Title_12s に集中し、nest するたびに comp 文脈が必要になる
- **値・信号は随時参照**。O4/O5/O8 は変数・routing を短時間だけ見る

この頻度から、既定の開き方は「sequence 編集を主 pane、作業対象の comp を隣に展開、値/信号は tab で呼ぶ」と導ける。ただし ADR-0010 どおり既定を固定値として正本化せず、D06 の統合シナリオで実際に構成操作をなぞって再校正する。

## 文字階層(D03 持越し課題への対応)

D03 で「role tag が 4K でも 9〜10px で読みにくい」と観察された問題に対し、本 mockup では下限を引き上げた。原則は「chrome の補助表示でも 10px 未満を使わない」:

- kind/role chip(`.tk` `.kind` `.tag2`): 9px → 10〜11px
- pane tag(`.ptag`): text-2xs(10px)→ text-xs(11px)、font-weight 600 維持
- timeline tick/clip/fx chip: 8〜10px → 10〜11px
- 補助メタ情報(`.where` `.fw-meta` `.ex-foot` `.status`)は 10〜11px の mono を許容するが、操作対象の label・kind・状態表示は 11px 以上を下限とする

D06 の全画面統合時に同じ下限を `unified.html` 側へも適用するか、tokens 側で `--text-2xs` の用途を再定義するかを決める。

## 未決(D06 へ)

- detached window の上限・複数画面での扱い(UP-08 の独立/拡張 window)
- explorer の pin/最近使った対象の要不要(頻度データがまだ無い)
- 文脈タブの overflow(開きすぎた時の縮退・overflow menu)
- 構成操作の undo/redo 的な「配置の復元」を持つか
