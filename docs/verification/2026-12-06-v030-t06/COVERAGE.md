# T06 coverage ledger — detection contracts and negative fixtures

Issue #400 / acceptance.md の検出契約に対応する rule 対応表と負例の
実測記録。基準は `docs/concept/visual-control-redesign/acceptance.md`。

## Detector → FR 対応表

| FR | 検出条件 | rule ID (geometry-check) | 負例 defect | 状態 |
| --- | --- | --- | --- | --- |
| FR-01 |役割未定義色・raw color・状態色混用 | なし(色の意味判断は token 対応表 + 実画像 review) | — | V/S review へ委譲 |
| FR-02 |選択の装飾枠・四辺 border/outline/inset/pseudo/左 rail | `selection-surface`(::before bar / inset ring / 四辺 frame / outline), `decorative-frames`, `decorative-lines`, `selection` | `sel-frame`, `sel-outline`, `sel-inset` | M + 負例 PASS |
| FR-03 |alignment group の値端/軸/anchor ずれ | `prop-trail`, `prop-axis`, `prop-affix`, `prop-affix-col`, `prop-cells`, `prop-label`, `value-chrome`, `pv-read`, `prop-anchor`(R03b/R03c: **数値 glyph の右端** anchor を Range rect で group/軸別に実測、1px 超で FAIL。unit は独立 slot で anchor に畳み込まない。pv-num cell のみ比較し、比較対象不足は未検証 FAIL), `value-affordance`(R03b: editable⇒sunken 面 / 非編集⇒無面、keyed による面消失も検出), `value-clip`(R03d: 数値・単位・aux の scroll/client・Range・clipping ancestor を照合し、anchor を保ったままの末尾欠けも FAIL。composite/animate/catalog で空計測は未検証 FAIL) | `prop-shift`, `vec-swap`, `anchor-shift`, `face-strip`, `unit-num-shift`, `val-clip` | M + 負例 PASS |
| FR-04 |control のサイズ/slot/state 逸脱・編集 affordance | `value-chrome`, `pv-read`, `keyable-affix`, catalog specimen | — | M(部分)+ catalog。残りは V/S |
| FR-05 |詳細の二重常設・情報途切れ | `prop-label`(label 切れ), DOM probe(pselect 既定 off) | — | M(部分)+ S。残りは V |
| FR-06 |Project 行頭の分類 rail | `class-rail`(新規: `.label-bar` element・全高 pseudo strip を拒否) | `class-rail` | M + 負例 PASS |
| FR-07 |footer/status の説明 parameter 常設 | `statusbar` 系は DOM probe + 実画像 | — | S/V review へ委譲 |
| FR-08 |長い timecode 反復・目盛衝突・時間不一致 | `ruler-label`(新規: 長ラベル率 + label 衝突), `ruler-grid`(既存: 目盛間隔), `playhead-align` | `ruler-long` | M(部分)+ 負例 PASS。fps/境界値は S |
| FR-09 |topology 案比較・scope 配置 | `scope-layout`(R08: finish の 4 scope が同一横帯・viewport 内・plot 非重複・最小描画面積を満たす), `scope-axes`(scope 数・caption・軸/単位) | `scope-stack` | M + 負例 PASS |
| FR-10 |timeline head の操作配置 | `optional-geometry`(head 幅・行対応の固定), DOM probe(head-w/ops/xops/iods) | — | M + 実測 |
| FR-11 |coverage の完全性・旧版で検出器が反応しない | `measurement-coverage`(新規: 空計測を FAIL), 本 ledger, `geometry-negative.mts` | 全 15 defect | M + 負例 PASS |
| FR-12 |future concepts の保持 | — | — | 文書管理(T07) |

R06a(前回 review 由来): `tl-scroll-fade` — `.tl-head`/`.tl-rows` の
mask-image を拒否。負例 `tl-fade` で検証済み。

R04b/R04c/R03b(第 3 ラウンド review 由来): `project-duration` —
`.footage.media.flat` の `data-dur`/`data-fps` から正本の短縮を
再計算し `.ftrail` と照合(comp timecode の mm:ss 誤読を検出)。
`project-name-fit` — `.fname` の Range rect が要素 box を超えたら
FAIL(許容誤差なし)。`prop-anchor` / `value-affordance` — 数値
glyph の右端 anchor を group/軸別に 1px 許容で検査し、
editable⇔sunken 面の対応を監査。両 rule は `V3 && !catalog` に
限定する: affordance 面の CSS は `html[data-variant="current"]`
スコープで、catalog は `body.variant-*` の specimen 面という別の
描画契約を持つため。

R03c/R08(第 4 ラウンド review 由来): `prop-anchor` は anchor を
**数値 glyph の右端のみ**へ改め、unit slot を畳み込まない
(digit+unit 合算は数値だけが動く欠陥を 8.6px 隠した)。比較は
pv-num cell のみ、group/軸別、比較対象不足は未検証 FAIL。
`scope-layout` — finish stage で 4 scope の個数・caption・軸・
svg・plot 最小面積・viewport 内包・pairwise 非重複・同一横帯を
検査し、canvas shell での縦積み回帰を拒否する。

R03d(第 5 ラウンド review 由来、Issue #415): `value-clip` —
数値 glyph の anchor 整列を値の切り詰めで達成することを拒否する。
`.pv-vn`/`.pv-e`/scalar `.pv-num`/`.pv-read` の scroll vs client、
Range extent vs clipping ancestor(水平のみ — 縦 scroll は正常)を
照合し、unit glyph の clip と unit↔aux(link/eyedrop/pslider)の
矩形重なりも検出する。ゼロ面積(折畳み specimen)は計測対象外、
composite/animate/catalog で計測 0 件は未検証 FAIL。
prop-anchor とは独立: 負例 `val-clip` は anchor を保持したまま
`.pv-vn` を 7px に圧縮し、prop-anchor が沈黙することを確認済み。

## Route / state coverage

`geometry-check.mts` が rendered DOM に対して走る surface と状態の一覧。
variant は `current`(採用面の既定)を基準に `canvas` / `dockwin` /
`signal` でも同一契約を実行する。

| Route / state | 検出対象 | 証跡 |
| --- | --- | --- |
| `app.html` stage=composite / animate / finish / review(variant=current) | 全 structural rule(head/track 行対応・ruler・prop group・tab・scope・viewer chrome・statusbar selection) | geometry facts PASS |
| 同上 × variant=canvas / dockwin | 同一契約(採用 topology の両案) | geometry facts PASS |
| `system.html` catalog(variant=current) | catalog specimen の §5.8 契約(frames/lines/PropertyRow) | catalog stage PASS |
| `?layer=` 選択 matrix: footage / audio / null / adjust / vis0 / matte | 選択対象ごとの inspector・viewer overlay・EC scope・graph scope・keyable affordance・段階展開 | per-selection cases PASS |
| `?solo=` / `?eco=` / `?ec=` 状態 | solo surface・EC 閉開の表示契約 | per-selection cases PASS |
| `stage=animate` graph-audio / graph-footage | graph scope・axis label・channel 整列 | per-selection cases PASS |
| timeline optional toggle:`tlops=0` / `tlxfer=1` / `tliod=1` / 全開 | head 幅・行高・head/track 対応の固定 slot | optional-geometry PASS |
| R-pass 証跡面:`pinfo=1` disclosure・canvas/dockwin composite・catalog・finish scopes | R01a–R07a + R03b/R03c/R04b/R04c/R05a/R08 の実測(projRows Range overflow/durRows/durEdge/propGroups numeric anchors+affordance+unitAuxConflicts/tcSync/selFrame/gc channels/tlMask/tickLabels/finish scopeCount+layout) | `docs/verification/2026-12-05-v030-t05/r-measurements.json` + webp |
| signal variant | waveform 等の旧来 rule | geometry facts PASS(1 度 flake、再実行 PASS — 下記) |

## Negative fixtures

`scripts/quality/geometry-negative.mts` が
`geometry-check.mts --variant current --only <stage> --defect <id>`
を defect ごとに実行し、**期待した rule ID が出力に現れること**を
確認する(FAIL 件数ではなく rule ID の出現で判定)。stage は defect
ごとに指定する(既定 composite、`scope-stack` は finish)。

| defect | 注入内容 | 期待 rule | 結果 |
| --- | --- | --- | --- |
| sel-frame | `.layer-bar.selected` に四辺 accent border | selection-surface | PASS |
| sel-outline | `.footage.selected` に outline | selection-surface | PASS |
| sel-inset | `.footage.selected` に inset box-shadow | selection-surface | PASS |
| prop-shift | `.p-value.keyed` を translateX(14px) | prop-trail | PASS |
| vec-swap | X/Y 列を grid-column 入替 | prop-axis | PASS |
| class-rail | `.footage::after` に全高色 strip | class-rail | PASS |
| ruler-long | 全 major tick を `00:00:00:00` に | ruler-label | PASS |
| tl-fade | `.tl-rows` に mask-image fade | tl-scroll-fade | PASS |
| name-clip | `.fname` を max-width:30px に | project-name-fit | PASS |
| dur-wrong | `.ftrail` を `240s` に改竄 | project-duration | PASS |
| anchor-shift | `.pv-vn` を translateX(-9px) | prop-anchor | PASS |
| face-strip | editable の面を transparent に | value-affordance | PASS |
| unit-num-shift | unit あり `.pv-v` の `.pv-vn` のみ translateX(-9px)(unit slot 固定) | prop-anchor | PASS |
| scope-stack | scopes の `.panel-body` を column に戻す | scope-layout(finish stage) | PASS |
| val-clip | `.pg-rows .pv-v .pv-vn` を width:7px に(anchor 保持) | value-clip | PASS |

生データ: `negative-results.json`

## Coverage / 既知の限界

- `measurement-coverage` は composite stage で selected surface・
  prop 行・major tick が 0 件なら FAIL にする。実際に page 未描画の
  flake を 1 度検出した(selector 空振りを「違反なし」と誤認しない
  ことを実証)。
- `signal` variant の `waveform` rule が 1 度だけ flake した
  (再実行で PASS)。SVG waveform の描画 timing 依存と見られる。
  検出器側の待機を延ばす余地はあるが、coverage 上は「観測済み
  flake」として記録する。
- 機械検出できない項目(FR-01 の色の意味、FR-04/05/07 の造形・
  操作経路、FR-09/12)は独立視覚レビュー / S 判定へ明示的に残す。
  数値で代替しない(acceptance.md Matrix の M/V/S/O 区分に従う)。
- allowlist は役割・理由・対象に限定したまま。`class-rail` は
  `.label-bar` element と全高 pseudo strip のみを対象とし、
  `.lc-chip`(8px 角の冗長 cue)は契約上許容されるため対象外。
