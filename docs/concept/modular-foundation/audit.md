# M01 audit — 現行構造の所有者・重複・依存

[modular-foundation spec](spec.md) / [acceptance](acceptance.md) / [plan](plan.md) / Issue #420

基準: `release-0-3-0` @ `d9c12be`(PR #419 merge 後)。対象は `mockups/` の静的 HTML/CSS/JS コンセプト。

## 1. 現行の責務配置

| 関心事 | 現在の所有者 | 問題 |
| --- | --- | --- |
| parameter 型・値 | `app.html` `LAYERS[].groups[].props[]`({name, v, t, u, keyable, sw, kf, link, sl, ro})。`XF()`/`AUD()` が Transform/Audio を生成 | `v` は表示用文字列であり domain 値と同一物。安定 ID なし。型は `t` の文字列 7 種に限定され MF-01 の型集合を満たさない |
| effect 定義 | layer の `groups` に `'Grade'`/`'Vignette'`/`'Contents'` として埋め込み | effect registry が存在しない。effect 追加 = layer fixture への手書き |
| 値の評価 | `propValueAt(key,t)`(GRAPH_PROPS 経由)が唯一の evaluator だが、対象は `Text — Title` の 4 prop のみ。`GRAPH_PROPS` は layer/group/name の表示文字列で参照 | 同一 channel を指す経路が名前依存。`inspPropParts`・`TL_PROP_KEYS`・`tlPropValue` が同じ名前照合を個別に再実装 |
| Inspector 描画 | `propValue()` switch + `pgVec()` + `inspPropGrid`/`inspPair`/`ecPropsUnits`/`EC_UNITS`/`EC_PAIRS` | app 独自の vec parser(`v.split(',')` 正規表現)を `pgVec` が持ち、ui-kit `pvVec` と二重実装。`EC_UNITS`/`EC_PAIRS` は group 表示名を key にする |
| 共有 primitive | `ui-kit.js` の `pvNum`/`pvVec`/`pvChoice`/`pvText`/`pvColor`/`pvRead`/`propRow`/`pslider` | app はこれらを `propValue` 経由で部分的に利用するが、vec は `pgVec` に置き換わっており二経路が併存 |
| Timeline 描画 | `ui-kit.js` `tlBuildRows`/`tlHeadCell`/`tlTrackCell`/`tlRulerTicks`(app・catalog 共用)+ `app.html` `tlPropValue`/`TLENV` | 行モデルは共有済み。値評価は `tlPropValue` が名前照合で `propValueAt` へ橋渡し |
| Graph 描画 | `app.html` `graphEditor()` + `GRAPH_PROPS` + `propValueAt` | prop registry が Inspector の `groups` と別系統。接続は表示名のみ |
| catalog | `system.html` が `pvVec`/`propRow`/`tlBuildRows` を直接呼び、fixture(`CAT_LAYERS`/`WS_LAYERS`)を手書き | MF-11 違反の中核: 定義→描画の共通経路がなく、catalog は同等部品の手組み。propRow の値はリテラル配列 |
| state | 約 60 の URL query flag を module 先頭で const 化。`nav()` が URL を更新。`LAYERS` への `solo`/`cls` 代入を含む散在状態 | 集中 store なし。状態の owner が query/定数/layer 属性に分散 |
| command/menu | `MENUS` object + `cmi()` + `data-ctx`/`data-tool` hook + 175 箇所の `data-*`/`addEventListener` | command に ID・対象・有効条件の契約がない。menu 項目は label 文字列と `on`/`dis` の ad-hoc 状態 |
| panel/workspace | 20 の stage 関数(base/workbench/deck/canvas/dockwin × 4 stage)+ 11 variant CSS。`ADOPTED_IA`/`CURRENT_V2`/`CURRENT_V3`/`SIGNAL_IA` の boolean lattice が markup を分岐 | panel descriptor/host がなく、shell が panel markup を直接組立。panel の複数 instance・交換の構造がない |
| theme | `tokens.css` + `ui.css` + variant 別 CSS。機能別 selector は variant スコープに散在 | role/token 契約は部分的。機能 module が token を消費する構造は未分離 |

## 2. ADR-0009 が指摘する重複の確定

- **vec 描画の二重実装**: `propValue` case 'vec' → `pvVec(pairs,...)` と `pgVec(v,...)` が同じ `split(',')`+正規表現 parse を別々に持つ。`pvVec` は `[num,unit]` ペア配列入力、`pgVec` は生文字列入力 — 入力契約すら異なる。R03d の clipping はこの二経路の slot 差から発生した
- **表示名依存の解決**: `inspPropParts` は `l.name === 'Text — Title'` かつ prop 名 `Position|Scale|Opacity` の時だけ `propValueAt` の評価値を使う。`TL_PROP_KEYS`・`GRAPH_PROPS.layer/group/name`・`LAYER_SRC`・`EC_UNITS`/`EC_PAIRS` も全て表示名 key。rename で静かに壊れる構造
- **値の二重表現**: `p.v` 文字列と `GRAPH_PROPS.pts` の curve が別々に存在し、`propValueAt` が唯一の evaluator でありながら適用範囲が 4 prop に限定される

## 3. 現状方式 vs 共通契約方式(同一 fixture 比較)

fixture: `Text — Title` の Position/Scale/Opacity + Transform + Grade effect + Audio layer。

| 観点 | 現状(局所修正の積層) | 共通契約 |
| --- | --- | --- |
| 新規 effect 追加 | layer fixture に group を手書き + `EC_UNITS` に表示名で unit 割当 + 必要なら propValue switch 拡張 | ParamDef 群 + module 登録のみ。renderer/host 無変更 |
| 値の整合 | inspector は `p.v` 静的文字列、timeline/graph は `propValueAt`。同名照合が 3 箇所に分散し r11 で 126% vs 109% の混在を実測済み | channel ID で一つの evaluator/formatter を全 surface が参照 |
| 整列保証 | `pvVec`/`pgVec` の slot を個別 CSS で調整(R03c→R03d で 2 ラウンドの clip/anchor 欠陥) | row 契約(label/key/value/axis/unit/aux/status)を一実装が担い、負例 fixture で検証 |
| 変更波及 | `t` 型追加は propValue switch・pv*・tlPropValue・catalog 手組みの全てに波及 | 型は registry の editor 解決で吸収。未知型は明示 fallback |
| 検査 | DOM 実測 rule が表示結果だけを見る。定義の不整合(型と default の不一致等)は検出不能 | schema 検証 + registry 重複拒否 + channel 契約試験を機械化可能 |
| catalog | app と同等部品を手組みで再現。app 変更時に catalog が取り残される構造的原因 | catalog は同一 registry/definition から specimen を生成 |

結論: 局所修正方式は各欠陥を個別に潰せるが、追加のたびに同じ失敗(名前依存・二重 parse・表示文字列の domain 化)を再導入する。共通契約方式は初期移行コストが大きいが、MF-01〜12 の成立条件を構造的に満たす。**共通契約を採用する。**

## 4. 移行対象の旧経路(撤去候補)

| 旧経路 | 撤去タイミング |
| --- | --- |
| `pgVec` + `propValue` の vec/num/pct parse | M05 で `ParamDef`→row renderer へ一本化後に撤去 |
| `EC_UNITS`/`EC_PAIRS` の表示名 key | M02 で group/field の semantic slot 定義へ移行後に撤去 |
| `inspPropParts`/`TL_PROP_KEYS`/`GRAPH_PROPS` の名前照合 | M05 で channel ID 解決へ置換後に撤去 |
| `LAYERS[].groups[].props[].v` 文字列値 | M02 で structured value へ移行後に撤去 |
| catalog の手組み propRow/timeline fixture | M05 で registry 生成へ置換後に撤去 |
| variant 別 stage 関数の panel markup 直組み | M04 で panel descriptor/host へ移行後、不要 shell を隔離 |
| `MENUS`/`cmi` の label 文字列 command | M03 で command registry + 投影へ移行後に撤去 |

詳細な schema/API/配置は [contracts.md](contracts.md) を正本とする。
