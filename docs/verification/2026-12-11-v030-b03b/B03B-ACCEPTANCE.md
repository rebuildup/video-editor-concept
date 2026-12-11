# B03b 受入記録 — 同期操作の意味契約(#432 a7098c0 再レビュー)

## 対象契約

`a7098c0` 再レビュー指摘 B03b(MF-02/MF-05):**同期の切替だけで値が変化する**。

- `channels.js` の `setLinked(false)` は `state.linked` を `null` にするだけだが、`evaluateChannel`/`resolveSource` が link を**評価依存**として扱っていた。Scale X=110%, Y=110%(linked)が unlink で Y=100% へ変化していた。
- `displayParam` は非 animated vector の評価値を raw instance component で上書きしており、評価値と表示値の一貫性が保証されていなかった。

## 是正

**編集同期と評価依存を分離した。**

- `resolveSource` は link を追跡しない — 各 axis は自身の channel(instance value / 自身の curve)だけを評価する。`evaluateChannel` から ratio-link 評価分岐を撤去。
- `displayParam` は全 axis の**評価値**をそのまま整形する。raw instance component への差し替えを廃止(unit は評価側の宣言値を優先、component unit は fallback のみ)。
- `commitChannel` の link 連動(match=全 axis 書き込み / ratio=捕捉比で再スケール)は**編集経路として維持** — これが同期の本来の意味。
- `setLinked` は `state.linked` のみを反転する純粋な toggle。ratio の再 link 時は**現在の評価値**の成分比を `env.t` で捕捉(`interact.js` が `env()` を渡す)。値・時刻・既存曲線は不変。
- `contracts.md` §2 に意味契約を明記: 同期は編集操作の連動であり評価依存ではない。
- fixture: `text-title.scale.y` に x と同一内容の独立 curve を追加。uniform scale は本来「両 axis が同じ curve を持つ」ものであり、link 経由で y が x の curve を借りる構造を解消(graph 編集が他 axis を破壊しないよう pts は独立コピー)。
- `tlPropValue`/`catTlPropValue` の「linked+animated を 1 値に畳む」分岐を撤去 — Timeline も評価値をそのまま投影する。

## Proof

### 局所 contract test(`scripts/quality/foundation-contract.mts`、61/61 PASS)

- `B03b.toggle-invariant` — 実 fixture(animated+linked Scale)と built fixture(非等値 static vec / unit 無し vec / ratio vec / **軸ごとに異なる curve を持つ animated vec**)で、on→off→on の前後に evaluateChannel・displayParam(parts/text)・curveOf・inst.value の snapshot が完全一致
- `B03b.no-value-drift` — 再レビューで指摘された 110/110→110/100 の旧挙動を負例として固定: unlink 前後で評価 y が不変、かつ divergent fixture で軸が実際に異なることを確認
- `B03b.display-consistent` — formatter 出力が切替で不変
- `B03b.next-edit-policy` — 比率同期は現在の評価比(1:2)を保持し次の編集へ適用(commit x=4 → y=8)、非連動時の片軸編集は他軸を変更しない、match の連動 commit は全 axis を同値化
- `B03b.dom-click-invariant` — 実クリック前後で cell 表示・評価値が一致(on/off 状態のみ反転)
- `MF-05.relink-invariant` — 既存 MF-05 を新契約へ更新(relink 後も y=80 のまま)

### 実クリック原寸 crop + 評価値比較

`shots/b03b-transform-linked.png` / `b03b-transform-unlinked.png` — 同一選択・同一時刻(t=1.667)で link on/off の Transform section 実寸。`b03b-toggle-diff.json` にクリック前後の probe を記録:

| 状態 | linked | evalX | evalY | display | cells | curveX/Y |
| --- | --- | --- | --- | --- | --- | --- |
| before | true | 109.7801 | 109.7801 | 110%, 110% | 110,110 | true/true |
| off | false | 109.7801 | 109.7801 | 110%, 110% | 110,110 | true/true |
| on | true | 109.7801 | 109.7801 | 110%, 110% | 110,110 | true/true |

旧挙動(`476e9e3`/`a7098c0`)では off で Y=100% に変化した(`docs/verification/2026-12-11-v030-rereview/shots/b03a-param-link-off.png` が before 証跡)。

### 全 gate

foundation-contract 61/61、modules-contract 34/34、panels-contract 41/41、geometry-check PASS、geometry-negative 16/16、`mise run check` PASS。

## 維持した基盤

B01 native 型、B02 strict schema/commit parser、B03a 行造形、B04a module 所有、B05a shell、B05b state-match は無変更で維持。実編集 engine・FC-13 の評価依存構想は非対象のまま。

## 残課題・境界

- 値編集の scope は現 mockup の範囲: animated axis への commit は inst.value を更新するが評価は各 axis 自身の curve が優先される(既存挙動、契約で明示)
- `docs/media/` 3 点を再生成(graph channel 一覧に Scale Y が加わる、catalog timeline の投影値)
- freeze 宣言・visualAcceptance・theme/topology 最終採用・`release→main`・GitHub Release/tag は所有者承認待ち
