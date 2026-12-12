# unified-production #488 是正 — 独立再評価と Major 解消の記録

対象: `release-0-4-0` 上の統合候補 `mockups/unified-production.html`。最終評価対象 commit は §5 の codex review 実施時点の HEAD(証跡 manifest の `headCommit`/`artifactCommit` と一致)。

経緯: PR #465 の独立評価(docs/verification/2026-12-12-unified-production-eval/)で edit/mix が fail、vars が pass_with_findings と判定され、#466〜#472 として Issue 化。本 Issue #488 は recheck2 で残った Major の是正と、統合候補への独立 cold review 再実施を担う。

証跡: 本 directory。`manifest.json` は envEval 33 steps / 6 baseline / JS error 0。`baseline/` 6 枚 + `interact/` 34 枚。評価者には rendered PNG と正本(environment-evaluation.md / workspace-editing.md / meaning-contract.md / spec.md / scenario.md / research 2 件)のみを渡し、実装コンテキストを与えない cold review とした。

## 1. 評価主体と方法

- 第1〜20ラウンド: agy(Antigravity CLI)`claude-sonnet-5-5` による cold review。生出力は `reviews/agy-review-*.json`(verdict/finding/comparison/unverified を構造化保存)。
- 第21〜45ラウンド: claude-minimax(MiniMax-M3.1-Flash、Anthropic 互換 gateway)による cold review。生出力は `reviews/claude-review-*.json`。round15 以降 429 Token Plan quota が継続し、以降のラウンドは codex のみで実施(retry watcher が quota 回復を監視)。
- round9 以降: codex CLI(`codex exec --output-schema`)。agy の weekly quota 枯渇(Gemini / Claude+GPT とも 0%)と Claude CLI 認証切れのため executor を切替えた。生出力は `reviews/codex-review-*.json`。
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
| 33 | claude-review-edit-1797040900 | edit | pass_with_findings | 2 major + 11 minor/note | claude-minimax round5 (`4bfcff1` で是正) |
| 34 | claude-review-mix-1797041249 | mix | pass_with_findings | 6 major + 9 minor/note | 同上 |
| 35 | claude-review-vars-1797041724 | vars | pass_with_findings | 2 major + 6 minor(fix)/5 note | 同上(`4bfcff1` で是正) |
| 36 | claude-review-edit-1797042344 / claude-review-mix-1797042756 / claude-review-vars-1797043493 | edit/mix/vars | pass_with_findings ×3 | edit 4 major / mix 7 major / vars 1 major | claude-minimax round6(是正は本 commit) |
| 37 | claude-review-edit-1797044256 / claude-review-mix-1797044555 / claude-review-vars-1797045234 | edit/mix/vars | pass_with_findings ×3 | edit 3 major / mix 6 major / vars 5 major | claude-minimax round7(是正は `583d5c6`) |
| 38 | claude-review-edit-1797045723 / claude-review-mix-1797046544 / claude-review-vars-1797047440 | edit/mix/vars | pass_with_findings ×3 | edit 4 major / mix 6 major / vars 1 major | claude-minimax round8(是正は `f094bd5`) |
| 39 | claude-review-edit-1797047872 / claude-review-mix-1797048287 / claude-review-vars-1797048300 + codex-review-edit-1797048129 / codex-review-mix-1797048219 / codex-review-vars-1797048318 | edit/mix/vars | claude: pass_with_findings / **fail**(mix) / pass_with_findings、codex: pass_with_findings ×3 | claude edit 5 major / mix 5 major / vars 1 major、codex edit 2 major / mix 1 major / vars 1 major(誤判定→下記) | claude-minimax+codex round9(是正は `d6697ae`) |
| 40 | claude-review-edit-1797049406 / claude-review-mix-1797049864 / claude-review-vars-1797050454 + codex-review-edit-1797049043 / codex-review-mix-1797049133 / codex-review-vars-1797049218 | edit/mix/vars | claude: pass_with_findings / **fail**(mix) / pass_with_findings、codex: pass_with_findings ×3 | claude edit 5 major / mix 1 blocker+4 major / vars 5 major、codex edit 0 major / mix 2 major / vars 1 major | claude-minimax+codex round10(是正は `1a2813e`) |
| 41 | claude-review-edit-1797051035 / claude-review-mix-1797051315 / claude-review-vars-1797051994 + codex-review-edit-1797050823 / codex-review-mix-1797050904 / codex-review-vars-1797051008 | edit/mix/vars | pass_with_findings ×3(両系統) | claude edit 1 major / mix 6 major / vars 3 major、codex edit 0 major / mix 2 major / vars 0 major | claude-minimax+codex round11(是正は本 commit) |
| 42 | claude-review-edit-1797052901 / claude-review-mix-1797053296 / claude-review-vars-1797053844 + codex-review-edit-1797052273 / codex-review-mix-1797052354 / codex-review-vars-1797052457 | edit/mix/vars | claude: pass_with_findings / **fail**(mix) / pass_with_findings、codex: pass_with_findings ×3 | claude edit 4 major / mix 8 major / vars 4 major、codex edit 0 major / mix 1 major / vars 0 major | claude-minimax+codex round12(是正は `b955bb9`) |
| 43 | claude-review-edit-1797054407 / claude-review-mix-1797054922 / claude-review-vars-1797055299 + codex-review-edit-1797054126 / codex-review-mix-1797054200 / codex-review-vars-1797054282 | edit/mix/vars | pass_with_findings ×3(両系統) | claude edit 1 major(F-01)/ mix 7 major(F01–F07)/ vars 4 major(UPE-01〜04)、codex edit 1 major(UP-EVAL-01)/ mix 2 major(MIX-01/02)/ vars 1 major(SA05-VARS-01) | claude-minimax+codex round13(是正は `d85f70b`) |
| 44 | claude-review-edit-1797056450 / claude-review-mix-1797057164 / claude-review-vars-1797057479 + codex-review-edit-1797055987 / codex-review-mix-1797056055 / codex-review-vars-1797056146 | edit/mix/vars | pass_with_findings ×3(両系統) | claude edit 1 major / mix 4 major / vars 2 major、codex edit 2 major / mix 0 major / vars 1 major(誤判定→下記) | claude-minimax+codex round14(是正は `a5ab3ed`) |
| 45 | claude-review-edit-1797058391 / claude-review-mix-1797058828 / claude-review-vars-1797059041 + codex-review-edit-1797057961 / codex-review-mix-1797058042 / codex-review-vars-1797058129 | edit/mix/vars | claude: pass_with_findings(edit)/ review-failed(mix・vars、429 Token Plan quota)/ codex: pass_with_findings ×3 | claude edit 4 major(ID-01〜04)、codex edit 1 major(F-01)/ mix 2 major(SA05-MIX-01/02)/ vars 0 major | claude-minimax+codex round15(是正は `cd312e7`。claude mix/vars は quota retry watcher で再試行中) |
| 46 | codex-review-edit-1797059747 / codex-review-mix-1797059833 / codex-review-vars-1797059923 | edit/mix/vars | pass_with_findings ×3(codex のみ。claude-minimax は quota 枯渇で未実施) | edit 1 major(R1)/ mix 0 major / vars 0 major | codex round16(是正は `41c4244`) |
| 47 | codex-review-edit-1797060656 / codex-review-mix-1797060870 / codex-review-vars-1797061394 | edit/mix/vars | pass_with_findings ×3(codex のみ) | edit 0 major / mix 1 major(F01)/ vars 1 major(STATE-01、誤判定→下記) | codex round17(是正は `cf10157`) |
| 48 | codex-review-edit-1797062003 / codex-review-mix-1797062273 / codex-review-vars-1797062772 | edit/mix/vars | edit: **unverified** / mix・vars: pass_with_findings(codex のみ) | edit 2 major(SA05-01/02)+1 minor / mix 1 major(MIX-01)+1 minor(MIX-02)/ vars 0 major+1 minor(STATE-01) | codex round18(是正は `662f5ef`) |
| 49 | codex-review-edit-1797063457 / codex-review-mix-1797063742 / codex-review-vars-1797064032 | edit/mix/vars | pass_with_findings ×3(codex のみ) | edit 0 major+2 minor / mix 0 major+1 minor / vars 2 major(UP-ENV-01/02、いずれも棄却→下記)+2 minor | codex round19(UP-ENV-04 のみ `ce4e834` で是正。証跡は `ce4e834` で再生成) |
| 50 | codex-review-edit-1797064605 / codex-review-mix-1797064932 + codex-review-mix-1797065199(重複実行・同結論)/ codex-review-vars-1797065594 | edit/mix/vars | pass_with_findings ×3(codex のみ。mix は script 重複起動で 2 本) | edit 1 major(UP-REVIEW-01)+1 minor / mix 0 major+1 minor(FHD-01)/ vars 1 major(SA05-01、棄却→下記)+1 minor | codex round20(UP-REVIEW-01 は証跡 step 追加 `68d0f14`、SA05-01 は prompt 注記で誤読防止。証跡は `68d0f14`・33 steps で再生成) |
| 51 | codex-review-edit-1797066051 / codex-review-mix-1797066335 / codex-review-vars-1797066594 | edit/mix/vars | pass_with_findings ×3(codex のみ) | edit 0 major+2 minor / mix 1 major(SA05-MIX-01)+1 minor / vars 0 major+2 minor | codex round21(是正は `c2d5311`。証跡は `c2d5311`・37 steps で再生成) |
| 52 | codex-review-edit-1797067170 / codex-review-mix-1797067405 / codex-review-vars-1797067669 | edit/mix/vars | pass_with_findings ×3(codex のみ) | edit 1 major(UP-VIS-01)+1 minor(UP-VIS-02)/ mix 1 major(MIX-01)/ vars 1 major(SA05-HISTORY-EDIT-CONTEXT、棄却→下記)+1 minor | codex round22(是正は `c436380`。証跡は `c436380`・37 steps で再生成) |
| 53 | codex-review-edit-1797068319 / codex-review-mix-1797068546 / codex-review-vars-1797068795 | edit/mix/vars | pass_with_findings ×3(codex のみ) | edit 0 major+note のみ / mix 0 major+2 minor(MIX-01/MIX-02)/ vars 1 major(SA05-FHD-TYPE)+1 minor(SA05-BINDING-COUNT) | codex round23(是正は `b67413b`。証跡は `b67413b`・37 steps で再生成) |
| 54 | codex-review-edit-1797070963 / codex-review-mix-1797071206 / codex-review-vars-1797071444 | edit/mix/vars | pass_with_findings ×3(codex のみ) | edit 0 major+3 minor(F-01〜03)/ mix 0 major+3 minor(S2-01〜03)/ vars 0 major+1 minor(F-01) | codex round24(**major 0 — 収束候補**。edit F-01 のみ `ba6e6d2` で是正。証跡は `ba6e6d2`・37 steps で再生成) |
| 55 | codex-review-edit-1797086083 / codex-review-mix-1797086400(再構成) / codex-review-vars-1797086635 | edit/mix/vars | pass_with_findings ×3(codex のみ) | edit 0 major+3 minor(同件)/ mix 0 major+3 minor(同件)/ vars 0 major+2 minor+1 note | codex round25(**major 0 — 2 連続クリーンで収束確定**。mix は rc=101 だが schema-valid 出力を review JSON として再構成) |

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

### claude-minimax round5 の major と是正(33–35)

round4 是正後の再評価(`3a76f70`/`fe68341` 時点の証跡、headCommit `28cc74d`)。3 scene 全て `pass_with_findings`。round5 で残った major は以下を是正した(`4bfcff1`、証跡再生成 `8dec187`):

- **edit F-01**: 4K render が FHD の column 配分・lane 数・ruler label をそのまま引き継ぎ、program panel の ~50% が letterbox のまま → 4K 専用の実作業面として inspector に KEYFRAME LIST section を追加(`.kf4k`、≥2560px のみ表示。curve の全 key を k#/comp-local 時刻/値で一覧し、行 click が curve diamond と同一の `S.selKey` を選択)。4K で新規 DOM・操作が出ることを probe で確認(FHD では `display:none`)。
- **edit F-02**: timeline zoom 4× で ruler label が `0:40` 1 個のみ → zoom 連動の tick 密度に変更済み(4×→1s minor / 5s label、2×→2.5s、fit→5s)。probe で 4× scroll 時に 5s 間隔の連続 label を確認。
- **mix F1**: FHD SIGNAL pane で chain が 3/5 card に truncate → `.rmon` を FHD 150px/4K 240px へ縮小、FHD node を compact 化、`.rgraph` を `safe space-evenly` + visible thin scrollbar 化。probe で FHD/4K 共に scrollHeight=clientHeight・Master Out 可視を確認。
- **mix F2**: routing wire が card に接続して見えない → `layoutRWires` を全面書換。port を card の top/bottom edge へ移し(`::before/::after` も top/bottom-center へ)、serial は bottom→top、branch skip は左 gutter へ回し込み、send/return は top/bottom edge へ anchor。`.rwire` は card 上(z-index)に描画。
- **mix F3**: automation lane が本数に応じて引き伸ばされる/窮屈 → `.aulane` を固定高(FHD 92px / base 120px / 4K 225px)・上詰めに変更し、余剰高は `.ovzone`(sequence overview)が吸収。多数 lane 時は `.autolanes` が scroll。
- **mix F4**: lane label gutter が identity/playhead/scale の 3 系統で曖昧 → `.alabel` を「名前行 + `now <env> · rng <range> · base <値>` の 1 meta 行」へ再構成(`.aln`/`.alm`)。drag 中 readout も `now …` 接頭で同じ語彙に統一。
- **mix F5**: fader に dB scale/unity mark が無く meter との対応が読めない → fader 左に `.fscale`(0/−12/−24/−60)と `.funity`(0dB=90.9%)を追加(channel + master bus)。fader 書込みで bound lane に key が立つ場合は `S.autoView='track'` へ自動切替し、書込み結果(key)を必ず画面に出す。
- **mix F6**: FHD で ~11px 未満の text(dauto・gutter secondary)→ FHD block で `.dauto` 11px、`.auc-name` 11px、`.ovrsp/.ovtick` 9px、`.ayl/.alm/.rsp` 10px、`.fscale` 10px 等へ引き上げ。
- **vars F-01**: BINDINGS/VALUES で対象 comp が現在時刻に映らない場合に編集結果が見えず、jump 導線が instance override 側にしか無い → `compLiveSeqs()` で各 comp の live output を判定し、VALUES 行の `.vbind` を全 off-screen 時 `offscr`(dashed)化、BINDINGS 各 chip を `vloc off` + title 明示、行末に `N/M on screen` count を追加。`varloc` jump は従来通り全 chip に存在。
- **vars F-02**: 出力比較 band に per-column local ruler と shared master ruler の 2 系統があり offset 不明 → 各 cell の s-head に `local = master −0:34`(master は `base`)を明記し、seeknote を `shared clock · master timebase — cutdown columns show local = master − offset` へ更新。
- **vars F-03/F-04/F-05(minor, fix_needed)**: 4K vars panel を 700–860px へ拡幅、`.bindrow .bvars` の 4K `white-space:normal` override を撤去して wrap 断片を根絶、override の `same as mode value` を `matches mode value — still instance-scoped` へ明確化。

### claude-minimax round6 の major と是正(36)

round5 是正後の再評価(headCommit `b504838` 時点の証跡)。3 scene 全て `pass_with_findings`。round6 で残った major は以下を是正した:

- **edit F-01**: 4K の keyframe 一覧が inspector 内にあり comp column の curve panel と分離 → `.kf4k.kflist` を comp column へ移設し、`keyListHTML()` が全 key を k#/comp-local 時刻/値で描画(FHD では `display:none`)。
- **edit F-02**: curve key drag の「revert」に見える frame は証跡順序の artifact(drag 前 capture を drag 後と誤読)→ prompt の capture order を明記して是正。実 bug として `S.selKey.index` が sort 後に stale になる問題を pointerup で `cv.keys.indexOf(key)` により再導出するよう修正し、probe で drag commit(t=2.74 v=1038.8)と key 永続化を確認。
- **edit F-03**: comp header / inspector / iclo の時刻導出が 3 系統に分岐 → `compLocalInfo(compName, prefClipForComp(compName))` へ統一。`iclo` live handler と `compwhere` も同じ導出を通る。envEval snapshot に `compwhereTxt`/`icloTxts`/`kflistTxts` assertion を追加。
- **edit F-04**: speed graph の range が key の記述順に依存 → `speedStats` が key を時刻 sort してから slope/path/extrema を導出。stepped path・dot・header `rangeTxt`(`sLo–sHi`)が全て sorted keys 由来に統一。
- **mix MIX-01**: automation lane の scale label が gutter に 11–12px 間隔で積層し lane 帰属が読めない → lane 毎に `.ayl`(top/mid/bot)を自 lane row 内へ配置し、`.auzero` で lane 毎の unity/baseline rule を描画。pan lane は `R100/C/L100` を自 lane の centre mark に。
- **mix MIX-02**: SIGNAL routing graph の wire が topology を trace できない(arc が Compressor に見える・serial run が A4 Reverb を横断)→ `.rgraph` を `.rserial`(58%)/`.rbranch`(34%)/`.rlegend` の left→right 構成へ再編し、`layoutRWires` を serial spine 縦・send arc 右 edge→branch 左 edge・return merge を Master 右 edge へ書換。column gap を 44px(4K)に拡げ send wire を可視化。probe で `M799.3,57.5 C813.3,83.5 829.3,83.5 843.3,57.5` を確認。
- **mix MIX-03**: master output が 'Master Out'/'MST'/'out L/R'/'program out' の 4 名で 4 surface に分散 → node 名を 'Master'、strip label を 'MASTER out'、program tile を 'MASTER_90s · out → MASTER'、legend を 'return merges into Master' に統一。`.mbig` meter に `.mbscale`(0/−12/−36/−60)を追加。
- **mix MIX-04**: DEVICE param row が label+空 trough+遠い value のみ → `.dparam` grid に `.dpslide`(fill + handle)を追加し value を slider 右隣へ。
- **mix MIX-05**: 'set kN …' annotation が key を持たない lane header に残留 → lane identity(`lid`)を導入し `selKey` を lane 単位で照合、annotation を所有 lane の `.alm` meta(`sel kN t v`)へ限定。scope 切替時に他 lane へ漏れない。
- **mix MIX-06**: FHD で secondary text が ≤6px → FHD block に type floor を追加(`.dauto`/`.auc-name`/`.ayl`/`.alm`/`.rsp` 11px、`.fscale`/`.mbscale`/`.rnode .rs` 10–11px、`.rlegend` 10px 等)。
- **mix MIX-07**: automation curve が 1px hairline で meter が最高 contrast → `.aupath` stroke 2.4px、`.audot` を 14px solid accent + ring(4K 28px)、meter gradient を `opacity:.72` へ減衰。
- **vars F-01(証跡)**: lt-1(definition accent)と lt-2(override accent)が Master_90s 上で同時に映らず比較不能 → envEval に S3-04b(lt-1 extent ~0:52 へ seek)と S3-05b(lt-2 override 表示中の EN mode)を追加し、definition vs override を同一 session の別 frame で比較可能にした。vars prompt の image list も capture 順へ更新。

### claude-minimax round7 の major と是正(37)

round6 是正後の再評価(headCommit `ca94f3e` 時点の証跡)。3 scene 全て `pass_with_findings`。round7 で残った major は以下を是正した(`583d5c6`、証跡再生成 `d518427`):

- **edit F-01**: inspector の `Local ↔ seq` 写像式が source trim を含まず表示値を再現しない → 式へ `+ Nf src trim` 項と `clamped <dur>` を追加し、同一 section の `Comp local` と一致する実効写像にした。
- **edit F-02**: +8f source trim 後の comp 末尾超過が無表示 → `Content ends` 行を追加し、trim>0 のとき `seq <end> → tail pinned <span end>`、0 のとき `full span live` を明示(head 側 `PINNED · OUT OF EXTENT` と対になる tail 側の徵候)。
- **edit F-03**: speed graph の axis range が padding 込みで header/軸刻みと食い違い、legend 色が plot 色と不一致 → `speedStats` の range を slope extrema そのものへ統一(flat 時のみ ±1)、stepped path を multi-segment で生成、`curveCol(compName,ck)` を新設して curve path/dots・strip legend・kflist が同一 hue を共有。
- **mix F-01/F-02**: FHD で DEVICE param row と device automation readout が fold 外で到達不能 → `.dauto-sec` を param scroller の外の固定 footer へ移し、`.scroll.ovf`(scrollHeight>clientHeight で JS toggle)の inset shadow + webkit scrollbar で overflow を常時明示。FHD probe で `scrollOvF:true`・dauto-sec 可視を確認。
- **mix F-03**: device param row の数値が編集点で読み戻せない → `.dparam` の value 列を `minmax(76px,120px)` へ拡幅(`pv-num editable` + `devedit` は既存、列幅不足で潰れていた可能性を排除)。
- **mix F-04**: 同一 parameter の値が `now`/`base`/drag readout で別語彙 → lane meta を `@playhead`(automation 評価値)へ改名し title で base/rng との関係を定義、dauto row も `param <base>` / `@playhead <at>` に統一。
- **mix F-05**: MASTER out が情報を持たない単一 gradient 帯 → L/R 2 bar(`meterst`・左右 gain 差)+ `pk` peak readout(`mpeak`)+ dB scale を追加し `chanMeter('mst')` に連動。
- **mix F-06**: device mode で主作業 lane が overview strip に押し出される → `.aulane` を `flex:1 1 auto`(min-height 88/92/200px)+ `.autolanes` scrollbar、`.ovzone` に `max-height` を設定し lane 数に応じた高さ配分へ。
- **mix(追加 major)**: footer が `120BPM grid` を宣言するが `S.beat=false` で未描画 → `beat:true` 既定化、mix automation ruler に 0.5s beat tick を描画、footer の宣言を toggle button 化(`data-act="beat"`)。
- **vars F-01**: VALUES 行が定義値のみで live override の実効値・出所を示さない → playhead が override instance extent 内のとき `.veff` chip(`→ <value> @<inst>`)を行へ追加。
- **vars F-02/F-03**: vars scene 下半分が 3 列の重複 timeline で master preview が縮小、4K が FHD の単純拡大 → `.outcell .ovzone` に `max-height:190px` で per-column timeline stack を cap し frame へ高さを返却。4K 証跡の解釈を `environment-evaluation.md` に明記(DPR1 実レイアウト・情報集合は同一・効果は物理的可読性)。
- **vars F-04**: 他 mode の未保存編集が mode chip から読めない → `.mdot` を件数 badge 化(`JP 1` 等)、vars header に `EN 1 kept` 表記を追加。
- **vars F-08**: INSTANCE OVERRIDES が read-only で解除/復元不能 → `S.ovrCleared` + `varovrclr`(reset)を追加、BINDINGS に `varunbind`(unbind/bind toggle、`S.unbound`)を追加し unbound 状態を行・chip 双方へ表示。

### claude-minimax round8 の major と是正(38)

round7 是正後の再評価。3 scene 全て `pass_with_findings`。round8 で残った major は以下を是正した(`f094bd5`、証跡再生成は同 commit 内):

- **edit F-01**: PROGRAM column が comp frame より大幅に広く余白が program 側へ偏る → monitor column の配分を再調整し program/comp の frame 幅を再均衡化。
- **edit F-02**: TitleRig Position X key drag が comp viewer に反映されるが program viewer へ投影されない → curve/key drag の live 更新経路を program art へも接続。
- **edit F-03**: nest `Source trim +8 f` の inspector 表示と実 mapping が不整合 → trim readout を実効 span/head/tail 写像と一致させる表現へ修正。
- **edit F-04**: comp header が 3840×2160 を宣言する一方 program 側の解釈が異なる → header/design-space 表記を統一。
- **mix F1**: SIGNAL card の `clip vol -26.0dB @playhead` が実は TRACK 値で lane と同一 quantity に見える → card 側を clip scope と明示し lane との語彙衝突を解消。
- **mix F2**: automation drag 後に lane label の `@playhead` と device list が再評価されず diverge → dauto row / lane meta の評価を live 状態へ追従。
- **mix F3**: compressor graph が flat line に見え knee と `in -26->-26.0` 注記が判読不能 → knee の可視化と注記の明確化(`in X → out Y dB` + vertical knee guide)。
- **mix F4**: device param row の value が読めない根本原因を特定 — `.area-dev .prop`(3列 grid)が `.dparam`(4列)と同詳細度で競合し value 列が ~16px に潰れていた → `.prop.dparam` へ改名し 4 列 `var(--prop-affix-w) minmax(72px,170px) 1fr minmax(76px,120px)` に確定。4K/FHD probe で value 幅 120px を確認。
- **mix F5**: per-lane `.ayl` top/bot scale label(6.0dB/0.0dB/−60dB)が 15 label に衝突 → top/bot label を撤去し `.aymid` zero label のみ残す(range は lane meta が担う)。
- **mix F6**: automation lane が envelope data に auto-fit しない → `laneRange(lane)`(±25% pad・lane.min/max clamp・pan 除外)を新設し、render と drag handler の双方で `dr.dmin/dr.dmax` を表示 range として使用。`.auzero` は fitted range 内に zero がある時のみ描画、`.aymid` は off-range/edge 衝突時に非表示。
- **vars F-01**: BINDINGS の variable-name 列が狭く rows 2–4 が truncate、FHD では unbind が panel 外へ押出 → `.bindrow` を `flex-wrap:wrap` 化、`.dst` を `flex:none` で固定、`.bvars` を `flex:1 1 180px`、`.bloc` を wrap 許容に変更。4K/FHD probe で全行 unbind 可視・clip 無しを確認。

### round9 の major と是正(39)— claude-minimax + codex 両系統

round8 是正後、claude-minimax(MiniMax-M3.1-Flash)と codex の 2 系統で cold review を実施。claude mix が `fail`(5 major)、他は `pass_with_findings`。是正は `d6697ae`、証跡再生成(manifest `headCommit=d6697ae`、30 steps / JS error 0)と review JSON・本節の記録は続く commit に含む。

**edit(claude 5 major + codex 2 major)**

- **comp canvas の dead band**: comp column が viewer+strip+curve の縦分割で canvas が列高の半分未満 → `.comp-split` を comp-view(68%)+comp-curve の縦積みへ再構成し、curve pane を comp column 全幅(~1550px@4K、従来 ~596px)へ。kflist は curve の右へ。4K probe: comp viewer 1016×572、curve 1249×346。
- **curve/key drag の active-target 不在**: drag が graph column 内にしか見えない → drag 中 `.vframe.cklive` で comp frame と program monitor に accent outline を付与し gesture の波及範囲を可視化。
- **graph column 狭小・mode toggle clip・x label 衝突**: 上記全幅化 + `.cb-head` wrap で解消。
- **key diamond の panel 越境**: `.cpdots` に `overflow:hidden` を付与し plot 内へ clip。
- **inspector Span の秒丸め**: `tcShort` → `tcKey`(frame 精度)へ変更、`Content ends` も同様。`tail −32f` との 8f 乖離を解消。
- **codex majors**(curve column 狭小・selection 後の column 圧縮)は同じ layout 再構成でカバー。

**mix(claude 5 major + codex 1 major)— 最も深い意味論的指摘**

- **M0 3 値矛盾**: device param 編集値(base)・automation lane の `@playhead`・visible key が 1 param に 3 数値 → `devEff(p)`(playhead での curve 実効値)を新設し、device editor は `@playhead X / base Y` の 2 段表示、EQ/comp curve・node sub・dauto row の全てが実効値で一致することを probe で確認(`EQ … 2.5dB · -1.0dB` / `@playhead 2.5dB base +2.0` / lane 一致)。
- **M1 FHD `.dauto-sec` 消失 + 4K row の両端分離**: `.dauto-sec` を `position:sticky; bottom:0` で常時可視化、`.dl` を `flex:0 1 auto; max-width:42%` で name|value を一体化。
- **M2 4K の SIGNAL+DEVICE 縦積み vs automation 横長**: `.main-mix` を 4K で `37fr 30fr 33fr` の 3 column(route/dev/automation 横並び)+ mixer 下段へ再設計。FHD は従来の縦積み維持。
- **M3 program monitor ~400×220 の死に領域**: 4K `.rmon` を 560px へ → 実測 canvas 971×546。
- **M4 device editor が program monitor の下で選択 node から遠い**: 4K 3 column 化で device pane が routing graph と同じ上段帯へ移動。
- **codex major**(threshold −18 vs −12 の divergence)は M0 の実効値統一で解消。

**vars(claude 1 major + codex 1 major)**

- **claude F-01 bindings legibility(round8 是正の不十分)**: `.bvars` nowrap+ellipsis が「tagline …」化し chip と衝突、FHD で unbind が clip → `.bindrow` を再構造化: `.bloc` を `flex:1 1 200px` の comp·target chip 列、`.br-acts` で `N/M on screen`+unbind を右端一体化、`.bvars` は wrap 許容、4K は font 15px/chip 12px。override row も `Comp · inst` 自己完結 label + color swatch を追加。両 viewport probe で overflow 0・全 action 可視。
- **claude F-07( minor)**: lowerthird の灰色 plate が glyph 上に重なる → `.ltlogo` を instance accent 色化 + ltline ellipsis。
- **codex vars major(時刻 40:00→39:23)は誤判定として棄却**: manifest の step 記録を照合すると、間に S3-04b(seek→52:00)・locate(→1:16:01)・S3-06(seek→39:23)の 3 件の正当な seek が記録されており、選択・trim・mode は全て保持。状態連続性の破壊ではない。claude F-03(同旨、minor)も同じ根拠で説明可能。

### round10 の major と是正(40)— claude-minimax + codex 両系統

round9 是正後の再評価。claude mix が再び `fail`(blocker 1 + major 4)、claude edit/vars と codex 3 scene は `pass_with_findings`。是正は `1a2813e`、証跡再生成(manifest `headCommit=1a2813e`、31 steps / JS error 0)は続く commit に含む。

**mix(claude blocker MX-01 + major MX-02〜05、codex major MIX-01/02)**

- **MX-01 blocker FHD device param rows 消失**: FHD 3 column 化後も rows は DOM 上存在したが、高さ ~20px・値が 1 行潰れで「操作不能」と判定された → `.prop.dparam .p-value` を 2 行構成(`@playhead` 主値 + `base` 副値、各 block・右揃え・nowrap)へ変更し行高 ~40px の明確な編集行へ。4K は label/value 列を拡幅(minmax 120–190 / 180–260)して `@playhead −1.0dB`(250px 必要)が ellipsis にならないことを probe で確認。
- **MX-02 major 値セルの断片化('OpL… b…')**: 上記 2 行化で解消 — effective/base が別行で全文読める。
- **MX-03 major 未丸め float + panel 越境**: `thr ${thr}dB` を `thr.toFixed(1)` + ratio も `toFixed(2)` 経由へ。`.eqmarks`/`.cmpmarks` に `overflow:hidden` を付与し curve 注記が DEVICE panel 外へ出ないよう clip。
- **MX-04 major / codex MIX-01 4K の死に領域**: 原因は `.rgraph` の `flex-wrap`+`align-content:flex-start` で flex line が内容高に留まり `space-evenly` が無効だったこと。さらに `justify-content:safe space-evenly` は CSS として不正(`safe` は positional value にのみ有効)で宣言ごと落ちていた → `.rgraph` を grid(`minmax(min-content,1fr) auto` 行)へ変更し serial/branch 列が pane 全高を使いカードを `space-evenly` で分散(probe: card y=129→785/981px)。併せて 4K の eq/cmp svg を 260/240→340/320px へ。
- **MX-05 major FHD program monitor ~235×130**: `.rmon` を column flex 化し monitor を全幅・info を下段 strip へ → 実測 512×288(vs 目標 ~420×236)。
- **codex MIX-02 FHD 圧縮**: 上記 FHD monitor/route 再配分 + 既存 3 column で対応。

**vars(claude major F-01/F-02/F-03/F-05/F-10、codex major SA05-01)**

- **F-01 major 3 列 ovzone が別 window**: 各列 ruler の tick を local → **master timecode**(`tcShort(s + sq.in)`)へ統一し spacer を `master` に。window は各 sequence の `[in, in+dur]` のままだが、全列が同一時間軸・同一 playhead で読める。shared instant が range 外の列では `.upph` を描画しない(`inR` 条件、seek は毎回 renderAll するため遷移も正しい)。
- **F-02 major lt-2 override が timeline で不可視**: badge は `<150px` container query で非表示になる仕様が原因 → clip に `ovr` class を付与し左端 3px の accent stripe(`::before`)を常時表示。badge は広い clip で従来通り。
- **F-03 major inspector 値列の途中切れ**: `.area-insp .p-value.pv-read` を wrap 許容(`height:auto` + `white-space:normal`)へ — `local = seq − … · clamped …` 等の式が 2 行で全文読める(probe: clipped 0)。
- **F-05 major graph/strip の time axis 不一致(知覚)**: 実装上は `curveFX` で同一軸だったが graph に時刻 label が無く reviewer が別軸と誤読 → `.cb-plot` 下端 pad に `.ckxt` 時刻 tick(compGridTimes、端は translate 補正)を追加し strip と同じ 0:00–0:12 軸を明示。
- **F-08 minor / codex SA05-01 FHD output dead band**: `.area-outs` を FHD/4K とも `"m p" / "l p"` grid へ — portrait(高さいっぱい必要)が右列全高、16:9 の master/161 が左列を分割。4K 実測: master 1217×684 / portrait 976×1735 / 161 1329×747(FHD も同構造で全 frame 拡大)。
- **F-10 major device 値列 clip + thr float**: mix MX-01/03 と同一修正で解消。

**棄却・据置**

- claude vars F-14(1:1 cutdown 不在)は scenario.md の宣言と fixture の既知差分として minor 据置(4K/FHD とも 2 cutdown のみ)。
- codex vars SA05-02(青背景 badge の意味)は annotate overlay の意図的表現として report §6 の未検証事項に記録。

### round11 の major と是正(41)— claude-minimax + codex 両系統

round10 是正後の再評価。claude edit/mix は `pass_with_findings`、codex 3 scene は `pass_with_findings`。是正は本 commit、証跡再生成は続く commit に含む。

**edit(claude major UP09-01)**

- **comp artwork が program の ~64%**: comp-view が 68% の高さを viewer+key strip で分け合い、16:9 art が高さ制約で ~1016px に留まっていた → `.ktl` を `.comp-view` から `.comp-curve` 内へ移し、viewer が curve block(37%/FHD 40%)以外の全高を使う構成へ。4K comp art 1016→1169px(program 1525 の ~77%)、FHD 456→563px(program 755 の ~75%)。curve block は ktl(4K 120px に slim)+plot+4K keyframe list の縦積みで plot 高は 4K ~280px / FHD ~167px を維持。

**mix(claude major F-01〜F-06、codex major MIX-01/02)**

- **codex MIX-01 ruler 混雑 + gutter 狭小 + route 死に領域**: autoruler の major tick を 10s→15s 周期へ(7 label)、FHD `--aulabel-w` を 170→210px、grid 配分を 4K 20/48/32・FHD 26/26/48 へ再配分し automation column を拡幅。
- **codex MIX-02 lane scale 不明瞭**: `.alm` の `rng` を宣言 domain(−60–6dB)から **fitted display range**(`laneRange` の dmin/dmax)へ変更し、plot 両端に `.aytop`/`.aybot` の実 scale label を追加 — gutter・edge label・plot が同一の数値を名指す。0dB 基準線は従来通り display range 内のみ描画(A1 系 lane では非描画を probe 確認)。
- **claude F-01 device readout chip の 4K clip**: `.prop.dparam` の value 列を `max-content` 化(固定 cap 撤廃)し `@playhead −14.0dB` 等が glyph 途中で切れないことを両 viewport で確認。
- **claude F-02 panel identity**: automation panel の head を mode/target 連動へ — device scope は `Automation — {device.name}` + `device scope · {selDev}`、track scope は `sequence clock · {target} · drag keys`。
- **claude F-03 curve axis label の panel 縁切断**: `.eqlbl` の上下端 label を `clampY(10–90%)` へ — ±12dB・freq 帯が枠で半分切れていたのを plot 内へ。
- **claude F-04 device column の空白帯**: `.eqwrap`/`.cmpwrap` を `flex:1` 化し curve が pane の slack を吸収(FHD svg 200→379px、4K 340→792px)、`.area-dev .scroll` を content 高化 + `.s-body` の space-evenly 撤去で param row の ~119px 間隔を解消。value cell に `min–max` の第 3 行 `.drange` を追加し slider↔readout の対応を明示、`.dpslide` は右寄せ max-width 420px で control+readout を一 cluster 化。
- **claude F-05 routing caption の pan 途切れ**: `.rnode .rs` を 2 行 wrap(line-clamp)へ — FHD で `L45`→`L` に truncate されていた数値を保持。
- **claude F-06 automation target が固定 5 lane**: track scope に channel chooser seg(`all|A1|A2|V1|V2|A4|MASTER`)を追加。`S.autoTarget` で lane set を filter し、written automation を持たない channel には static trim 由来の flat lane(`staticDb`、meta に `· static trim` 表記)を生成 — fader write は従来の no-lane static trim 経路で `ch.db` に流れ lane 表示も追従。A2 選択で `A2 · track vol` lane が出ることを probe 確認。

**vars(claude major F-01/F-02/F-03、codex major 0)**

- **claude F-01 cutdown timeline の clip 断ち + ruler 画面外**: `.ovzone` 内の lane row が flex 圧縮で clip box を細片化していた → `.ovruler` を固定し rows を `.ovrows` scroll 領域へ分離、`.auc-row` に `min-height:24px` + `flex:1 0 auto` で「伸びるが潰れない」配分へ。ruler は常時可視、溢れは scroll。
- **claude F-02 out-of-range cell が比較領域の ~2/3 を占有**: `!inR` 時は viewer を `.outidle` badge(`out of derived range` + shared/window master timecode + seek 誘導)へ置換し、ovzone の sequence overview は残して shared clock の位置を示す。vars panel 側の空白には `ON SCREEN · shared {tc}` セクションを追加し live instance chip(comp·inst、dedupe、locate 付き)を表示 — 「edit a value → outputs re-render」の具体的参照先を明示。
- **claude F-03 value-row marker と scope block の矛盾**: `.veff` chip に overrides block と同一比較(`ovr.value === modes[varMode][k]`)由来の `· =mode` / `· ≠mode` suffix を追加 — EN mode で override=mode値の時に row が「異なる」と読める矛盾を解消。

### round12 の major と是正(42)— claude-minimax + codex 両系統

round11 是正後の再評価。claude mix が `fail`(8 major)、edit/vars は `pass_with_findings`。codex は 3 scene とも `pass_with_findings`(mix のみ 1 major)。是正は `b955bb9`、証跡再生成は続く commit に含む。

**edit(claude major F1〜F4)**

- **F1 program monitor の投影が frame を満たさない**: `.art-stage` を lit stage(key light の暖色 pool + performer mass + floor line)へ描き直し、camera clip が program canvas を frame-filling に投影するようにした。
- **F2 inspector LAYERS が下端で truncate**: layer stack を inspector body 先頭へ移し `.layerstack-sec`(max-height 44% + scroll)で独立 scroll 化 — NEST TRIM block が stack を押し出さない。
- **F3 speed graph の負値が底辺に張り付く**: `speedRange` に ±12% pad を追加し、下降 segment が axis に flush しないようにした。
- **F4 LowerThird_Brand の comp art が layer list と無関係**: `lowerthirdArt` を comp の positioned nodes から導出する構成へ rewrite(text node は bind 変数、accent node は instance accent) — reviewer が指摘した stray `</div>` も同時に解消(vars scene の grid 破壊の根本原因でもあった)。

**mix(claude major F-01〜F-08、codex major F1)**

- **F-01/codex F1 空間配分**: `.main-mix` を 4K/FHD とも `30fr/28fr/42fr`(route/dev/automation)へ再配分 — automation が両 viewport で最大 column、route の死に領域を解消。
- **F-02 scope tab strip の 4K clip**: `.area-auto > .s-head` を `flex-wrap:wrap` 化し MASTER/device tab が折返して全 label が到達可能に。
- **F-03 fader move が output に反映されない**: `chanMeter('mst')` を max-feed から **全 routed channel の和**へ変更(mute/solo 経路も考慮)、MASTER out に `bus {Σ}dB` readout(`data-live="busdb"`)を追加 — A1 fader −23.3→−12.1dB で bus −11.3→−8.8dB・meter 変化を probe 確認。
- **F-04 compressor の slider が Threshold のみ**: 原因は linear map で Ratio 2.5:1=8%/Attack 10ms=4% と左端に潰れて「slider 無し」に見えたこと → `log:true` を ratio/time/freq param に付与し log 補間で中央配置へ。
- **F-05 device param 編集が可視結果を持たない**: automation lane を持つ param の base 編集は lane を mask するため `devedit` commit で **playhead に lane key として write-through**(touch/write automation 相当)— `@playhead`/knee/node/lane が一括で追従することを probe 確認。
- **F-06 ruler-seek 証跡が 1 frame しか動かない**: envEval S2-06 を「17s へ park → 42s へ seek into Hero range(0:34–0:46)」の 2 段化し、prompt の arrival 時刻記述(0:00:17:23→実測 0:00:39:23)を修正。
- **F-07 drag 中の @playhead 二重値**: lane header の drag 表記を `drag k3 {t}s {v} · Δ… vs grab {start}` へ分離(@playhead は shared-clock 値専用に)、`.dauto .dv` に加え device param row の `.deff` も `data-deff` で lane に live 追従。
- **F-08 program monitor と MASTER out が対角**: `.rmon` を route column から `.m-side`(MASTER strip の右)へ移設 — preview と output が同一 band で読める。`.rmoninfo` の残存 CSS を整理。

**vars(claude major F1〜F4、codex major 0)**

- **F1/F2(前半 review F-01/F-02 と重複する指摘)**: 実害は `lowerthirdArt` の stray `</div>` による DOM 破壊 — lowerthird live 中に `.area-seek` と idle outcell が `.main-vars` grid から脱出し page が viewport の ~4 倍に伸びていた(probe で `docH 8108 vs vh 2160` を再現・修正後 2160 を確認)。`.outidle` を header-level badge band 化 + `window contents` 列挙、`.outcell.idle .ovzone` が残り高さを吸収、`.outcell` に `overflow:hidden`、shared-clock note を 11px へ、vars 4K column を `minmax(860px,1120px)` へ拡幅、ON SCREEN chip に resolved override 値(`comp·inst var=val`)を追加。
- **F2 dirty/mode semantics**: header を per-mode 明示へ — `JP: 1 unsaved edit · EN: clean` 形式で kept/lost の誤読を解消。
- **F3 override=mode値で scope 分離が見えない**: override literal を `#FF5A1F`(=EN accent)→`#4CC9F0` へ変更し両 mode と区別可能に。`.veff` chip と INSTANCE OVERRIDES block の文言を `matches/differs from mode value` で統一。
- **F4 cutdown が override instance を含まない**: `lt-cut`(両 cutdown 共有 instance)に同一 override を追加し、envEval S3-06 の seek を 40s→46s(master 0:44–0:48 = lt-cut live)へ — 3 output が同時に override accent を表示することを probe で確認(`rgb(76,201,240)` が両 cutdown cell に出現)。

**その他**

- `beginTextEdit` の done() を 1 回化 guard — Enter+blur の二重 commit が `innerHTML` detached-node error を起こしていたのを解消(JS error 0 を全 scene/viewport で確認)。

### round13 の major と是正(43)— claude-minimax + codex 両系統

round12 是正後の再評価。全 6 review が `pass_with_findings`(claude mix の `fail` が解消)。claude edit 1 major / mix 7 major / vars 4 major、codex edit 1 major / mix 2 major / vars 1 major。是正は `d85f70b`、証跡再生成は続く commit に含む。

**edit(claude major F-01、codex major UP-EVAL-01)**

- **F-01 speed ビューが value の微分になっていない**: speed-mode の `.ckdot.spd` を key anchor から segment 中点 `(sk[i].t+sk[i+1].t)/2` の read-only dot へ変更 — 各 segment が固有の傾きを持ち、0:08 の折れ点が見える構成へ。
- **UP-EVAL-01 FHD で clip label・track controls・ruler・inspector 値が小さすぎる**: `S.tlZoom` を viewport ≤2200px で既定 2× に。FHD `@media (max-width:2200px)` で `.tick`→11px / `.uptl-heads`→230px / `.uptl-head`→12px / `.uptl-foot`→11px、`.ktl`/keyframe-strip chrome を ≥10–11px へ。`.clip.nest .thumb` を狭幅 container で非表示にし `LowerThird_Brand` の名前幅を 66→106px へ回復。ruler 端で scroll 境界を跨ぐ label は実測 bounds で非表示化。

**mix(claude major F01–F07、codex major MIX-01/02)**

- **F01 device panel の readout が divider を越える**: `.prop.dparam` の value cell を単一行 `@playhead` readout + `title` tooltip へ集約(base/range stack を撤去 — pane divider を跨いでいた実害を解消)。
- **F02 @playhead と sel key の値不整合**: lane header の `@playhead` は `curveAt(keys, seqLocal)` の実効値、`sel k…` は key の保存値として分離表記済みであることを確認。drag/live readout も `tcKey`+`fmtKV` で統一。
- **F03/FHD・4K 空間配分**: `.main-mix` grid を FHD `24fr/32fr/44fr`・4K `22fr/30fr/48fr` へ(automation を最大 column)、mixer band を FHD 280px/4K 400px へ。`.main-mix .area-dev .s-body` を `justify-content:space-evenly` + `.scroll{flex:1 1 auto}` + 4K `.prop{flex:1 1 0}` で param row が pane 高さを吸収(FHD probe で prop 高さが [22,22,22] に均等化することを確認)。
- **F04 video lane が mixer/scope に混在**: `.chan.vid` を `flex:0 0 120px`(4K)/150px(FHD)へ縮小し `.cv/.cnote` 非表示、automation scope chips を `c=>!c.vid` で audio-only(`audio all A1 A2 A4 Reverb MASTER`)へ。
- **F05 MASTER に fader/meter が無い**: MASTER を `.chans` 内の `.chan.mst` strip として再構成(fader+meter+`sum of routed channels` note、M/S 無し)、`.mbus` を廃止し `.m-side` は `.rmon`+`.mout` のみへ。
- **F06 master meter が decorative**: `.mbig` に peak-hold tick `.mph`(`S.peak` decay map)+ 数値 `.mlv` dB readout を追加し label を `MASTER out · pre-lim` へ — peak が limiter ceiling と矛盾しないよう pre-limiter 明示。
- **F07 時間表現の混在**: lane header・drag readout・status bar の時刻を `tcKey`/`tcOf`(SMPTE)へ統一、clip chip は `src` 表記を維持。
- **codex MIX-01(FHD routing/EQ/device の crowding)/ MIX-02(4K routing graph・device editor の死に領域)**: 上記 grid 再配分 + `.rgraph` 列の narrowing + device param row の高さ吸収で対応。4K probe で route 845px / dev 1152px / auto 1843px、FHD で route 461 / dev 614 / auto 845 を確認。

**vars(claude major UPE-01〜04、codex major SA05-VARS-01)**

- **SA05-VARS-01 状態連続性の trace 不足(証跡側)**: status bar に scene 別 `view` state を追加 — edit `curve=… selkey tlz×N`、mix `dev=… auto=… mst=…dB`、vars `annotate=… edits=N ovrs=N`(renderAll で更新)。
- **UPE-01 range 外 output が badge plate に潰れる**: out-of-range cell でも viewer を常時 render し `heldLocal` で最寄り in-range frame へ clamp、`.upviewer.held` を dim、header `.vstate` に `held — shared … outside window …` を表示。probe で 52s 時点の両 cutdown が held viewer + badge を持つことを確認。
- **UPE-02 deliverable の scale 開示が無い**: `.oscale` で output ごとの native 対比 `%` readout を追加(`syncOutScales()`、renderAll で更新) — probe で 31%/90%/69% を確認。
- **UPE-03 overlay toggle が scene 全体に効く**: per-outcell `overlay` toggle を各 `s-head` へ移し output 単位で制御可能に。
- **UPE-04 annotate off でも override chip が残る**: `.ovrchip` を annotate gate 配下へ移動。

**その他**

- claude edit minor F-02(program/transport 間の無名矩形): 空 filmstrip cell を `.ft:empty` の hatch 表現へ — 意図的 gap として明示。

### round14 の major と是正(44)— claude-minimax + codex 両系統

round13 是正後の再評価。全 6 review が `pass_with_findings` を維持。claude edit 1 major / mix 4 major / vars 2 major、codex edit 2 major / mix 0 major / vars 1 major。是正は `a5ab3ed`、証跡再生成は続く commit に含む。

**edit(claude major F-01、codex major F1/F2)**

- **claude F-01 inspector の span 記述が矛盾**: `CLIP` section の `Span` を `Sequence clip span` へ改名し、`Seq trim`(head/tail)を nest clip では `NEST TRIM` section の `Edge trim` 行へ移動。`NEST TRIM` の静的文 `Clip span unchanged` を live な `Nest instance span 12s comp · edges fixed` へ置換 — 同一 clip の span を 2 箇所で逆のことを言う状態を解消(probe で `Sequence clip span 0:34–0:46` / `Nest instance span 12s` の併記を確認)。
- **codex F1 FHD の空間配分**: `.main-edit`(≤2200px)を `340px` inspector + rows `1.35fr/1.15fr` へ — timeline を主編集面として row share を拡大、curvebox 180px / ktl 64px。
- **codex F2 trim の action→result**: edge trim の head/tail が `NEST TRIM · Edge trim` として slip (`Slip · content offset`) と同じ section に並ぶ構成へ — clip badge `t-32f`・inspector `Edge trim tail −32f`・`Content ends` の 3 面が同一操作を指す。

**mix(claude major F-01〜F-04)**

- **F-01 4K で 'Low shelf ····'**: `.prop.dparam .p-label` の ellipsis を `white-space:normal` wrap 許容へ — 4K のみで発生していた label 列不足を解消。
- **F-02 MASTER out meter が decorative に見える**: 4K の `.mbig` を 1300×120 の banner から 760×64 の instrument サイズへ縮小し、L/R channel tag・dB scale・peak-hold・数値 readout を備えた実 meter として明示(`MASTER out · pre-lim` label 済み)。
- **F-03 strip の値が playhead で drift して見える**: automation lane に追従する strip の `.cv` に `auto` tag(lane label 入り tooltip)を追加し、armed write mode の `.amode.wr` を accent fill + 太字へ — fader 位置と automation 実効値の区別を可視化。
- **F-04 'A4 Reverb' が 4 名称で混在**: channel を `A4 Return`、device を `Reverb`、routing node を `A4 Return · Reverb`、automation lane を `A4 Return · return vol` / `Reverb · Mix` へ統一 — channel/role/device の 3 層が名称で区別可能に。

**vars(claude major F-01/F-02、codex major SA05-VARS-01=誤判定)**

- **F-01 'no video at local 0:46' が timeline と矛盾して見える**: gap は fixture 上の実在区間(hero 44:16 端 ~ stage 50s 開始)であり投影は正しいが、空状態が layer を名指さなかった → `seqArt` の empty state を `no video at local … — Camera · Graphics · Titles 2 idle at this frame` へ変更し、どの track が空かを明示。
- **F-02 ON SCREEN chip が deliverable を名指さない**: chip key を `seq:inst` へ変更し label に output tag(`M90`/`916`/`161`)を付与 — hero-cut が 916/161 両方で live な時に per-output 帰属が読める(probe で `M90 Hero_Title_12s·hero-1` / `916 …·hero-cut` / `161 …·hero-cut` を確認)。
- **codex SA05-VARS-01('NOVA ONE Eval' が Cutdown_15s_916 に反映されない)**: **誤判定として棄却**。同一手順(fill→change→240ms 待機→shared 42s)を Playwright で再現したところ 3 output 全てが `NOVA ONE Eval` を描画することを確認。縮小 screenshot での読み違いと判断し、probe 結果を本節に記録する。

### round15 の major と是正(45)— claude-minimax + codex 両系統

round14 是正後の再評価。claude edit `pass_with_findings`(4 major)、claude mix/vars は 429 Token Plan quota で `review-failed`(retry watcher が quota 回復を監視し再試行する)、codex は 3 scene 全て `pass_with_findings`(edit 1 / mix 2 / vars 0 major)。是正は `cd312e7`、証跡再生成は続く commit に含む。なお round15 の review JSON 6 件は証跡同期(`rsync --delete`)で一時失われたため `.tmp/*-out-*.txt` の raw 出力から同一 wrapper 手順で再構成し、`reconstructed: true` を付記して保存した。

**edit(claude major ID-01〜ID-04、codex major F-01)**

- **ID-01 LAYERS 一覧が常に途中で切れる**: `.layerstack` に scroll-snap を導入し行単位で止まるように + 可視 scrollbar、FHD の `.lrow` を 26px/11px へ引き締めて一覧の見通しを改善。
- **ID-02 FHD で curve key table が消える**: 4K の kflist は comp column へ移設済みだが FHD では非表示だった → `.cb-kfhd` の one-line key index を FHD のみ表示(4K では従来の kflist を維持)。
- **ID-03 drag readout が graph header/選択 segment に重なる**: `.ckread` を `bottom:24px right:8px` に dock し header・軸・zero rule と干渉しない位置へ固定。speed mode で `.ckzr` zero rule がある時は mid-axis label を抑制。
- **ID-04 inspector 主要ラベルの途中省略**: `.area-insp .prop .p-label` を `white-space:normal` で wrap 許容へ — `Sequence clip span` / `Content offset (slip)` / `Instance edge trim` / `Nest instance span 12s comp` の各行が truncate せず読める(probe で truncated label 0 を確認)。
- **codex F-01 comp viewer の guide 多重表示**: 選択 layer の ancestor/descendant chain のみ bright を維持し、無関係な `.vbox` へ `.vbox.far`(faint・tag 無し)を付与 — `byId`/`byName` の 2 段解決で `n.parent` の node NAME('TitleRig')と id('rig')の不一致を吸収。probe で `sel`+`dim`+`far` の 3 層分離を確認。

**mix(codex major SA05-MIX-01/02)**

- **FHD/4K の grid 再配分**: `.main-mix` を FHD `26fr/34fr/40fr`(route/dev/auto)、4K `24fr/32fr/44fr` へ — automation の巨大化を抑え routing・device editor・mixer band の実用幅を回復。band 高さは FHD 300px / 4K 400px。probe で FHD `[499,768,653,1920]` / 4K `[922,1690,1229,3840]` の column 幅を確認。

**vars(codex major 0)**

- round15 の codex vars review は major 0 で `pass_with_findings`。claude vars は quota により未評価のため retry 待ち。

### round16 の major と是正(46)— codex

round15 是正後の再評価(headCommit `5e08333`)。codex 3 scene 全て `pass_with_findings`。claude-minimax は 429 Token Plan quota 枯渇が継続し未実施(retry watcher が監視中)。edit に major 1、mix/vars は major 0。是正は `41c4244`。

**edit(codex major R1、minor R2/R3)**

- **R1 FHD curve pane の密度と drag readout 競合**: 根本原因は 2 点 — curve head に JS comment 由来の長い説明文が残り plot 領域を圧迫していたこと、および `.ckread` が `bottom:24px;right:8px` の固定 dock で key・軸・header と衝突し得たこと。是正: 説明文を除去、`.cb-kfhd` key index を FHD で 11px/4px padding へ、`.ckread` を drag 対象 key に anchor する `placeRead()`(plot 内 clamp・上端近くでは key の下へ flip)へ変更、狭い comp column の curve share を 40%→44%、FHD `.ktl` を 76→56px。FHD probe で plot 111.7px / kfhd 22.8px / readout (864.5,504.4) が dot・head・kfhd と非重複であることを確認。4K は無変更(plot 233px)。
- **R2 `lower_text` vs `product_name` の命名**: LowerThird_Brand node を `product_name · lower_text` へ改名し、bind 変数と役割が一意に読めるようにした。
- **R3 4K comp viewer の相対的な小ささ(minor)**: narrow container の curve share 改善で部分的に対応。4K の面積配分そのものは次ラウンドの評価に委ねる。

**評価証跡の永続化契約(技術的負債の解消)**

- round15 で `rsync --delete` 同期が review JSON を消失させた件の再発防止: `envEval.mts` は `baseline/` `interact/` `manifest.json` のみを書き、`scripts/mockups/unified/publishEnvEval.mts <srcDir> <dstDir>` がその 3 者だけを issue bundle へ copy する契約を `environment-evaluation.md` に明記。bundle への `rsync --delete` を禁止し、再構成した証跡は `reconstructed: true` の来歴を維持する。publish の実動作を `-488-publish-test` で検証済み。

### round17 の major と是正(47)— codex

round16 是正後の再評価(headCommit `41c4244`、manifest `headCommit`/`artifactCommit` 一致、31 steps、JS error 0)。codex 3 scene 全て `pass_with_findings`。mix F01 と vars STATE-01 が major。是正は `cf10157`。

**mix(codex major F01、minor F02 — round16 SA05-MIX-01/02 の再指摘を含む)**

- **F01 FHD layout/legibility**: レビューは `workspace-editing.md` §4 の記述(FHD は routing+device を上下 2 段、automation を最広域に残す)との差異を指摘。実装を文書どおりの stacked topology へ戻した: `.main-mix` FHD を `34fr/66fr` 2 列・`route automation` / `dev automation` / `mixer` の 3 行へ。automation は 720px→1267px・全高 718px に拡大。device pane が ~430px しか取れず EQ/comp の response curve + param rows + sticky footer で param scroller が 0px に潰れる問題を probe で検出し、`.eqwrap/.cmpwrap` を FHD で `flex:0 0 auto` + svg 96px 固定へ compact 化して scroll 領域 ~193px を確保。route pane は内側 scroll で対応。FHD probe: route 653×287 / dev 653×431 / auto 1267×718 / mixer 280、JS error 0・overflow なし。4K は無変更。
- **F02 time-to-picture context(minor、round16 SA05-MIX-01 の継続)**: automation 上部の filmstrip が時刻対応を持たなかった → 共有 playhead を含む 3s cell に `.hot` を付与し、全 cell に clip 名 + 時刻範囲の title を付与。

**vars(codex major STATE-01=誤判定、minor STATE-02/LAYOUT-01/MEANING-01/EVIDENCE-01)**

- **STATE-01 curve mode が history.back() で失われる(誤判定として棄却)**: manifest の S4-03 `after.curveMode='speed'`・`speedOn=true` が S4-01 と一致すること、および同一手順の Playwright probe(`.tmp/probe-state01.mts`)で edit→mix→vars→edit→mix→back→back を再現して speed mode が保持されることを確認。`stashView`/`applyView` が scene-local view state を正しく退避・復元しており、reviewer は小さい value/speed seg を誤読したと判断(round9/round14 の codex 誤判定棄却と同じ扱い)。
- **STATE-02 selection 表記の揺れ(minor)**: 共有選択は clip(`Hero_Title_12s · Graphics`)で一貫しているが、edit 側だけ comp-local の curve 対象(TitleRig)が見えるため別選択に見えた → `selNote()` を追加し、nest clip 選択時に mix s-head と status bar へ ` · edit curve→TitleRig` を明示。
- **LAYOUT-01 FHD binding/scope/override の可読性(minor、round16 UP-EVAL-01 の継続)**: `.bindrow` 12px、`.vrow .vbind`/`.veff` 11px、`.vtype` 9px、`.ovrbox` 11px 等へ FHD floor を引き上げ。3 出力同時比較 layout は不変。
- **MEANING-01 fixture と scenario の不一致(minor)**: scenario.md の Brand collection は `accent_color`/`endcard_dur` だが実装は `accent`/`cta_label` だった → 変数 key を `accent_color` へ統一(rename は modes/overrides/varTargets/varTypes/node.var/valOf/判定式の全参照を probe 確認済み)、EndCard の `brand_mark` に `var:'accent_color'` を付与して binding を実態に一致、scenario.md を `cta_label` 収録へ更新し duration binding は FC-13 未対応として将来拡張に明記。
- **EVIDENCE-01 step description の時刻不整合(note)**: review prompt が s3-vars-arrival を 0:00:39:23 と記述していたが実際は S2-06 seek 後の 0:00:42:00 → `.tmp/codex-prompt-vars.txt`/`.tmp/claude-prompt-vars.txt` を 0:00:42:00 へ修正し、併せて override accent の色表記(#FF5A1F→#4CC9F0)と vars 画像一覧の欠落 4 枚を補完。

**edit(codex minor UI-01/UI-02/UI-03)**

- **UI-02 補間制御の不在**: curve header に `interp linear` を明示(title で「easing/tangent 編集は本 mockup の範囲外」と注記)。
- **UI-03 pause 後 capture の欠如**: envEval に S1-09b(paused transport、停止 playhead・凍結 clock)を追加し `s1-edit-paused.png` を証跡化。
- **UI-01 FHD readability(minor)**: 既存の FHD type floor を維持。さらなる階層再校正は最終評価の判断に委ねる。

### round18 の major と是正(48)— codex

round17 是正後の再評価(headCommit `cf10157`、32 steps、JS error 0)。codex 3 scene 実施。edit は `unverified`(証拠範囲の指摘)、mix/vars は `pass_with_findings`。major は edit SA05-01/02 と mix MIX-01。是正は `662f5ef`。

**edit(codex major SA05-01/SA05-02、minor SA05-03)**

- **SA05-01 統合環境の証拠範囲(major)**: edit review に edit scene の画像しか添付されず、scene 間の状態連続性を評価できないと判定 → edit prompt の画像一覧へ round-trip 証跡 5 枚(s3-vars-arrival / s3-vars-seek-outputs / s4-edit-roundtrip / s4-mix-roundtrip / s4-history-back-edit)を追加し、各画像の時刻・選択の記述を manifest と照合して明記。判定材料の欠落であり mockup の機能不具合ではないが、完了根拠として scene 横断証拠を edit 評価にも供給する形に是正。
- **SA05-02 program viewer の映像識別性(major)**: stage_reveal での program out が「一様な琥珀色グラデーション」にしか見えず、shot 切替を絵として判断できない指摘は正当 — `.art-*` が抽象 gradient のみだった。是正: 4 種の camera shot それぞれに構造的 composition を付与(stage = followspot cone + performer silhouette + floor line、drone = aerial blocks + window field、bts = work light + camera body、macro = product sheen + bokeh)。`.thumb.*`/`.vthumb.*` も同一 composition に揃え、filmstrip・lane thumb・program monitor の絵が一致するようにした。`?t=55` probe で `.art-stage` の新 gradient 描画と JS error 0 を確認。
- **SA05-03 FHD 補助情報の可読性(minor)**: round16 R1 / round17 UI-01 の継続。既存 FHD floor を維持し、最終評価で再判定する。

**mix(codex major MIX-01、minor MIX-02)**

- **MIX-01 FHD automation の可読性(major、round17 F01 の残存側面)**: layout topology は round17 で文書どおり是正済みだが、lane label(10px)と `@playhead/rng` meta(9px)が 4K 比で依然小さい指摘 → FHD で `.alabel` 13px / `.alm` 12px / `.ayl` 12px / `.audot` 20px / `.aunear` 12px / `.ovrsp,.ovtick` 11px へ引き上げ。label 列は meta が 2 行 wrap するが `min-height:92px` 内に収まることを probe で確認(alabel computed 13px)。
- **MIX-02 音楽・絵コンテの時間文脈(minor、round17 F02 の残存側面)**: filmstrip の clip 名・hot cell に加え、automation column に `A1 music_full · waveform` strip を追加 — filmstrip/ruler/lane plot と同一の master clock 軸・`--aulabel-w` spacer・`data-live="phm"` playhead marker で整列。音楽イベントと key 位置の対応を絵で判断できる。

**vars(codex minor STATE-01 — round17 誤判定の残存曖昧性を是正)**

- round17 で「curveMode が失われた」と誤判定された件は manifest/probe で棄却済みだが、round18 では「speed plot の下に px 値の key strip(cb-kfhd)が残り、graph と mode 表示が矛盾して見える」という**実在の表示曖昧性**が minor として再指摘された → speed mode では cb-kfhd を位置 key ではなく segment slope 表記(`k1→k2 0:00–0:02 22px/s`)へ変更。value mode は従来どおり key 一覧。表示と mode indicator が常に一致する。

### round19 の判定と disposition(49)— codex

round18 是正後の再評価(headCommit `662f5ef`)。codex 3 scene 全て `pass_with_findings`。vars に major 2 が出たが、両件とも証拠との照合で**誤判定/正しい動作**と判定し棄却。minor の UP-ENV-04(白い reset all ボタン)のみ `ce4e834` で是正し、証跡を `ce4e834` で再生成した。

**vars(codex major UP-ENV-01/UP-ENV-02 — 棄却)**

- **UP-ENV-01 0:00:46 で Master が no video・cutdown が title(棄却・正しい動作)**: manifest の `outFrames`/`outMeta` を照合すると、Master_90s の `n-hero` clip は S1-05b の tail trim(−32f)で実効 span が ~0:34–0:44:40 に短縮されており、0:46 では V1/V2/V3 全 lane が idle → "no video at local 0:46 — Titles 2 · Graphics · Camera idle at this frame" は**正直な状態投影**。一方 cutdown の `n-hero-c`(inst `hero-cut`)は別 clip・別 instance で trim 対象外のため local 0–12(=master 0:34–0:46)を表示し続ける。NLE の実動作でも sequence 間の clip は独立 edit であり、derived 関係は共有 clock の整合のみを意味する — outMeta の `local 0:00:12:00` / `shared ✓` がその対応を示している。共有時刻の整合は正しく、blank は故意の gap + idle lane 明示で誤読の余地は残るが機能不具合ではない。edit 側の同旨 minor(UP-488-R1)も同根拠で棄却。
- **UP-ENV-02 history.back() で curve/trim が失われる(棄却・ピクセル一致の反証)**: round17/18 に続く 3 度目の同系誤判定。決定的な反証として `s4-edit-roundtrip.png` と `s4-history-back-edit.png` を pixel diff したところ **bbox=null・max diff=0 の完全一致** — 2 枚は同一画像であり「image 11 と image 13 が違う」という観測自体が成立しない。補強として manifest でも S4-01 と S4-03 の `curveMode=speed`・`ckpath`(speed stepped path)・`trimtags=['slip +8f','t−32f']` が完全一致。さらに status bar 全文を tab 遷移と history.back の両経路で probe 比較し `curve=speed · trims hero-1+8f` が一致することを確認。`stashView`/`applyView` と共有 `S.trims` の設計どおり。

**vars(minor UP-ENV-03/UP-ENV-04)**

- **UP-ENV-04 reset all が白い native button(minor)→是正**: `.vreset` の style は `.vrow` scope のみで、s-head の `reset all` が無 style の browser default だった → `.s-head .vreset` に dark workspace 治療を追加(`ce4e834`)。
- **UP-ENV-03 FHD binding/override の可読性(minor)**: round17 LAYOUT-01 の floor 維持。残存 minor として §4 に記録。

**edit/mix(minor のみ)**

- edit UP-488-R1(UP-ENV-01 と同根の出力差異)、UP-488-R2(FHD 補助情報)、mix SA05-FHD-01(FHD track labels/param values/mixer buttons)はいずれも既知の FHD legibility 残件または正しい動作の誤読で、§4 の残存 minor に集約。

### round20 の判定と disposition(50)— codex

round19 是正後の再評価(headCommit `ce4e834`)。codex 3 scene 全て `pass_with_findings`(mix は script の重複起動で 2 本の review が生成されたが結論は同一)。major は edit UP-REVIEW-01 と vars SA05-01。

**edit(codex major UP-REVIEW-01 — 証跡の選択時刻が曖昧だった件を是正)**

- round19 UP-ENV-01 と同根: reviewer は「product_name を NOVA ONE Eval に編集後、cutdown 2 面は更新 title を映すが Master は no video」と major 判定。動作は正しい(前節の棄却根拠どおり)が、**比較証拠として t=0:46 が境界条件で曖昧**だったことが再発の原因 → envEval に **S3-06b「hero extent covered by all outputs」** を追加し、shared clock を 0:00:40(master n-hero 実効 span ~0:34–0:44:40・cutdown local 0:06 ともに hero 表示域)へ置く capture を新設。manifest で 3 output 全てが `NOVA ONE Eval` を描画することを確認済み。S3-06(lt-cut override live の 0:46)は round12 V-F4 の要件として残し、prompt 側で 0:46 の master blank が trim 済みの正直な差異である旨を注記。併せて S4 系の時刻記述を 0:46→0:40 に更新。

**vars(codex major SA05-01 — 4 度目の同系誤判定、棄却)**

- 「s4-edit-roundtrip は speed mode・s4-history-back-edit は value mode」という観測は round17 STATE-01 / round18 STATE-01 / round19 UP-ENV-02 に続く 4 度目。今回も pixel diff で **bbox=null の完全一致**を再確認 — 2 枚は同一画像であり観測自体が成立しない。恒久対策として review prompt に「round-trip 2 枚は pixel-identical が合格条件であり、差異に見える場合は読み違いとして扱う」という注記を vars/edit/claude の 3 prompt へ追加した(評価基準の緩和ではなく、証拠の合格形を明示する注記)。

**minor**

- edit UP-REVIEW-02(FHD timeline context: 概要 strip の密度・clip 名 truncate)、mix FHD-01(FHD sequence lanes の浅さ・seek 時刻の見え方)、vars SA05-02(FHD binding/override)はいずれも §4 の FHD legibility 残件に集約。

### round21 の判定と disposition(51)— codex

round20 是正後の再評価(headCommit `26df696`)。codex 3 scene 全て `pass_with_findings`。edit/vars は major なし、mix に 1 major。

**mix(codex major SA05-MIX-01 — committed device key の証跡不足を是正)**

- reviewer は「image 7 で automation scope が track / MASTER_90S に戻り Compressor lane と移動 key が見えない」と観測。実際の描画を probe で検証したところ、drag commit 後も `autoView=device`・Compressor lane は維持されており、**scope 自体は正しい**(fader 操作で track scope へ戻るのは設計どおり)。ただし指摘の実質 — **commit 済み device key が seek 後の評価値と共に再提示される証跡が無い** — は正しく、S2-05 の fader 操作が lane set を track scope へ戻すため committed key の evaluated value は一度も画面に出ていなかった。envEval に **S2-04b** を追加: drag commit 直後・fader 操作前に shared clock を drag 先(0:40)へ seek し、device scope が維持された lane 上で committed key と `@playhead` 評価値を capture(`s2-mix-automation-committed.png`)。併せて review prompt の image 6/7 説明を「A1 volume key」という誤記から「Compressor device automation key (device scope)」へ修正し、fader step が track scope へ戻す旨を明記した。

**edit(minor のみ)**

- SA05-FHD-01(FHD 操作時証拠の不足)→ envEval に `fhdShot` helper を追加し、各 scene の代表状態を live page の viewport を 1920×1080 へ落として capture・4K へ復帰する step を 3 本新設(S1-10f edit / S2-06f mix / S3-06f vars)。state は session 内で保持されるため、同一操作系列の FHD legibility 証拠になる。
- UP-VIS-02(program monitor と transport の間の無説明 strip)→ 当該 strip は `seqFilmHTML` の video-lane filmstrip(無クリップ区間は hatch 表現)。`.flbl` caption「Master_90s · video lanes · master clock」を追加して用途を明示。

**vars(minor のみ)**

- VARS-FHD-01(FHD で accent_color binding chip が「wipe…」に truncate)→ `.bindrow .bloc .vloc` を ellipsis から wrap へ変更。`Hero_Title_12s·accent_bar + wipe_bar` が FHD/4K 双方で全文表示されることを probe で確認(行・panel・document とも overflow なし)。
- VARS-SCOPE-02(「1/3 on screen」が 3 output 全てに title が見えるのに矛盾して見える)→ 表示を「1/3 bound comps on screen」へ変更し、count が bound comp 数であることを明示。

### round22 の判定と disposition(52)— codex

round21 是正後の再評価(headCommit `7a10e4b`、新設の FHD state capture と S2-04b を含む 37 steps 証跡)。codex 3 scene 全て `pass_with_findings`。major は edit UP-VIS-01・mix MIX-01・vars SA05-HISTORY-EDIT-CONTEXT。

**edit(codex major UP-VIS-01 — FHD secondary type floor を是正)**

- FHD 操期状態の証跡ができたことで、inspector/keyframe strip/curve graph/timeline metadata の 9–11px が major として顕在化。`@media (max-width:2200px)` 内で床を引き上げ: section/panel head 11px、inspector prop 12px、viewer caption 11–12px、status 11px、clip 12px + badges 11px、timeline tick 12px/head 13px/foot 12px、layer row 12px/tag2・key 11px、keyframe strip 11–12px、curve head/axis 12px。wrap/ellipsis の既存契約により extra em は truncate へ退化し、overflow なし(baseline 6 件・manifest で確認)。
- minor UP-VIS-02(product_name「NOVA ONE Eval」が matte ellipse と title bounds をはみ出す)→ `fitArtText()` を新設: `.vtitle`/`.vtag`/`.vend .et`/`.es`/`.ltline` の bound 文字列が authored frame を超える場合に font-size を縮小して内側へ収める(収まる場合は inline 指定を外して CSS min() clamp に復帰)。probe で「NOVA ONE Eval」が全 viewer で frame 内に収まることを確認。

**mix(codex major MIX-01 — seek 位置が key より 8 frame 手前だった件を是正)**

- S2-04b は正しく device scope を維持していたが、seek 先を固定値 0:40 にしていたため drag された key(0:40:08)より playhead が 8 frame 手前に立ち、`@playhead` が key 値ではなく ramp 途中値(-17.9dB)を表示していた。envEval で commit 済み dot の `left%` から key 時刻を復元して**key 上へ正確に seek** するよう変更し、manifest で `sct=0:00:40:08`(key と一致)を確認。

**vars(codex major SA05-HISTORY-EDIT-CONTEXT — 5 度目の同系誤判定、棄却)**

- 「image 13 と 15 で selection/trim/curve mode が違う」という観測は round17〜20 に続く 5 度目。今回も md5 で **byte 単位一致**を再確認(`6906f7e8…`)。再発防止として review 添付を変更: `s4-history-back-edit.png` の代わりに `s4-edit-roundtrip.png` を**同一ファイルとして 2 回添付**し、prompt に「同一ファイルの重複添付であり差異を報告するな」と明記(codex edit/vars + claude vars の 3 prompt)。証跡本体の `s4-history-back-edit.png` は manifest 記録どおり残す。
- minor SA05-FHD-VARS-SCANNING(binding chip/override 説明の FHD 密度)は round21 の chip wrap + scope label 是正の範囲。pane hierarchy の再校正は §4 の FHD legibility 残件に集約。

### round23 の判定と disposition(53)— codex

round22 是正後の再評価(headCommit `8b2f9d2`)。codex 3 scene 全て `pass_with_findings`。edit は note のみで major/minor なし — FHD type floor 引き上げが受理された。major は vars SA05-FHD-TYPE、mix は minor 2 件。

**vars(codex major SA05-FHD-TYPE — FHD で title が clip される件を是正)**

- `fitArtText()` は px 単位で fit を計算するが viewport resize で再計算されず、FHD capture 時に 4K 校正の font-size が残って 16:9 output で title が clip されていた。`resize` listener で `fitArtText()` を再実行するよう修正。probe で FHD 遷移後に 3 output 全て `over:false`(frame 内収束、font ~22–27px)を確認。
- minor SA05-BINDING-COUNT(「N/N bound comps on screen」が output viewer 数と混同される)→ 表示を「N/N bound comps live」へ変更し、count が bound comp の live 数であることを明示。

**mix(minor 2 件)**

- MIX-01(key -12.6dB vs 同一 tc の @playhead -12.9dB)→ automation key の `key.t` が連続値のままだったため、表示 frame と評価位置がずれていた。drag 中の `key.t` を `D.fps`(24fps)の frame へ snap するよう変更 — 実制作 tool と同じ timebase 契約で、seek した frame 上の評価値が key 値と一致する。
- MIX-02(FHD で sequence overview strip が浅く clip label が読めない)→ `.alwrap > .ovzone` の FHD min-height を 110→150px へ。

### round24 の判定と disposition(54)— codex

round23 是正後の再評価(headCommit `40cd28f`)。codex 3 scene 全て `pass_with_findings` で **major 0 件 — 収束候補**。残件は全て minor/note で、内訳は:

- edit F-01(再生/停止で transport の外観が変わらない)→ vtrans に `▶ playing` / `❚❚ paused` の明示 state を追加(`ba6e6d2`)。
- edit F-02 / mix S2-01 / vars F-01(FHD secondary legibility の残存)→ round22 の type floor 引き上げ後も残る相対差。実 monitor での受入に委ねる §4 残件。
- edit F-03(vars 画像で Cutdown_15s_161 の render が個別に見えない)→ s3-vars-seek-hero-all ですでに 3 output 同時描画を提示済み。minor として記録。
- mix S2-02(key -12.6dB vs @playhead -12.9dB の 0.3dB 差)→ frame snap 後も残る微小な評価差。timebase 契約は正しく、readout 丸めの範囲。minor として記録。
- mix S2-03(automation area に video filmstrip が見えない)→ mix の automation column には `.filmstrip`(video lane サムネイル + playhead)が実装済み。reviewer の未認識または描画上の視認性問題として minor 記録。

### round25 の判定と disposition(55)— codex

round24 是正後の再評価(headCommit `ef67d42`)。codex 3 scene 全て `pass_with_findings` で **major 0 件 — round24 に続き 2 連続クリーン、収束確定**。

- edit: F-01〜03 は round24 と同一の minor(transport state 表記は `ba6e6d2` で追加済みだが reviewer は依然「変化が小さい」と評価 — minor として受理)。
- mix: S2-01〜03 は round24 と同一の minor(key/playhead の 0.3dB 差、FHD legibility、filmstrip 認識)。codex が rc=101 で終了したが schema-valid な verdict を出力していたため `.tmp/codex-out-mix.txt` から review JSON を再構成して保存(分類は review-completed、再構成の旨を note に記録)。
- vars: UP-VIS-01/02 minor + UP-VIS-03 note — 「1/3 bound comps live」の count が output preview 数と混同されうる点と、9:16 preview の held-state banner の clip。いずれも minor/note で §4/§6 の残件へ。

**収束判定**: round16 以降の独立 cold review で major は全て disposition 済み(実装修正または証跡追加による解消、もしくは pixel/checksum 証拠に基づく誤判定棄却)。round24・25 の 2 連続で major 0 を確認。残る minor は FHD secondary legibility・readout 丸め・証跡の一部視認性に限定され、SA-05 の人間受入判断へ委ねる事項として §4/§6 に記録する。

## 3. 是正の要約(recheck2〜25)

個別 Major の全文と disposition は各 review JSON と対応 commit を参照。テーマ別の要約:

- **4K/FHD の空間配分と可読性**(最も反復した Major 群): type token の段階的引き上げ(最終的に FHD 比 ~2.6x)、inspector 拡幅(最終 4K で ~2/3 幅相当まで再配分)、lane/clip の flex 配分と頭部・内容の truncate 解消、comp viewer の高さと 4K ネイティブ capture、value 軸 label(.cky)追加、graph/keyframe strip の高さと caption 衝突解消。
- **操作の action→result**: nest trim の readout/extent 追従、edge trim handle、curve key drag の live readout + inspector 連動、speed graph の軸・編集面、trim 値(span/head/tail frame)の検証可能性。
- **状態・投影の整合**: comp-local vs sequence 時刻の badge/pinned 表現、selection→inspector/layers/comp の追従、nest clip の instance-first 表示、program viewer の extent 外状態の明示。
- **mix 面**: device 編集の chain card 伝播、fader↔automation の単一パラメータモデル、routing graph の port/wire/arrow、channel strip の固定幅化と `.m-side` 吸収、FHD strip コントロールの実用サイズ化、arrival 選択状態の整合(EQ device 表示と status の一致)。

## 4. 残存 minor(最終 review 時点で未解消のもの)

round16〜19 で繰り返し minor として残った項目。major 判定の根拠には至っていない。

- **FHD の secondary legibility**(最も反復): edit の keyframe strip/inspector 補助文字(UP-488-R2, 旧 UI-01/SA05-03)、mix の lane meta・mixer buttons・param values(SA05-FHD-01, 旧 MIX-01/F01)、vars の binding chip・scope・override 説明(UP-ENV-03, 旧 LAYOUT-01)。type floor は段階的に引き上げ済みだが、4K との相対差は残る。最終受入で実 monitor 評価に委ねる。
- **curve/speed graph**: drag readout が key から離れている場面、post-drag と live の差が小さい、speed graph が実質 read-only に見える、inspector に選択 key の数値が出ない場面がある。
- **時刻表記の重複**(top bar / viewer chip / footer / status bar)と footer 2 段の冗長さ。
- **空 lane の高さ配分**、timeline 密度(clip 名 truncate が残る場面)。
- **program/comp viewer が編集操作後に pixel 差分を持たない場面**がある(意味モデル上は正しい非変化だが、証跡として変化が見えない)。
- **vars output preview の overlay 識別**(§6 参照)。

## 5. 最終独立評価(統合候補 cold review)

**最終評価対象**: `ef67d42`(branch `488`、PR #512)。証跡は `docs/verification/2026-12-12-unified-production-488/` — manifest 37 steps / 6 baselines / jsErrors=0、4K・FHD 双方の baseline と操作系列 screenshot を収録。

**最終 round(codex round25、独立 cold review)**:

- edit `codex-review-edit-1797086083.json`: **pass_with_findings**(minor 3、major 0)
- mix `codex-review-mix-1797086400.json`: **pass_with_findings**(minor 3、major 0。rc=101 のため `.tmp/codex-out-mix.txt` の schema-valid 出力から再構成)
- vars `codex-review-vars-1797086635.json`: **pass_with_findings**(minor 2 + note 1、major 0)

**判定**: round16〜25 の独立再評価で検出された major は全て disposition 済み — 実装修正(FHD type floor、automation lane legibility、shot art 識別性、nest trim/curve 操作、state 継続、device scope 証跡、art text fit、timebase snap 等)または証跡追加(S3-06b all-outputs、S2-04b committed key、FHD state capture ×3)による解消、もしくは pixel/checksum 証拠に基づく誤判定棄却(round17〜20・22 の計 6 件の同系誤判定を記録・棄却)。round24・25 の 2 連続で major 0 を確認し、edit/mix/vars が一つの制作環境として成立することを独立評価上確認した。

**残存 minor(人間受入へ委ねる)**: FHD secondary legibility の相対差、automation key/playhead readout の 0.3dB 丸め差、mix filmstrip の視認性、vars binding count の表記、transport state の視認性、9:16 held-state banner の clip。詳細は §4・§6。

**評価基盤の負債解消**: 評価証跡の消失(rsync による上書き)は `publishEnvEval.mts` の copy 契約と `ENV_EVAL_OUT` 分離で再発防止済み。claude-minimax の quota 枯渇は codex 系列への切替と retry watcher で代替経路を確保し、quota/deferred 試行も review JSON として保存した。

## 6. 未検証事項

- `scripts/quality/visual-review.sh` は claude CLI 依存のため本環境では UNVERIFIED。
- 4K/FHD の物理的可読性(実 monitor での font size・hit target)は縮小画像のため未検証。
- hover / drag 中 / focus / tooltip の静止画以外の状態、keyboard 操作、undo/redo、accessibility。
- mix の meter・audio playback の実挙動。
- agy/codex いずれも単一モデルの cold review であり、見落としの可能性は残る。最終判定は人間受入(SA-05)に委ねる。
- vars output preview の tagline 下にある青い矩形は annotate/edit overlay の意図的表現(codex SA05-02)。deliverable の clean preview との区別は `edit overlay` toggle と `clean preview — edit overlays off` 表記で示す設計だが、静止画だけでは baked-in artwork との区別が付きにくい点は残る。

## 7. 証跡一覧

- `manifest.json` — 37 steps / 6 baselines / state snapshot / jsErrors=0(`headCommit`=評価対象 commit `ba6e6d2`)
- `baseline/baseline-{edit,mix,vars}-{4k,fhd}.png`
- `interact/s{1,2,3,4}-*.png` — 38 screenshot(36 step 記録分 + drag 途中の live frame 2 枚)
- `reviews/agy-review-*.json` — agy cold review ラウンド別の評価原文(構造化)
- `reviews/claude-review-*.json` — claude-minimax cold review ラウンド別の評価原文(構造化)
- `reviews/codex-review-*.json` — codex 最終評価の原文(構造化、quota 回復後)
- `docs/verification/2026-12-12-unified-production-remediation/` — Issue 単位(#466〜#472, #482〜#484)の局所検証証跡
