# unified-production #488 是正 — 独立再評価と Major 解消の記録

対象: `release-0-4-0` 上の統合候補 `mockups/unified-production.html`。最終評価対象 commit は §5 の codex review 実施時点の HEAD(証跡 manifest の `headCommit`/`artifactCommit` と一致)。

経緯: PR #465 の独立評価(docs/verification/2026-12-12-unified-production-eval/)で edit/mix が fail、vars が pass_with_findings と判定され、#466〜#472 として Issue 化。本 Issue #488 は recheck2 で残った Major の是正と、統合候補への独立 cold review 再実施を担う。

証跡: 本 directory。`manifest.json` は envEval 27 steps / 6 baseline / JS error 0。`baseline/` 6 枚 + `interact/` 28 枚。評価者には rendered PNG と正本(environment-evaluation.md / workspace-editing.md / meaning-contract.md / spec.md / scenario.md / research 2 件)のみを渡し、実装コンテキストを与えない cold review とした。

## 1. 評価主体と方法

- 第1〜16ラウンド: agy(Antigravity CLI)`claude-sonnet-5-5` による cold review。生出力は `reviews/agy-review-*.json`(verdict/finding/comparison/unverified を構造化保存)。
- 最終ラウンド: codex CLI(`codex exec --output-schema`)。agy の weekly quota 枯渇(Gemini / Claude+GPT とも 0%)と Claude CLI 認証切れのため executor を切替えた。生出力は `reviews/codex-review-*.json`。
- 各ラウンドで envEval を再実行し、証跡を評価対象 commit に一致させてから review した。4K 証跡は dsf 0.5 capture(ネイティブ 4K raster の半分解像度)で、レビュー側の縮小表示と条件を揃えた。

## 2. ラウンド履歴

review JSON は mtime 順。scene は summary/ findings の内容から判定。verdict の `request-changes` は Major 残存を意味する。

| # | review id | scene | verdict | Major 数 | 是正 |
|---|---|---|---|---|---|
| 1 | 5dd6850b | edit | fail | 4 | recheck2 系(下記) |
| 2 | 7de2af4d | edit | pass_with_findings | 4 | 同上 |
| 3 | 32835079 | vars | pass_with_findings | 0 | — |
| 4 | 3bca1506 | mix | pass_with_findings | 3 | recheck2 系 |
| 5 | d56769fa | edit | pass_with_findings | 3 | recheck2 系 |
| 6 | 247fdce5 | mix | pass_with_findings | 4 | recheck2 系 |
| 7 | 34d919d9 | edit | pass_with_findings | 3 | recheck2 系 |
| 8 | d312f9e3 | vars | pass_with_findings | 0 | — |
| 9 | 31acc76b | edit | request-changes | 3 | recheck3 (#493 `784677e`) |
| 10 | add8bf27 | mix | request-changes | 4 | recheck4-5 系 (#494 `ba92021` / #495 `3604bb3`) |
| 11 | 0f942851 | vars(全 scene) | request-changes | 2 | 同上 |
| 12 | dd93854a | mix | request-changes | 3 | recheck6-8 系 (#496 `9718b84` / #497 `5b79e06` / #498 `3d9184d`+`68d411b`) |
| 13 | 1ef43dbc | edit | request-changes | 3 | recheck9 (#499 `500159d`) |
| 14 | 1161f873 | edit | request-changes | 3 | recheck10 (#500 `89e1693`) |
| 15 | a0ff809c | edit | request-changes | 3 | recheck11 (#506 `0ca3377`) |
| 16 | e0469b76 | edit | request-changes | 3 | recheck12 (#507 `4c4d585`) |
| 17 | 61b04e99 | edit | request-changes | 4 | recheck13-14 (#508 系 `a435301`/`87702af`/`b88ac70`) |
| 18 | a118f4d7 | edit | request-changes | 4 | recheck15 (`6d15aa3`) |
| 19 | c6800e02 | edit | request-changes | 3 | recheck16 (`8f783f7`) |
| 20 | f85d1dd8 | — | quota-exhausted | — | 記録のみ |
| 21 | claude-review-edit-1797033415 | edit | pass_with_findings | 4 major + 9 minor/note | claude-minimax round1 (`92b5a1b`/`40632a7` で是正) |
| 22 | claude-review-mix-1797034055 | mix | fail | 7 major + 5 minor/note | 同上 |
| 23 | claude-review-vars-1797034502 | vars | pass_with_findings | 4 major + 8 minor/note | 同上 |
| 24 | claude-review-edit-1797035900 | edit | pass_with_findings | 1 major + 8 minor/note | claude-minimax round2 (`ca53f11` で是正) |
| 25 | claude-review-mix-1797036152 | mix | review-failed | no-json(出力が文途中で打ち切り) | transient — round3 で再実施 |
| 26 | claude-review-vars-1797036408 | vars | pass_with_findings | 2 major + 9 minor/note | claude-minimax round2 (`ca53f11` で是正) |
| 27 | claude-review-edit-1797037188 | edit | pass_with_findings | 4 major + 11 minor/note | claude-minimax round3 (`f478562` で是正) |
| 28 | claude-review-mix-1797037587 | mix | pass_with_findings | 7 major + 10 minor/note | 同上 |
| 29 | claude-review-vars-1797037858 | vars | pass_with_findings | 2 major + 16 minor/note | 同上(現行 build で再検証済み) |
| 30 | claude-review-edit-1797039001 | edit | review-failed | JSON control-char parse error(生出力は .tmp に一部保存、verdict 抽出不能) | round5 で再実施 |
| 31 | claude-review-mix-1797039522 | mix | fail | 6 major + 10 minor/note | claude-minimax round4 (`3a76f70` で是正) |
| 32 | claude-review-vars-1797039813 | vars | pass_with_findings | 4 major + 13 minor/note | 同上(`3a76f70`+`fe68341` で是正) |
| 33 | claude-review-* (round5) | edit/mix/vars | (再評価) | — | §5 |
| 34 | codex-review-* | edit/mix/vars | (最終評価・第2意見) | — | §5 |

quota 枯渇・deferred の試行(75b36237, 0d57fd58, 67aa9f77, 6bab7856, f85d1dd8)も試行記録として保存した。

### claude-minimax round1 の major と是正(21–23)

agy quota 枯渇のため executor を claude-minimax(MiniMax-M3.1-Flash、別モデル系統)へ切替えて実施した cold review。3 scene 全てに major が残り、以下を是正した:

- **mix**: automation 5 lane の value curve が全て上端 flat(line が max 近傍に張り付いていた)→ fixture key 値を lane レンジ中央へ分散。A1 track vol の playhead 値と lane 表示の不整合も解消。device param value 列の ellipsis(EQ「80 Hz / +2.0…」)→ `.area-dev .prop` の value 共有を拡大。compressor の二重 axis label → 冗長 caption を除去。`out L/R` master meter が band の ~75% を占有 → `.mbig` を 620/1100px に cap。routing wire を 1.2px/0.65 → 2px/0.8 へ。channel strip footer の M/S/amode を `.cbtns` 独立行へ分離し pan readout との衝突を解消。monitor/out caption の 4K 衝突 → `.monrow .mlabel` を内容幅へ。
- **edit**: 4K の track/clip/inspector/title/value truncate → inspector section head の wrap 復帰、`Comp local @ shared` を 2 prop へ分割、`Nest … comp` 短縮、pv-text の高さ clip 解消、clip の 4K font/badge 縮小 + 狭 clip での thumb/badge 段階的非表示。comp viewer が comp column の ~21% しか占めなかった → 4K では viewer|curve の side-by-side を縦積みへ変更し comp frame を ~1150px 幅へ(旧 ~826px)。keyframe strip の union diamond が編集中 curve の key と誤読される → curve ごとの hue を付与し foreign key を dim+tint。comp art の文字同士の重なり → cqw のみだった font cap に cqh を追加し wide-short frame での衝突を防止、`vmatte` label を chip 化。
- **vars**: variables panel の 4K truncate(product_name→produ…)→ panel 列を 600–680px へ拡幅、`.vn`/`.vv`/`.vbind` の 4K size 調整、`.bvars` を wrap 許可。output 3 cell の列比(1.5fr/1fr/1fr)と aspect 差による不揃い → 等幅 3 列 + top-align。

### claude-minimax round2 の major と是正(24–26)

round1 是正後の再評価。edit/vars は `pass_with_findings`、mix は executor の出力が JSON を出さず途中終了したため `review-failed`(round3 で再実施)。残った major は以下を是正した(`ca53f11`):

- **edit F01**: key 時刻表記が tooltip `0:03`(tcKey, 秒丸め)・live readout `0:00:02:18`(tcOf)・strip label `0:02:18` で不一致 → key に関わる全表示を `tcKey`(M:SS:FF、frame 精度)へ統一。
- **vars F01**: 4K で output cell 上部の viewer 以外が空白 → 各 cell に per-sequence overview lanes(`overviewRowsHTML` 再利用、`data-ovseek` で shared clock seek 可能)を追加し、空間を実情報で充填。
- **vars F02**: `lt-2 accent=#FF5A1F` の instance override が shared playhead 位置では画面上に出ず scope を観測不能 → envEval に S3-05(locate → screenshot `s3-vars-locate-override.png`)を追加し、override が output に反映される証跡を生成。

### claude-minimax round3 の major と是正(27–29)

round2 是正後の再評価。3 scene 全て `pass_with_findings`。round3 で残った major は以下を是正した(`f478562`):

- **edit F-01**: inspector NEST TRIM の `Shared` prop が render 時点の値で stale → `data-live="sct"` 化し、`Comp local` も `iclo` live kind で追従。
- **edit F-02**: keyframe strip が全 comp curve の union diamond を描き graph/inspector の active curve key 数と不一致 → curve ごとの hue + legend を付与し foreign key を dim・無ラベル化、playhead(`kplay`)を追加。
- **edit F-03**: comp viewer(1123×614)が program viewer(1510×864)より小さい → 4K では comp-split を縦積みに変更 + `syncFrameWidths()` で program/comp の frame 幅を一致(実測 1227×690 で一致を確認)。
- **edit F-04**: 4K が fit 表示のままで情報密度が増えない → timeline zoom(fit/2×/4×)を追加。ruler ticks と lane rows を同期 scroll する `.tl-scroll`/`.tl-inner` 構成とし、clip の container query が zoom で自動的に多くの内訳を表示する。
- **mix MIX-01/02**: mixer band が画面の ~7%・左 1/3 のみ → band 高を 230/240/340px(FHD/中間/4K)へ、video lane も strip 化して帯幅へ分散、fader 20px 化 + 目盛線、pan に中央 marker + 目盛。
- **mix MIX-03**: automation lane に縦振幅軸が読めない → `.ayl`(min/zero/max)を視認可能な size/contrast へ。
- **mix MIX-04**: device 選択が automation lane に反映されない → `S.autoView`(track|device)を追加し device の automatable params を lane 化。routing graph での device 選択(`devsel`)は自動で device view へ切替え、seg で往復可能。device param lane の key drag は既存機構でそのまま編集可能。
- **mix MIX-05**: overview strip が一部 lane のみ → `overviewRowsHTML` が全 lane(空 lane は `empty lane`/`return — fed by sends` placeholder)を描画。
- **mix MIX-06**: mix 面に映像が無い → signal column 下部に live program monitor(`.rmon`、seqArt + playhead/clip live)を追加。
- **mix MIX-07**: 4K routing card が 720px cap で ~40% 空白 → `max-width:none` で signal column 全幅化。
- **vars F01/F02**: round3 review は旧証跡を参照。現行 build で `varlocinst` locate → Master_90s cell が `LowerThird_Brand · lt-2 ·ovr` + accent `#FF5A1F` で描画されることを DOM probe で再検証し、`outClipInfo` に override marker(`·ovr`)を追加して scope を全 surface で識別可能にした。

### claude-minimax round4 の major と是正(30–32)

round3 是正後の再評価(`f478562`/`611663d` 時点の証跡)。mix は `fail`、vars は `pass_with_findings`(major 4)、edit は executor 出力の JSON parse error で verdict 抽出不能(round5 で再実施)。round4 で残った major は以下を是正した(`3a76f70`、証跡再生成 `fe68341`):

- **mix MIX-01**: device param(−12dB)と automation lane(@playhead −24dB)が矛盾して見える → device lane fixture の key 振れ幅を base 値近傍へ縮小し、`autoLanes()` が各 lane に param の base 値を載せ、lane range 表記を `min–max unit · base <値>` 化。device panel に AUTOMATION 節(base / @playhead の対表記)を追加し、panel と lane が同一値系を指すことを明示。
- **mix MIX-02**: compressor transfer curve が threshold/ratio を読み取りにくい → 入力レベル marker(`in −6→−X.X`)と `thr −12dB · 2.5:1` knee label を追加し、信号が実際に乗る位置を曲線上に表示。
- **mix MIX-03**: FHD SIGNAL chain の node 収まり → DOM probe で clip 無しを確認済み。`.rnode .rs` に ellipsis + `title` で全文到達可能化(保険)。
- **mix MIX-04**: device panel の params 下 ~220px の空白 → `.dauto-sec` を `margin-top:auto` で panel 下端へ pin し、automation readout が余剰高を所有。
- **mix MIX-05**: MST strip の単位なし readout("1.1")→ channel/master strip の値に `dB` 単位を付与。
- **mix MIX-06**: overview clip 名 truncate → `title` 属性で全文、container query で src span 早期非表示 + 狭幅時の font/padding 縮小。
- **vars F1**: instance override が vars 以外の surface で識別不能 → `compArt` が override 保持 instance に `.ovrchip`(例 `lt-2 · accent override`)を描画、mix overview の `.auc-clip` に `.ovr` badge(edit timeline の `.ovrbadge` と同じ signal)。
- **vars F2**: `N comps` counter と BINDINGS list が不整合・変数→target の対応が無い → `varComps` を廃し `varTargets`(var→comp→target)へ一本化。counter・title・BINDINGS list が全て同一 map から導出。あわせて `varTypes` を追加し color 変数の swatch 判定を型ベース化。
- **vars F3**: 単一 ruler が vars panel 下にまたがり anchor 不整合 → 各 output cell の `.ovzone` に per-sequence local ruler(`.ovruler`/`.ovtick`、name 列 offset を `.auc-row` と一致)を追加し、共有 clock ruler は outputs 列のみに grid area を限定。
- **vars F5(証跡)**: round-trip capture が shared 0:01:16:01 で cutdown 2 面が `out of derived range` → envEval に S3-06(shared clock を全 output 範囲 ~0:00:40 へ戻す)を追加し S4 系 capture を全 deliverable live の状態で取得。
- **副次 minor**: device lane label の `Comp ·`→`Compressor ·`(composition の comp と区別)、A4 Reverb の命名統一(channel/lane/device で `A4 Reverb`)、drag 中の automation readout が @playhead 値を隠す問題を `· @<env>` 併記で解消、vars の重複 JP/EN seg を撤去し header `#modeswitch` に per-mode dirty dot を集約、変数行に型表示を追加。

## 3. 是正の要約(recheck2〜16)

個別 Major の全文と disposition は各 review JSON と対応 commit を参照。テーマ別の要約:

- **4K/FHD の空間配分と可読性**(最も反復した Major 群): type token の段階的引き上げ(最終的に FHD 比 ~2.6x)、inspector 拡幅(最終 4K で ~2/3 幅相当まで再配分)、lane/clip の flex 配分と頭部・内容の truncate 解消、comp viewer の高さと 4K ネイティブ capture、value 軸 label(.cky)追加、graph/keyframe strip の高さと caption 衝突解消。
- **操作の action→result**: nest trim の readout/extent 追従、edge trim handle、curve key drag の live readout + inspector 連動、speed graph の軸・編集面、trim 値(span/head/tail frame)の検証可能性。
- **状態・投影の整合**: comp-local vs sequence 時刻の badge/pinned 表現、selection→inspector/layers/comp の追従、nest clip の instance-first 表示、program viewer の extent 外状態の明示。
- **mix 面**: device 編集の chain card 伝播、fader↔automation の単一パラメータモデル、routing graph の port/wire/arrow、channel strip の固定幅化と `.m-side` 吸収、FHD strip コントロールの実用サイズ化、arrival 選択状態の整合(EQ device 表示と status の一致)。

## 4. 残存 minor(最終 review 時点で未解消のもの)

- curve/speed graph: drag readout が key から離れている、post-drag と live の差が小さい、speed graph が実質 read-only に見える、inspector に選択 key の数値が出ない場面がある。
- 時刻表記の重複(top bar / viewer chip / footer / status bar で 5〜6 箇所)と footer 2 段の冗長さ。
- 空 lane の高さ配分、timeline 密度(clip 名 truncate が残る場面)。
- program/comp viewer が編集操作後に pixel 差分を持たない場面がある(意味モデル上は正しい非変化だが、証跡として変化が見えない)。
- 4K で一部の secondary text が依然小さいとの指摘が最終ラウンドでも出た場合は §5 で処理する。

## 5. 最終独立評価(統合候補 cold review)

<!-- CODEX-VERDICT -->

(本節は codex review 完了後に記入する)

## 6. 未検証事項

- `scripts/quality/visual-review.sh` は claude CLI 依存のため本環境では UNVERIFIED。
- 4K/FHD の物理的可読性(実 monitor での font size・hit target)は縮小画像のため未検証。
- hover / drag 中 / focus / tooltip の静止画以外の状態、keyboard 操作、undo/redo、accessibility。
- mix の meter・audio playback の実挙動。
- agy/codex いずれも単一モデルの cold review であり、見落としの可能性は残る。最終判定は人間受入(SA-05)に委ねる。

## 7. 証跡一覧

- `manifest.json` — 28 steps / 6 baselines / state snapshot / jsErrors=0(`headCommit`=`artifactCommit`=評価対象 commit)
- `baseline/baseline-{edit,mix,vars}-{4k,fhd}.png`
- `interact/s{1,2,3,4}-*.png` — 28 操作 screenshot
- `reviews/agy-review-*.json` — ラウンド別の独立評価原文(構造化)
- `reviews/codex-review-*.json` — 最終評価の原文(構造化)
- `docs/verification/2026-12-12-unified-production-remediation/` — Issue 単位(#466〜#472, #482〜#484)の局所検証証跡
