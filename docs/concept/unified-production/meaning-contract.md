# F1〜F7 意味契約比較の実行記録(#459 / ADR-0010 決定1)

[meaning-model.md](meaning-model.md) の U05 達成条件に従い、案A 非断絶版(共有 identity を持つ二世界)と案B(単一 object graph + capability 役割 + view 投影)を**同一 fixture・同一契約**で実行比較した記録。比較は概念 contract の検証であり、実編集 engine は対象外。

## 検証物

- fixture: `scripts/quality/unified/fixture.mts` — scenario.md の NOVA Launch Film から F1〜F7 が触れる entity のみを抽出(24fps 映像 / 48kHz 音声 / 120BPM)
- 実装: `scripts/quality/unified/modelA.mts`(二世界+橋渡し規則6件を明示)、`modelB.mts`(単一 graph+型付き edge+投影)
- 契約試験: `scripts/quality/unified/contract.mts` — 25 check を両 model に同一順序で実行
- 実行: `bun scripts/quality/unified/contract.mts`(比較器であり gate ではない。fail も finding として記録し exit 0。`UNIFIED_CONTRACT_GATE=1` で回帰 gate 化できるが、現行は両 model 比較の harness として運用)
- harness / gate の境界: 採用後(案B)は `UNIFIED_CONTRACT_GATE=1` で model B のみを対象に fail=non-zero exit の回帰 gate として再利用する。二 model 同時実行の比較モードは model 改訂時の harness として残す
- 結果 JSON: `docs/verification/2026-12-11-unified-model/contract-results.json`

## 結果サマリ

**25/25 check が両 model で PASS。** 契約適合だけでは差が付かないため、判定は mechanism のコスト構造で行う。

| 指標 | 案A 非断絶 | 案B |
| --- | --- | --- |
| world 数 | 2(edit / comp) | 1 |
| 橋渡し規則(構造でなく規約+コードが維持) | 6(B-time / B-id / B-param / B-state / B-audio / B-cycle) | 0 |
| object 表現 | 2 schema(edit clip/track + comp node) | 単一 node + 役割 tag |
| 参照表現 | comp node の field(matte/parent/instOf)+ override map + collection | 型付き edge 7 種で統一 |
| 検証点 | 1(validate が両世界の和集合を走査) | 1(全 edge を走査) |

## F ごとの所見

- **F1 nest 時間**: 両者とも instance path 単位の extent 写像で trim 後も parent mapping が保存され、2 段 nest の往復一致。案A は「clip 側 extent」と「comp 側 instance extent」の2表現を path ごとに切替える分岐が seqToLocal 内に残る。案B は同一 extent 規則の反復適用のみ。
- **F2 matte/参照**: comp を跨ぐ matte は両者で受理され、model 自身の表現(A: node.matte field / B: matte edge)への記録と validate() 全清浄まで確認。dangling matte source は両者の validate が拒否。定義 comp 同士の instance 参照による循環は両者の validate が検出。案B は scope/型を edge に持てるため「definition 参照か instance 参照か」を後から絞れる。案A は node field のため scope 表現が構造に無い。
- **F3 変数**: mode 切替・instance override 優先・未解決 binding の invalid 化は両者 PASS。案A の override は `"<instId>:<paramId>"` 文字列 key の map で、binding 定義と別置き場。案B は bind edge の `scope: instance` + meta に literal を持ち、scope が構造に残る。
- **F4 containment**: parent/group/folder/nest の区別と「folder 移動は時間・変換意味を持たない」は両者 PASS。案A では folder が edit world のみの概念で、comp world 側の対象を folder が指すには B-id 橋が必要(fixture では id 共有で済ませたが、操作系としては別規則)。
- **F5 時間系**: 2 段 nest の comp-local 評価・subframe 音声 sample(0.520833s = frame 12.5)の保存は両者 PASS。音声側は両 model が `audioSpanSamples` で clip の sample clock を公開し、transient が span 内かつ frame 位置が非整数であることを model 経由で検証(frame 量子化で失われないことの確認)。時間正本は「単一 master clock」ではなく context ごとの extent 写像として両者とも実装 — fixture が要求したのは写像の一意性であり、案の差は写像規則の置き場の数。
- **F6 信号経路**: clip→device→send→return device→master の順序、return automation の評価、clip への漏れ無しは両者 PASS。案A では routing が edit world の track field にあり、comp 内 AV layer の音声との接続は B-audio 橋の守備範囲(本 fixture は comp 内 AV 音声を含まないため未踏)。
- **F7 共有/局所状態**: playhead・selection の共有、zoom の view-local は両者 PASS。案A は B-state 橋で2箇所へ mirror する実装。案B は shared state が構造上一つ。
- **B03b 回帰**: link toggle が評価値・curve・時刻を変えないことは両者 PASS(同期=状態、評価依存=別経路の区別を維持)。

## 判定

契約適合は同点。差は維持コストの構造にある:

- 案A は 6 件の橋渡し規則を**規約とコードで維持し続ける**必要がある。各規則は「片方の世界だけを変更した時にもう片方が壊れないか」という証明責任を永久に負う。fixture 規模では実装可能だが、対象・文脈・配置を動的に合成する UP-08/09 の workspace では、view が読む world の組合せが増えるほど橋の組合せ爆発が起きる。
- 案B は同じ契約を**構造で**満たす。edge 型は契約全体で 9 種(containment / instanceOf / parent / group / folder / matte / bind / route / send)に留まり(結果 JSON の edgeTypesUsed は build 時点の 7 種)、「全てが node」の抽象化は役割 tag を capability の束として最小語彙で保つことで抑えられる。残るリスクは view 層の設計負荷であり、これは D05 以降の mockup 検証で判定する。

**決定(ADR-0010 決定1の確定)**: 案B を意味モデルの基盤として採用する。採用は「役割語彙・edge 型・時間写像の最小契約」を以下に限定した上でのものであり、語彙の追加は fixture/要求の追加ごとに検証する。

### 採用する最小契約(案B)

1. 全制作対象は安定 ID を持つ node。時間を持つ node は extent(parent container・local frame・speed)を持ち、写像は instance path の extent 反復で一意。
2. 参照は型付き edge。fixture で使用した最小集合: `containment` / `instanceOf` / `parent` / `group` / `folder` / `matte` / `bind` / `route` / `send`。edge には scope(definition|instance)と meta を持てる。暗黙参照は禁止。
3. 変数 binding は collection node → 対象への bind edge。instance override は `scope: instance` の bind edge が literal を運ぶ。未解決 binding は invalid 値として明示し、暗黙 fallback しない。
4. 信号経路(route/send)と値依存(bind)と時間写像(extent)は別の意味として edge/構造を分ける。同期(sync)は評価依存と別状態として保持し、B03b 契約を回帰させない。
5. 検証(validate)は全構造 edge の参照整合と循環を単一の enforcement point で行う。
6. view は graph の投影。playhead/selection は shared project state、zoom/scroll は view-local state。

### 残る未決(採用後も open)

- 役割語彙の最小集合の確定(現状 fixture で使用: container/sequence/comp/track/order/clip/instance/layer/null/shape/text/av/device/return/variable/collection/master/channel/group/folder/routing — capability 語彙への整理は D05 以降)。
- comp 内 AV layer の音声 sample clock と edit world track frame の接続規則(B-audio 相当の問題は案Bでも「audio を持つ node の extent/speed 規則」として未検証。fixture に comp 内 AV 音声を追加して再検証が必要)。
- track の順序/重なり/transition 制約の edge 表現(F6 は経路のみ検証、順序制約は未検証)。
- 時間可変の変数値(keyframe/automation と binding の評価規則、FC-13)。
- 案A が保持する利点「編集/合成で見え方が違う」は view 投影で回収する仮説のまま — D05 mockup で検証。
- 本比較は意味契約のみ。SA-05(owner acceptance)と main 統合は引き続き保留。
