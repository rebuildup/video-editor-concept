# unified-production 制作環境の独立評価 — SA-05 受入証拠

- 対象: PR #463 / commit `4220f7f`(UP-R1〜R3 反映後)、branch `462` → `release-0-4-0`
- 評価 Issue: #464 / 条件固定 PR #465
- 上位 Issue: #451(SA-05)、ADR-0010、`docs/concept/unified-production/workspace-editing.md`
- 評価日: 2026-12-12
- 判定対象の正本: `docs/concept/unified-production/environment-evaluation.md`

## 1. 目的と非目標

UP-R1〜R3 の契約テスト通過を品質保証に代用せず、edit / mix / vars を連続した制作行為を担う一つの環境として、実際の制作ソフトウェア(AE / Premiere / Resolve / Ableton / Figma / Pro Tools 系)と比較して評価する。

非目標: 意味モデルの確定、SA-05 の最終受入、main / release-0-4-0 への統合。いずれも本書では判断しない。

## 2. 方法

### 2.1 操作証跡(probe)

`scripts/mockups/unified/envEval.mts` が `mockups/unified-production.html` を Playwright で駆動し、24 step の操作記録・DOM state snapshot・screenshot を生成した。証跡は本 directory 配下。

- S1 edit(9 step): clip/layer 選択、nest trim、ruler seek、curve key drag、value→speed graph 切替、play/pause
- S2 mix(6 step): scene 切替、device 選択、Compressor threshold 編集、A1 automation drag、A1 fader、共有時刻 seek
- S3 vars(8 step): scene 切替、product_name 編集、Brand mode JP→EN→JP、output 観察
- S4 往復(5 step): vars→edit→mix 復帰、`history.back()` ×2、plain `?scene=` reload の負例対照
- baseline(6 case): edit/mix/vars × 3840×2160 / 1920×1080

結果: 24 steps / 6 baselines / JS error 0。`manifest.json` に各 step の after-state(url, sct, selname, selClipSpan, progVstate/compVstate, progVcomp/compVcomp, clocHero, curveMode, ckpath, layout 等)を記録。

### 2.2 独立評価主体

Claude CLI は認証切れ、Codex CLI は usage limit、OpenCode Go / OpenRouter は quota 切れのため、agy(Antigravity CLI)の `claude-sonnet-5-5` を独立評価主体に使用した。評価者には rendered PNG と `workspace-editing.md` / `meaning-contract.md` のみを渡し、実装コンテキストを与えない cold review とした。生出力は `reviews/agy-<scene>-raw.json`、構造化抽出は `reviews/agy-<scene>-structured.json` に保存。

注意: 4K 画像は評価側で約 2000px に縮小されており、小さな文字の物理的可読性は未検証(§6)。静止画のため hover / drag 中 / focus 状態も未検証。

## 3. scene 別評価結果

### 3.1 edit — verdict: fail

共有時刻と選択の背骨は機能する。時刻表記は top bar / viewer chip / timeline footer / status bar で一致し、frame 番号とも整合(38:12 = frame 924、16:23 = frame 407)。comp-local 時刻は nest offset と一致(38:12 − 34:00 = 4:12、trim +8f 後 4:20)。ruler seek は playhead・overview strip・viewer を連動して動かす。nest trim の `trim +8f` badge、lt-2 の "this instance only" scope cue は明確。

一方、SA-05 の一環境としての受入を支持しない理由:

- speed graph が空で描画される(F01)。`940–1060 px/s` の range 表示は value 用 `vmin/vmax` を速度値へそのまま適用した結果で、speed curve は viewBox 外(y≈1038 / H=150)へ描画される。実装上も `unified-production.html` の speed path が value-curve の y-range `Y(dv)` を使うため off-plot になることを確認済み。
- comp-local 時刻と layer stack が Hero_Title_12s に pin され、playhead / selection が別対象でも追従しない(F02/F03)。
- curve key drag に readout が無く、curve plot が keyframe strip と未整列(F04/F05)。
- 4K で viewer 上下の空白帯・inspector の空白・重複 overview strip、FHD で clip 名の判読不能と title crop(F06/F07/F08)。

実在ツール比較(7 件): Premiere/FCP/Resolve の timeline 編集、AE graph editor、AE nested comp はいずれも **worse**。Essential Graphics override・layer column/Effect Controls・audio mixer は **comparable**。Program monitor と comp の区別は **different_by_design**。

### 3.2 mix — verdict: fail

共有 clock・選択可能な chain・automation editor・mixer があり、各操作で何かが変わることは確認できる。しかし制作環境の証拠としては弱い:

- device 値変更後も signal strip の chain card が古いまま残る(MIX-01)。
- fader と automation curve の関係が未定義で、同じ parameter を別モデルで扱う(MIX-02)。
- routing graph は card の階段状配置のみで port/wire が無く、send/return が serial insert に見える(MIX-05)。
- automation drag 中の readout・dB 軸・対象選択表示が無い(MIX-06)。
- 4K で Signal/Device 列が約 85–90% 空、mixer が約 90px の細帯。FHD で EQ 行 clip・ruler label 衝突(MIX-03/04)。

実在ツール比較(6 件): Pro Tools/Logic の mixer+automation、Ableton device view、Logic/PT の channel strip、multi-resolution use は **worse**。Fairlight は **different_by_design**。Premiere Essential Sound は **comparable**。

### 3.3 vars — verdict: pass_with_findings

共有状態の連続性は確認できる。共有時刻 0:00:39:23、Hero_Title_12s clip 選択、JP mode、`var JP · trim +8f` status、`product_name="NOVA ONE Eval"` の編集が vars→edit→mix 往復と `history.back()` ×2 を生き残る。plain reload の負例対照は正しく 38:12 / "NOVA ONE" / rig 選択へ reset する。JP/EN 切替は action→result が明確(panel toggle・top-right toggle・per-comp footer・status bar が一致し、text と accent color が 3 output 全てで変化)。

一方、vars 自体は制作ツールとして弱い:

- variable 編集行に editable affordance・dirty/reset が無い(F1)。
- 表示時刻の 3 output が多くの binding/override を反映せず、`lt-2` override など重要な差分が成果物へ出ない(F2)。
- count と override glyph が矛盾(`3 comps` の数え方、`#FF5A1F ≠ #FF5A1F`)(F3)。
- preview の debug/selection overlay が output glyph を覆う(F4)。
- 3-column mixed-aspect layout で Master が最小、vars panel 下半分が空(F5)。
- speed graph は edit と同じく空(F7)。

実在ツール比較(7 件): AE Essential Properties、Figma variables、Ableton Macro は **worse**。Fusion title template/Inspector は **better**。shared transport/continuity は **better**(本 mockup の実質的な強み)。expressions/captions は **different_by_design**。

## 4. 状態連続性(S4)の証拠

`manifest.json` の S4 系 after-state と `interact/s4-*.png` が示す:

- S4-01/S4-03(vars→edit 復帰・`history.back()` 後): `sct=0:00:39:23`、`sel=Hero_Title_12s · Graphics`、`curveMode=speed` が保持される。speed mode の保持は同時に F01 の bug が round-trip を生き残ることの証拠でもある。
- S3-02→S3-03: `vtitle` が `NOVA ONE Eval`(JP 編集)→ `NOVA ONE Pro`(EN)へ遷移し、mode 切替が output へ反映される。
- S4-05(plain `?scene=` reload): `sct=0:00:38:12`、`sel=rig`、`curveMode=value` へ reset。scene タブの plain link が状態を初期化する負例として、UP-R1 の「実操作切替と URL 初期状態の区別」を裏付ける。

## 5. findings → Issue 対応

| Issue | 内容 | 主な findings |
| --- | --- | --- |
| #466 | edit: nest/comp 編集面が選択対象と instance extent に追従しない | edit F02/F03 |
| #467 | curve/speed graph と key 編集が制作面として不足 | edit F01/F04/F05、vars F7 |
| #468 | edit: 4K/FHD の空間配分・情報階層・可読性 | edit F06/F07/F08 |
| #469 | preview/output が編集 overlay だらけで成果物として判定できない | edit F07/F10、vars F4 |
| #470 | mix: 信号・device・mixer の投影不一致と routing/automation の意味不明 | mix MIX-01/02/05/06 |
| #471 | mix: 4K/FHD の空間配分 | mix MIX-03/04 |
| #472 | vars: 変数編集・binding・成果物比較が制作環境として不足 | vars F1/F2/F3/F5/F7 |

severity major / fix_needed=true の項目はすべて Issue 化済み。minor / fix_needed=false の項目(hover 状態、命名の好み等)は Issue 化せず本書に記録のみ残す。

## 6. SA-05 受入可否の判断材料

### 支持する証拠

- 共有時刻・選択・mode・変数値が scene 切替と `history.back()` を生き残り、plain reload でのみ reset される。UP-R1 の中核要求は画面証拠として確認できる。
- 時刻表記・frame 番号・comp-local offset の整合が取れており、意味モデルの背骨(共有 clock・nest offset・instance override scope)は一貫している。
- vars の mode 切替は 3 output 全てに action→result が出る、数少ない明確な強み。
- 「shared transport と continuity」は実在ツール比較でも better と評価された。

### 受入を阻害する証拠

- edit / mix の独立 verdict は **fail**。vars は pass_with_findings だが操作面の証拠が不足。
- speed graph が空、nest/comp 面が選択・extent に追従しない、という中核編集操作の破綻が 2 件。
- mix の投影不一致(stale card・fader↔automation 未定義・routing graph の意味不明)。
- 4K/FHD ともに空間配分が「面積を作業へ使う」ではなく空白・重複・clip に割かれている。UP-09 未達。
- clean preview と edit overlay の区別が UI 上成立せず、output を成果物として判定できない。UP-R2 の要求項目が未達。

### 結論

現時点の `4220f7f` は、**状態連続性の骨格は成立しているが、制作環境としての操作面・空間配分・意味整合に major な未達が複数ある**。SA-05 の受入判断としては、#466〜#472 の修正と再評価を経るまで「一つの制作環境として成立」とは言えない。本書は受入/却下の決定ではなく、その判断に必要な証拠の整理である。

## 7. 未検証事項

- **visual-review.sh**: `claude` CLI 依存のため本環境では実行不可。**UNVERIFIED** として記録し、合格扱いしない。
- 4K/FHD の物理的可読性(実 monitor での font size・hit target)は縮小画像のため未検証。
- hover / drag 中 / focus / tooltip / cursor feedback、play/pause の静止以外の状態。
- drag 中の live readout の有無(静止画では判定不能)。
- timeline zoom・edge drag・snapping・keyboard 操作・undo/redo・multi-select・accessibility。
- mix の meter・audio playback、fader→automation の write 意図の仕様確認。
- vars の binding が各 comp の固有時刻で render されるか(該当時刻の frame 未取得)。
- URL/history entry の順序そのもの(状態のみ観測)。
- trim +8f の発生 step との因果(画像系列の起点が既に +8f)。
- agy 評価の限界: 単一モデル・単一 pass の cold review であり、所見の見落とし可能性は残る。

## 8. 証跡一覧

- `manifest.json` — 24 steps / 6 baselines / state snapshot / jsErrors
- `baseline/baseline-{edit,mix,vars}-{4k,fhd}.png` — 6 baseline
- `interact/s{1,2,3,4}-*.png` — 22 操作 screenshot
- `reviews/agy-{edit,mix,vars}-raw.json` — 独立評価の生出力(原文保存)
- `reviews/agy-{edit,mix,vars}-structured.json` — verdict / findings / comparisons / unverified の構造化抽出
- `docs/concept/unified-production/environment-evaluation.md` — 評価条件の正本
- `scripts/mockups/unified/envEval.mts` — probe 実装
